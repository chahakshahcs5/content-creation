import logging
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from core.supabase_client import supabase_service
from services.watermark_service import watermark_remover
from services.slide_service import slide_service
from services.optimizer_service import image_optimizer
from services.instagram_service import instagram_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["pipeline"])

_URL_RE = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)


def _to_source_items(raw_sources: List[str]) -> List[Dict[str, Optional[str]]]:
    """Parse flat citation strings into {title, url} items matching the web app."""
    items: List[Dict[str, Optional[str]]] = []
    for raw in raw_sources:
        text = " ".join((raw or "").split()).strip()
        if not text:
            continue
        match = _URL_RE.search(text)
        if not match:
            items.append({"title": text, "url": None})
            continue
        url = match.group(0).rstrip(".,;:)]")
        title = re.sub(r"\s*[-–—|]\s*$", "", text.replace(url, "")).strip()
        title = re.sub(r"^\s*[-–—|]\s*", "", title).strip()
        items.append({"title": title or url, "url": url})
    return items

class PostRequest(BaseModel):
    postId: Optional[str] = None
    filePath: Optional[str] = None
    storagePath: Optional[str] = None
    mimeType: Optional[str] = None
    caption: Optional[str] = None
    hashtags: Optional[List[str]] = None
    sources: Optional[List[str]] = None
    targetStatus: Optional[str] = None

def _extract_source_titles(
    source_items: Optional[List[Dict[str, Any]]] = None,
    raw_sources: Optional[List[str]] = None,
) -> List[str]:
    """Return deduplicated, human-readable source titles (omitting non-clickable URLs)."""
    items: List[Dict[str, Any]] = []
    if source_items:
        items = [item for item in source_items if isinstance(item, dict)]
    elif raw_sources:
        items = _to_source_items(raw_sources)

    titles: List[str] = []
    seen = set()
    for item in items:
        title = " ".join(str(item.get("title") or "").split()).strip()
        if not title:
            continue
        key = title.lower()
        if key not in seen:
            seen.add(key)
            titles.append(title)
    return titles


def format_caption(
    caption: str,
    hashtags: Optional[List[str]],
    sources: Optional[List[str]] = None,
) -> str:
    """Combine post caption, sources (when not already cited), and #hashtags."""
    parts: List[str] = []
    clean_caption = (caption or "").strip()
    if clean_caption:
        parts.append(clean_caption)

    clean_sources = [s.strip() for s in (sources or []) if s and s.strip()]
    if clean_sources and not re.search(r"(?im)^sources?\s*:", clean_caption):
        sources_block = "Sources:\n" + "\n".join(f"• {s}" for s in clean_sources)
        parts.append(sources_block)

    if hashtags:
        tags = " ".join([t if t.startswith("#") else f"#{t}" for t in hashtags if t])
        if tags:
            parts.append(tags)

    return "\n\n".join(parts)

def execute_process_pipeline(
    post_id: Optional[str] = None,
    file_path: Optional[str] = None,
    mime_type_override: Optional[str] = None,
    target_status: str = "PROCESSED",
    sources_override: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Execute media processing pipeline.
    Supports:
    1. postId mode: reads from Supabase DB, updates post & media records.
    2. direct filePath mode: downloads from Supabase Storage by filePath, processes, uploads results.
    """
    target_path = file_path
    mime_type = (mime_type_override or "").lower()
    post = None
    first_media_id = None

    if post_id:
        post = supabase_service.get_post(post_id)
        if not post:
            raise HTTPException(status_code=404, detail=f"Post {post_id} not found")

        supabase_service.update_post_status(post_id, "PROCESSING")

        media_items = post.get("media", [])
        if not media_items:
            err = "No media files attached to this post"
            supabase_service.update_post_status(post_id, "FAILED")
            raise HTTPException(status_code=400, detail=err)

        first_media = media_items[0]
        target_path = first_media["original_path"]
        first_media_id = first_media["id"]
        mime_type = (first_media.get("mime_type") or "").lower()

    if not target_path:
        raise HTTPException(status_code=400, detail="Either postId or filePath must be provided")

    try:
        # Step 1: Download original media from Supabase Storage
        logger.info(f"Downloading media from Supabase Storage: {target_path}")
        file_bytes = supabase_service.download_file(target_path)

        is_pdf = "pdf" in mime_type or target_path.lower().endswith(".pdf")
        is_pptx = "presentation" in mime_type or "pptx" in mime_type or target_path.lower().endswith(".pptx")
        is_image = "image" in mime_type or target_path.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))

        processed_slides: List[Dict[str, Any]] = []
        folder_id = post_id or f"direct_{int(time.time())}"

        if is_image:
            logger.info(f"Processing single image: {target_path}")
            ext = "." + target_path.split(".")[-1].lower() if "." in target_path else ".jpg"
            clean_bytes = watermark_remover.clean_image_bytes(file_bytes, ext=ext)
            opt_bytes, width, height = image_optimizer.optimize(clean_bytes)

            processed_path = f"processed/{folder_id}/image_1.jpg"
            public_url = supabase_service.upload_file(processed_path, opt_bytes, mime_type="image/jpeg")

            if post_id:
                supabase_service.save_processed_media(
                    post_id=post_id,
                    media_id=first_media_id,
                    original_path=target_path,
                    processed_path=processed_path,
                    processed_url=public_url,
                    order=1,
                    mime_type="image/jpeg",
                    width=width,
                    height=height
                )
            processed_slides.append({"url": public_url, "path": processed_path, "bytes": opt_bytes})

        elif is_pdf or is_pptx:
            if post_id:
                supabase_service.delete_extra_post_media(post_id, first_media_id)
            if is_pdf:
                logger.info(f"Processing PDF document: {target_path}")
                cleaned_pdf = watermark_remover.clean_pdf_bytes(file_bytes)
                raw_slides = slide_service.pdf_to_slides(cleaned_pdf)
                if not raw_slides:
                    raise ValueError("Could not extract any slides from PDF")
            else:
                logger.info(f"Processing PPTX presentation: {target_path}")
                cleaned_pptx = watermark_remover.clean_pptx_bytes(file_bytes)
                raw_slides = slide_service.pptx_to_slides(cleaned_pptx)
                if not raw_slides:
                    raise ValueError("Could not extract any slide images from PPTX")

            def handle_slide(item):
                idx, (slide_data, _, _) = item
                slide_order = idx + 1
                if is_pptx:
                    cleaned_slide = watermark_remover.clean_image_bytes(slide_data, ext=".jpg")
                    opt_bytes, width, height = image_optimizer.optimize(cleaned_slide)
                else:
                    opt_bytes, width, height = image_optimizer.optimize(slide_data)

                slide_path = f"processed/{folder_id}/slide_{slide_order}.jpg"
                public_url = supabase_service.upload_file(slide_path, opt_bytes, mime_type="image/jpeg")

                if post_id:
                    supabase_service.save_processed_media(
                        post_id=post_id,
                        media_id=first_media_id if idx == 0 else None,
                        original_path=target_path,
                        processed_path=slide_path,
                        processed_url=public_url,
                        order=slide_order,
                        mime_type="image/jpeg",
                        width=width,
                        height=height
                    )
                return {
                    "order": slide_order,
                    "url": public_url,
                    "path": slide_path,
                    "bytes": opt_bytes
                }

            # Upload all slides concurrently to Supabase Storage & DB
            max_workers = min(10, len(raw_slides))
            logger.info(f"Uploading all {len(raw_slides)} slides simultaneously with {max_workers} threads to Supabase")
            results = []
            with ThreadPoolExecutor(max_workers=max_workers) as executor:
                futures = [executor.submit(handle_slide, (i, slide)) for i, slide in enumerate(raw_slides)]
                for future in as_completed(futures):
                    results.append(future.result())

            # Sort by slide order so carousel sequence 1..N is strictly preserved
            results.sort(key=lambda s: s["order"])
            for res in results:
                processed_slides.append({
                    "url": res["url"],
                    "path": res["path"],
                    "bytes": res["bytes"]
                })

            if post_id:
                supabase_service.update_post_status(post_id, target_status, type="CAROUSEL")

        else:
            raise ValueError(f"Unsupported media format for: {target_path}")

        post_type = "CAROUSEL" if len(processed_slides) > 1 else "IMAGE"

        if post_id:
            extra_fields: Dict[str, Any] = {"type": post_type}
            if sources_override is not None:
                cleaned_sources = [s.strip() for s in sources_override if s and s.strip()]
                extra_fields["sources"] = cleaned_sources
                extra_fields["source_items"] = _to_source_items(cleaned_sources)
            supabase_service.update_post_status(post_id, target_status, **extra_fields)

        return {
            "success": True,
            "post_id": post_id,
            "file_path": target_path,
            "status": target_status,
            "type": post_type,
            "slide_count": len(processed_slides),
            "slides": [{"url": s["url"], "path": s["path"]} for s in processed_slides],
            "_slide_bytes": [s["bytes"] for s in processed_slides]
        }

    except Exception as e:
        logger.error(f"Processing error: {e}", exc_info=True)
        if post_id:
            supabase_service.update_post_status(post_id, "FAILED")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

def execute_publish_pipeline(
    post_id: Optional[str] = None,
    slide_bytes: Optional[List[bytes]] = None,
    caption_override: Optional[str] = None,
    hashtags_override: Optional[List[str]] = None,
    sources_override: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Publish processed post media to Instagram."""
    if not instagram_service.is_configured():
        if post_id:
            supabase_service.update_post_status(post_id, "FAILED")
        raise HTTPException(status_code=400, detail="Instagram credentials are not configured")

    if post_id:
        post = supabase_service.get_post(post_id)
        if not post:
            raise HTTPException(status_code=404, detail=f"Post {post_id} not found")

        supabase_service.update_post_status(post_id, "PUBLISHING")

    try:
        # Download processed media bytes if not already passed in memory
        if not slide_bytes:
            if not post_id or not post:
                raise ValueError("Either slide_bytes or a valid postId must be provided")

            media_items = post.get("media", [])
            unprocessed = [m for m in media_items if not m.get("processed_path")]
            if unprocessed:
                logger.info(f"Auto-processing unprocessed draft media for post {post_id} before publishing")
                proc_res = execute_process_pipeline(post_id=post_id, target_status="PUBLISHING")
                slide_bytes = proc_res.pop("_slide_bytes", None)
            else:
                slide_bytes = []
                for m in media_items:
                    path = m["processed_path"]
                    raw = supabase_service.download_file(path)
                    slide_bytes.append(raw)

        if sources_override is not None:
            resolved_sources = _extract_source_titles(raw_sources=sources_override)
        elif post:
            resolved_sources = _extract_source_titles(
                source_items=post.get("source_items"),
                raw_sources=post.get("sources"),
            )
        else:
            resolved_sources = []

        caption_text = format_caption(
            caption_override if caption_override is not None else (post.get("caption") or "" if post else ""),
            hashtags_override if hashtags_override is not None else (post.get("hashtags") or [] if post else []),
            sources=resolved_sources,
        )

        if len(slide_bytes) == 1:
            pub_res = instagram_service.publish_single_photo(slide_bytes[0], caption_text)
        else:
            pub_res = instagram_service.publish_carousel(slide_bytes, caption_text)

        if post_id:
            current_version = (post.get("version") if post else None) or 1
            supabase_service.update_post_status(
                post_id,
                "PUBLISHED",
                published_at="now()",
                instagram_post_id=pub_res["media_id"],
                instagram_url=pub_res["media_url"],
                synced_version=current_version,
                last_synced_at="now()",
            )

        return {
            "success": True,
            "post_id": post_id,
            "status": "PUBLISHED",
            "media_id": pub_res["media_id"],
            "media_url": pub_res["media_url"]
        }

    except Exception as e:
        logger.error(f"Publishing failed: {e}", exc_info=True)
        if post_id:
            supabase_service.update_post_status(post_id, "FAILED")
        raise HTTPException(status_code=500, detail=f"Instagram publishing failed: {str(e)}")

@router.post("/process")
@router.post("/api/process")
def process_post(req: PostRequest):
    """
    Process media from Supabase Storage:
    Accepts either { "postId": "..." } or { "filePath": "originals/..." }
    """
    path = req.filePath or req.storagePath
    status_after = req.targetStatus if req.targetStatus in ("DRAFT", "PROCESSED") else "PROCESSED"
    res = execute_process_pipeline(
        post_id=req.postId,
        file_path=path,
        mime_type_override=req.mimeType,
        target_status=status_after,
        sources_override=req.sources,
    )
    res.pop("_slide_bytes", None)
    return res

@router.post("/publish")
@router.post("/api/publish")
def publish_post(req: PostRequest):
    """Publish processed media to Instagram."""
    return execute_publish_pipeline(
        post_id=req.postId,
        caption_override=req.caption,
        hashtags_override=req.hashtags,
        sources_override=req.sources,
    )

@router.post("/process-and-publish")
@router.post("/api/process-and-publish")
def process_and_publish_post(req: PostRequest):
    """
    Single-request pipeline: Process media from Supabase Storage and publish to Instagram immediately.
    Accepts { "postId": "..." } or { "filePath": "originals/...", "caption": "...", "hashtags": [...] }
    """
    path = req.filePath or req.storagePath
    proc_res = execute_process_pipeline(
        post_id=req.postId,
        file_path=path,
        mime_type_override=req.mimeType,
        sources_override=req.sources,
    )
    cached_bytes = proc_res.pop("_slide_bytes", None)
    pub_res = execute_publish_pipeline(
        post_id=req.postId,
        slide_bytes=cached_bytes,
        caption_override=req.caption,
        hashtags_override=req.hashtags,
        sources_override=req.sources,
    )
    return {
        "success": True,
        "post_id": req.postId,
        "file_path": path,
        "status": "PUBLISHED",
        "type": proc_res.get("type"),
        "slide_count": proc_res.get("slide_count"),
        "media_url": pub_res.get("media_url"),
        "media_id": pub_res.get("media_id")
    }


def execute_sync_caption_pipeline(
    post_id: str,
    caption_override: Optional[str] = None,
    hashtags_override: Optional[List[str]] = None,
    sources_override: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Sync updated caption, hashtags, and sources to an existing Instagram post."""
    if not post_id:
        raise HTTPException(status_code=400, detail="postId is required")
    if not instagram_service.is_configured():
        raise HTTPException(status_code=400, detail="Instagram credentials are not configured")

    post = supabase_service.get_post(post_id)
    if not post:
        raise HTTPException(status_code=404, detail=f"Post {post_id} not found")
    if post.get("status") != "PUBLISHED" or not post.get("instagram_post_id"):
        raise HTTPException(
            status_code=400,
            detail="Only published posts with an instagram_post_id can be synced in place",
        )

    if sources_override is not None:
        resolved_sources = _extract_source_titles(raw_sources=sources_override)
    else:
        resolved_sources = _extract_source_titles(
            source_items=post.get("source_items"),
            raw_sources=post.get("sources"),
        )

    caption_text = format_caption(
        caption_override if caption_override is not None else (post.get("caption") or ""),
        hashtags_override if hashtags_override is not None else (post.get("hashtags") or []),
        sources=resolved_sources,
    )

    try:
        instagram_service.edit_caption(str(post["instagram_post_id"]), caption_text)
        current_version = post.get("version") or 1
        extra_fields: Dict[str, Any] = {
            "synced_version": current_version,
            "last_synced_at": "now()",
        }
        if caption_override is not None:
            extra_fields["caption"] = caption_override
        if hashtags_override is not None:
            extra_fields["hashtags"] = hashtags_override
        if sources_override is not None:
            cleaned_sources = [s.strip() for s in sources_override if s and s.strip()]
            extra_fields["sources"] = cleaned_sources
            extra_fields["source_items"] = _to_source_items(cleaned_sources)

        supabase_service.update_post_status(post_id, "PUBLISHED", **extra_fields)
        return {
            "success": True,
            "post_id": post_id,
            "status": "PUBLISHED",
            "media_id": str(post["instagram_post_id"]),
            "synced_version": current_version,
        }
    except Exception as e:
        logger.error(f"Caption sync failed for post {post_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Instagram caption sync failed: {str(e)}")


@router.post("/sync-caption")
@router.post("/api/sync-caption")
def sync_caption_post(req: PostRequest):
    """Sync updated caption, hashtags, and sources to a published Instagram post."""
    return execute_sync_caption_pipeline(
        post_id=req.postId or "",
        caption_override=req.caption,
        hashtags_override=req.hashtags,
        sources_override=req.sources,
    )
