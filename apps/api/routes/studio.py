"""Studio generation & multi-format export FastAPI routes."""

from __future__ import annotations

import base64
import json
import logging
import re
import time
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field

from core.supabase_client import supabase_service
from studio_engine.aspect import ASPECT_PRESETS, resolve_aspect
from studio_engine.catalog_data import (
    CATEGORIES,
    COVER_STYLES,
    INFOGRAPHIC_VARIANTS,
    KEYWORD_LIST,
    PPT_VARIANTS,
    build_topic_payload,
    detect_keyword_from_topic,
    get_keyword_spec,
)
from studio_engine.exporter import (
    svg_to_jpg_bytes,
    svg_to_png_bytes,
    svgs_to_html_bytes,
    svgs_to_pdf_bytes,
    svgs_to_pptx_bytes,
)
from studio_engine.svg_renderer import (
    render_cover_svg,
    render_deck_svgs,
    render_infographic_svg,
)
from studio_engine.themes import BUILTIN_THEMES, encode_image_data_uri, resolve_theme_tokens

logger = logging.getLogger(__name__)
router = APIRouter(tags=["studio"])


def _fetch_asset_bytes_and_uri(url_or_data: Optional[str]) -> tuple[Optional[bytes], Optional[str]]:
    if not url_or_data:
        return None, None
    val = url_or_data.strip()
    if val.startswith("data:"):
        try:
            header, b64 = val.split(",", 1)
            raw = base64.b64decode(b64)
            return raw, val
        except Exception:
            return None, None
    if val.startswith("http://") or val.startswith("https://"):
        try:
            with httpx.Client(timeout=15.0, follow_redirects=True) as client:
                r = client.get(val)
                if r.is_success:
                    ct = r.headers.get("content-type", "image/png").split(";")[0].strip()
                    ext = ct.split("/")[-1] if "/" in ct else "png"
                    return r.content, encode_image_data_uri(r.content, ext)
        except Exception as exc:
            logger.warning(f"Failed fetching asset {val}: {exc}")
    return None, None


class GenerateStudioRequest(BaseModel):
    kind: str = Field(default="ppt", pattern="^(ppt|infographic|cover)$")
    keywordSlug: Optional[str] = None
    variantKey: Optional[str] = None
    topic: str = Field(default="")
    inputData: Optional[Dict[str, Any]] = None
    slideCount: int = Field(default=10, ge=1, le=20)
    aspectRatio: str = Field(default="4:5")
    width: Optional[int] = Field(default=None, ge=480, le=3840)
    height: Optional[int] = Field(default=None, ge=480, le=3840)
    themeKey: Optional[str] = Field(default="warm-parchment")
    polarity: str = Field(default="auto", pattern="^(auto|light|dark)$")
    bgUrl: Optional[str] = None
    bgColor: Optional[str] = None
    coverBgUrl: Optional[str] = None
    coverMode: str = Field(default="dynamic", pattern="^(dynamic|custom|none)$")
    coverStyle: str = Field(default="hero", pattern="^(hero|split|spotlight|masthead|monograph|blueprint)$")
    customCoverUrl: Optional[str] = None
    customCoverOverlay: bool = True
    brandingEnabled: bool = True
    backgroundEnabled: bool = True
    brandHandle: str = "@content.studio"
    brandName: str = "Content Studio"
    brandLogoUrl: Optional[str] = None
    accentColor: Optional[str] = None
    secondaryColor: Optional[str] = None
    goldColor: Optional[str] = None
    inkColor: Optional[str] = None
    exportFormat: str = Field(default="json")
    saveToSupabase: bool = False


class ExportSvgsRequest(BaseModel):
    svgs: List[str]
    title: str = "Content_Studio_Deck"
    aspectRatio: str = "4:5"
    width: Optional[int] = None
    height: Optional[int] = None
    format: str = Field(default="pdf", pattern="^(pptx|pdf|png|jpg|html|zip)$")
    notes: Optional[List[str]] = None


@router.get("/studio/catalog")
@router.get("/api/studio/catalog")
def get_studio_catalog():
    return {
        "categories": CATEGORIES,
        "keywords": KEYWORD_LIST,
        "pptVariants": PPT_VARIANTS,
        "infographicVariants": INFOGRAPHIC_VARIANTS,
        "coverStyles": COVER_STYLES,
        "aspectPresets": ASPECT_PRESETS,
        "themes": BUILTIN_THEMES,
    }


@router.post("/studio/generate")
@router.post("/api/studio/generate")
def generate_studio_asset(req: GenerateStudioRequest):
    kw = get_keyword_spec(req.keywordSlug) if req.keywordSlug else (detect_keyword_from_topic(req.topic) if req.topic else KEYWORD_LIST[0])
    aspect = resolve_aspect(req.aspectRatio, req.width, req.height)

    bg_bytes, bg_uri = _fetch_asset_bytes_and_uri(req.bgUrl)
    cov_bg_bytes, cov_bg_uri = _fetch_asset_bytes_and_uri(req.coverBgUrl or req.bgUrl)
    _, custom_cover_uri = _fetch_asset_bytes_and_uri(req.customCoverUrl)
    _, logo_uri = _fetch_asset_bytes_and_uri(req.brandLogoUrl)

    tokens = resolve_theme_tokens(
        theme_key=req.themeKey,
        bg_bytes=bg_bytes,
        bg_color=req.bgColor,
        polarity=req.polarity,
        accent_override=req.accentColor,
        secondary_override=req.secondaryColor,
        gold_override=req.goldColor,
        ink_override=req.inkColor,
        background_enabled=req.backgroundEnabled,
    )
    cover_tokens = resolve_theme_tokens(
        theme_key=req.themeKey,
        bg_bytes=cov_bg_bytes,
        bg_color=req.bgColor,
        polarity=req.polarity,
        accent_override=req.accentColor,
        secondary_override=req.secondaryColor,
        gold_override=req.goldColor,
        ink_override=req.inkColor,
        background_enabled=req.backgroundEnabled,
    )

    slide_count = max(10, min(20, req.slideCount)) if req.kind == "ppt" else 1
    payload = build_topic_payload(
        keyword=kw["slug"],
        topic=req.topic or None,
        user_data=req.inputData,
        slide_count=slide_count,
        include_cover=(req.coverMode != "none"),
        variant_key=req.variantKey or ("broadsheet" if req.kind == "infographic" else "editorial-signature"),
    )

    if req.kind == "ppt":
        svgs = render_deck_svgs(
            payload=payload,
            aspect=aspect,
            tokens=tokens,
            cover_tokens=cover_tokens,
            variant_key=req.variantKey or "editorial-signature",
            cover_mode=req.coverMode,
            cover_style=req.coverStyle,
            branding_enabled=req.brandingEnabled,
            brand_handle=req.brandHandle,
            brand_name=req.brandName,
            brand_logo_uri=logo_uri,
            bg_data_uri=bg_uri,
            cover_bg_data_uri=cov_bg_uri,
            custom_cover_uri=custom_cover_uri,
            custom_cover_overlay=req.customCoverOverlay,
            background_enabled=req.backgroundEnabled,
        )
    elif req.kind == "infographic":
        svgs = [
            render_infographic_svg(
                payload=payload,
                aspect=aspect,
                tokens=tokens,
                variant_key=req.variantKey or "broadsheet",
                branding_enabled=req.brandingEnabled,
                brand_handle=req.brandHandle,
                brand_name=req.brandName,
                brand_logo_uri=logo_uri,
                bg_data_uri=bg_uri,
                background_enabled=req.backgroundEnabled,
            )
        ]
    else:
        svgs = [
            render_cover_svg(
                payload=payload,
                aspect=aspect,
                tokens=cover_tokens,
                cover_style=req.coverStyle,
                branding_enabled=req.brandingEnabled,
                brand_handle=req.brandHandle,
                brand_name=req.brandName,
                brand_logo_uri=logo_uri,
                bg_data_uri=cov_bg_uri,
                background_enabled=req.backgroundEnabled,
                custom_cover_uri=custom_cover_uri if req.coverMode == "custom" else None,
                custom_cover_overlay=req.customCoverOverlay,
                slide_num=1,
                total_slides=1,
            )
        ]

    fmt = req.exportFormat.lower()
    slug_base = re.sub(r"[^a-z0-9]+", "_", payload["topic"].lower()).strip("_")[:48] or kw["slug"]

    if fmt == "pptx":
        data_bytes = svgs_to_pptx_bytes(svgs, aspect)
        return Response(
            content=data_bytes,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            headers={"Content-Disposition": f'attachment; filename="{slug_base}.pptx"'},
        )
    if fmt == "pdf":
        data_bytes = svgs_to_pdf_bytes(svgs, aspect.width, aspect.height)
        return Response(
            content=data_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{slug_base}.pdf"'},
        )
    if fmt == "png" and len(svgs) == 1:
        return Response(
            content=svg_to_png_bytes(svgs[0], aspect.width, aspect.height),
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{slug_base}.png"'},
        )
    if fmt == "jpg" and len(svgs) == 1:
        return Response(
            content=svg_to_jpg_bytes(svgs[0], aspect.width, aspect.height),
            media_type="image/jpeg",
            headers={"Content-Disposition": f'attachment; filename="{slug_base}.jpg"'},
        )
    if fmt == "html":
        return Response(
            content=svgs_to_html_bytes(svgs, payload["topic"]),
            media_type="text/html",
            headers={"Content-Disposition": f'attachment; filename="{slug_base}.html"'},
        )

    uploaded_url: Optional[str] = None
    if req.saveToSupabase and supabase_service.is_configured():
        try:
            ts = int(time.time())
            if req.kind == "ppt":
                out_bytes = svgs_to_pptx_bytes(svgs, aspect)
                path = f"generated/{ts}_{slug_base}.pptx"
                uploaded_url = supabase_service.upload_file(
                    path,
                    out_bytes,
                    mime_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
                )
            else:
                out_bytes = svg_to_png_bytes(svgs[0], aspect.width, aspect.height)
                path = f"generated/{ts}_{slug_base}.png"
                uploaded_url = supabase_service.upload_file(path, out_bytes, mime_type="image/png")
        except Exception as exc:
            logger.warning(f"Failed saving generated artifact to Supabase Storage: {exc}")

    return {
        "success": True,
        "keywordSlug": kw["slug"],
        "keywordName": kw["name"],
        "aspect": {
            "key": aspect.key,
            "width": aspect.width,
            "height": aspect.height,
            "orientation": aspect.orientation,
            "ratioText": aspect.ratio_text,
        },
        "slideCount": len(svgs),
        "payload": payload,
        "svgs": svgs,
        "uploadedUrl": uploaded_url,
    }


@router.post("/studio/export-svgs")
@router.post("/api/studio/export-svgs")
def export_rendered_svgs(req: ExportSvgsRequest):
    if not req.svgs:
        raise HTTPException(status_code=400, detail="svgs array is required")
    aspect = resolve_aspect(req.aspectRatio, req.width, req.height)
    safe_title = re.sub(r"[^a-zA-Z0-9_-]+", "_", req.title).strip("_") or "studio_export"
    fmt = req.format.lower()

    if fmt == "pptx":
        raw = svgs_to_pptx_bytes(req.svgs, aspect, notes=req.notes)
        return Response(
            content=raw,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            headers={"Content-Disposition": f'attachment; filename="{safe_title}.pptx"'},
        )
    if fmt == "pdf":
        raw = svgs_to_pdf_bytes(req.svgs, aspect.width, aspect.height)
        return Response(
            content=raw,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{safe_title}.pdf"'},
        )
    if fmt == "html":
        raw = svgs_to_html_bytes(req.svgs, req.title)
        return Response(
            content=raw,
            media_type="text/html",
            headers={"Content-Disposition": f'attachment; filename="{safe_title}.html"'},
        )
    if fmt == "png":
        raw = svg_to_png_bytes(req.svgs[0], aspect.width, aspect.height)
        return Response(
            content=raw,
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{safe_title}.png"'},
        )
    if fmt == "jpg":
        raw = svg_to_jpg_bytes(req.svgs[0], aspect.width, aspect.height)
        return Response(
            content=raw,
            media_type="image/jpeg",
            headers={"Content-Disposition": f'attachment; filename="{safe_title}.jpg"'},
        )

    import io
    import zipfile

    zbuf = io.BytesIO()
    with zipfile.ZipFile(zbuf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for i, svg_text in enumerate(req.svgs, start=1):
            zf.writestr(f"slides/slide_{i:02d}.png", svg_to_png_bytes(svg_text, aspect.width, aspect.height))
            zf.writestr(f"svg/slide_{i:02d}.svg", svg_text)
        zf.writestr("meta.json", json.dumps({"title": req.title, "aspect": req.aspectRatio, "slides": len(req.svgs)}, indent=2))
    return Response(
        content=zbuf.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{safe_title}.zip"'},
    )
