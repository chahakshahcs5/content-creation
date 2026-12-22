"""Seed Supabase PostgreSQL tables (brand_themes, cover_templates) from canonical catalog.

Templates are now authored dynamically via the Studio Block Builder (/studio/builder).
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
API_DIR = REPO_ROOT / "apps" / "api"
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from core.supabase_client import supabase_service
from templates.engine.catalog_data import (
    COVER_STYLES,
    KEYWORD_COVER_EDITIONS,
    KEYWORD_LIST,
)
from templates.engine.themes import BUILTIN_THEMES


def seed_all() -> None:
    if not supabase_service.is_configured():
        raise RuntimeError("Supabase credentials missing in apps/api/.env")

    client = supabase_service.client

    # 1. Seed Built-in Brand Themes
    theme_rows = []
    for idx, t in enumerate(BUILTIN_THEMES):
        theme_rows.append(
            {
                "brand_key": t["brand_key"],
                "name": t["name"],
                "description": t["description"],
                "style_family": t.get("style_family", "editorial"),
                "handle": "@content.studio",
                "brand_name": "Content Studio",
                "polarity": t["polarity"],
                "active_cover_style": "hero",
                "cover_bg_path": "",
                "cover_bg_url": "",
                "slide_bg_path": "",
                "slide_bg_url": "",
                "palette": t["palette"],
                "theme_config": t.get("theme_config", {}),
                "recommended_keywords": t.get("recommended_keywords", []),
                "is_builtin": True,
                "is_custom": False,
                "is_default": idx == 0,
            }
        )
    client.table("brand_themes").upsert(theme_rows, on_conflict="brand_key").execute()
    print(f"Seeded {len(theme_rows)} brand_themes")

    # 2. Seed Cover Templates (37 keywords x 14 styles = 518)
    cover_rows = []
    for kw in KEYWORD_LIST:
        kw_editions = KEYWORD_COVER_EDITIONS.get(kw["slug"], {})
        for cs in COVER_STYLES:
            ed = kw_editions.get(cs["key"])
            ed_name = ed["name"] if ed else cs["name"]
            ed_desc = ed["description"] if ed else cs["description"]
            ed_badge = ed["badge"] if ed else None
            cov_data = dict(kw["sampleData"]["cover"])
            if ed_badge:
                cov_data["editionBadge"] = ed_badge
                cov_data["editionTitle"] = ed_name
            cover_rows.append(
                {
                    "slug": f"{kw['slug']}--cover--{cs['key']}",
                    "keyword_slug": kw["slug"],
                    "keyword_name": kw["name"],
                    "category_slug": kw["categorySlug"],
                    "name": f"{kw['name']} · {ed_name}",
                    "style_key": cs["key"],
                    "description": ed_desc,
                    "default_cover_data": cov_data,
                    "is_builtin": True,
                    "is_custom": False,
                }
            )
    for i in range(0, len(cover_rows), 60):
        chunk = cover_rows[i : i + 60]
        client.table("cover_templates").upsert(chunk, on_conflict="slug").execute()
    print(f"Seeded {len(cover_rows)} cover_templates")


if __name__ == "__main__":
    seed_all()
