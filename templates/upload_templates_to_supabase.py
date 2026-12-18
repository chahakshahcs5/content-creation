"""Upload template PPTXs and cover preview PNGs to Supabase Storage and sync DB URLs."""

from __future__ import annotations

import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
API_DIR = REPO_ROOT / "apps" / "api"
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from core.supabase_client import supabase_service
from templates.engine.catalog_data import KEYWORD_LIST
from templates.engine.themes import BUILTIN_THEMES


PPTX_MIME = "application/vnd.openxmlformats-officedocument.presentationml.presentation"


def _upload_one(local_path: Path, storage_path: str, mime: str) -> tuple[str, str]:
    data = local_path.read_bytes()
    last_err: Exception | None = None
    for attempt in range(4):
        try:
            url = supabase_service.upload_file(storage_path, data, mime_type=mime)
            return storage_path, url
        except Exception as exc:
            last_err = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed uploading {storage_path} after retries: {last_err}")


def _list_existing(folder: str) -> set[str]:
    try:
        items = supabase_service.client.storage.from_(supabase_service.bucket).list(
            folder, {"limit": 200}
        )
        return {str(it.get("name", "")) for it in (items or []) if it.get("name")}
    except Exception:
        return set()


def main() -> None:
    if not supabase_service.is_configured():
        raise RuntimeError("Supabase credentials missing in apps/api/.env")

    client = supabase_service.client
    pptx_dir = REPO_ROOT / "templates" / "modes" / "pptx"
    previews_dir = REPO_ROOT / "templates" / "modes" / "previews"

    pptx_files = sorted(pptx_dir.glob("*.pptx"))
    existing_pptx = _list_existing("templates/modes/pptx")
    existing_preview_folders = _list_existing("templates/modes/previews")
    print(f"Found {len(pptx_files)} PPTX templates ({len(existing_pptx)} already in Storage)...")

    # Map mode number prefix -> pptx path
    by_num: dict[int, Path] = {}
    for p in pptx_files:
        prefix = p.name.split("_", 1)[0]
        if prefix.isdigit():
            by_num[int(prefix)] = p

    pptx_urls: dict[str, tuple[str, str]] = {}
    png_urls: dict[str, str] = {}

    # Upload missing PPTXs + missing slide_01 preview PNGs with bounded retries
    with ThreadPoolExecutor(max_workers=2) as pool:
        fut_map = {}
        for kw in KEYWORD_LIST:
            num = kw["num"]
            slug = kw["slug"]
            pptx_path = by_num.get(num)
            if pptx_path and pptx_path.is_file():
                sp = f"templates/modes/pptx/{pptx_path.name}"
                if pptx_path.name in existing_pptx:
                    pptx_urls[slug] = (sp, supabase_service.get_public_url(sp))
                else:
                    fut_map[pool.submit(_upload_one, pptx_path, sp, PPTX_MIME)] = ("pptx", kw)

            # Look for preview folder matching NN_*
            preview_matches = sorted(previews_dir.glob(f"{num:02d}_*"))
            if preview_matches:
                folder_name = preview_matches[0].name
                s1 = preview_matches[0] / "slide_01.png"
                if s1.is_file():
                    sp_png = f"templates/modes/previews/{folder_name}/slide_01.png"
                    if folder_name in existing_preview_folders and "slide_01.png" in _list_existing(
                        f"templates/modes/previews/{folder_name}"
                    ):
                        png_urls[slug] = supabase_service.get_public_url(sp_png)
                    else:
                        fut_map[pool.submit(_upload_one, s1, sp_png, "image/png")] = ("png", kw)

        for fut in as_completed(fut_map):
            kind, kw = fut_map[fut]
            storage_path, public_url = fut.result()
            if kind == "pptx":
                pptx_urls[kw["slug"]] = (storage_path, public_url)
                print(f"  [PPTX] {kw['num']:02d} {kw['slug']} -> {storage_path}")
            else:
                png_urls[kw["slug"]] = public_url
                print(f"  [PNG]  {kw['num']:02d} {kw['slug']} -> {storage_path}")

    # Update DB templates rows
    updated = 0
    for kw in KEYWORD_LIST:
        slug = kw["slug"]
        pptx_info = pptx_urls.get(slug)
        png_url = png_urls.get(slug)

        # Update editorial-signature PPT row with real Supabase PPTX path + preview URL
        tpl_slug = f"{slug}--ppt--editorial-signature"
        updates: dict = {}
        if pptx_info:
            updates["pptx_storage_path"] = pptx_info[0]
            updates["schema_spec"] = {
                "minSlides": 10,
                "maxSlides": 20,
                "modeScript": kw["modeScript"],
                "visualMotif": kw["visualMotif"],
                "pptxPublicUrl": pptx_info[1],
            }
        if png_url:
            updates["preview_urls"] = [png_url]
        if updates:
            client.table("templates").update(updates).eq("slug", tpl_slug).execute()
            updated += 1

        # Attach cover preview PNG to other variants of same keyword for reference
        if png_url:
            for other_slug in (
                f"{slug}--ppt--data-visual-grid",
                f"{slug}--ppt--executive-brief",
                f"{slug}--infographic--broadsheet",
                f"{slug}--infographic--bento",
                f"{slug}--infographic--split",
            ):
                client.table("templates").update({"preview_urls": [png_url]}).eq("slug", other_slug).execute()

    print(f"Updated {updated} keyword template sets in public.templates")

    # Sync existing config/brand-theme/default/* assets into brand_themes ('default')
    handle = (os.getenv("INSTAGRAM_USERNAME") or "@content.studio").strip()
    if handle and not handle.startswith("@"):
        handle = f"@{handle}"
    cover_bg_path = "config/brand-theme/default/brand_cover_bg.png"
    slide_bg_path = "config/brand-theme/default/brand_slide_bg.png"
    spare_cover_path = "config/brand-theme/default/spare_cover_ivory_globe_bg.png"
    default_theme_row = {
        "brand_key": "default",
        "name": "Official Brand Parchment (4:5 Asset)",
        "description": "Pre-rendered 1080x1350 warm parchment PNG background stored in Supabase Storage.",
        "style_family": "editorial",
        "handle": handle,
        "brand_name": "Content Studio",
        "polarity": "light",
        "active_cover_style": "hero",
        "cover_bg_path": cover_bg_path,
        "cover_bg_url": supabase_service.get_public_url(cover_bg_path),
        "spare_cover_bg_path": spare_cover_path,
        "spare_cover_bg_url": supabase_service.get_public_url(spare_cover_path),
        "slide_bg_path": slide_bg_path,
        "slide_bg_url": supabase_service.get_public_url(slide_bg_path),
        "palette": BUILTIN_THEMES[0]["palette"],
        "theme_config": {"pattern": "none", "scrimOpacity": 0.05},
        "recommended_keywords": ["explainer", "what-is-this", "policy-primer", "knowledge"],
        "is_builtin": True,
        "is_custom": False,
        "is_default": False,
    }
    client.table("brand_themes").upsert(default_theme_row, on_conflict="brand_key").execute()
    print("Synced 'default' brand_theme with config/brand-theme/default/* Storage URLs")


if __name__ == "__main__":
    main()
