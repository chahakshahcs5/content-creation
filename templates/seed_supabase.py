"""Seed Supabase PostgreSQL tables (templates, brand_themes, cover_templates) from canonical catalog."""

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
    INFOGRAPHIC_VARIANTS,
    KEYWORD_LIST,
    PPT_VARIANTS,
    build_topic_payload,
)
from templates.engine.themes import BUILTIN_THEMES


def seed_all() -> None:
    if not supabase_service.is_configured():
        raise RuntimeError("Supabase credentials missing in apps/api/.env")

    client = supabase_service.client

    # 1. Seed 24 Built-in Brand Themes
    theme_rows = []
    for idx, t in enumerate(BUILTIN_THEMES):
        theme_rows.append({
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
        })
    client.table("brand_themes").upsert(theme_rows, on_conflict="brand_key").execute()
    print(f"Seeded {len(theme_rows)} brand_themes")

    # 2. Seed 222 Templates (37 keywords x 3 PPT + 3 Infographic)
    template_rows = []
    for kw in KEYWORD_LIST:
        sample = kw["sampleData"]
        for v in PPT_VARIANTS:
            payload = build_topic_payload(
                keyword=kw["slug"],
                slide_count=10,
                include_cover=True,
                variant_key=v["key"],
            )
            template_rows.append({
                "slug": f"{kw['slug']}--ppt--{v['key']}",
                "keyword_slug": kw["slug"],
                "keyword_name": kw["name"],
                "category_slug": kw["categorySlug"],
                "category_name": kw["categoryName"],
                "kind": "ppt",
                "variant_key": v["key"],
                "name": f"{kw['name']} — {v['name']}",
                "description": f"{kw['description']} ({v['description']})",
                "default_slide_count": 10,
                "min_slides": 10,
                "max_slides": 20,
                "supported_aspects": ["4:5", "1:1", "9:16", "16:9", "4:3", "a4", "custom"],
                "recommended_themes": kw["recommendedThemes"],
                "tags": [kw["categorySlug"], kw["slug"], v["key"], *kw["triggers"][:3]],
                "default_data": payload,
                "schema_spec": {
                    "minSlides": 10,
                    "maxSlides": 20,
                    "modeScript": kw["modeScript"],
                    "visualMotif": kw["visualMotif"],
                },
                "pptx_storage_path": f"templates/modes/pptx/{kw['num']:02d}_{kw['slug']}.pptx",
                "is_builtin": True,
            })

        for v in INFOGRAPHIC_VARIANTS:
            payload = build_topic_payload(
                keyword=kw["slug"],
                slide_count=10,
                include_cover=True,
                variant_key=v["key"],
            )
            template_rows.append({
                "slug": f"{kw['slug']}--infographic--{v['key']}",
                "keyword_slug": kw["slug"],
                "keyword_name": kw["name"],
                "category_slug": kw["categorySlug"],
                "category_name": kw["categoryName"],
                "kind": "infographic",
                "variant_key": v["key"],
                "name": f"{kw['name']} — {v['name']} Infographic",
                "description": f"{kw['description']} ({v['description']})",
                "default_slide_count": 1,
                "min_slides": 1,
                "max_slides": 1,
                "supported_aspects": ["4:5", "1:1", "9:16", "16:9", "4:3", "a4", "custom"],
                "recommended_themes": kw["recommendedThemes"],
                "tags": [kw["categorySlug"], kw["slug"], v["key"], "infographic"],
                "default_data": payload,
                "schema_spec": {
                    "visualMotif": kw["visualMotif"],
                },
                "is_builtin": True,
            })

    # Upsert in chunks of 60 for smooth PostgREST payloads
    for i in range(0, len(template_rows), 60):
        chunk = template_rows[i : i + 60]
        client.table("templates").upsert(chunk, on_conflict="slug").execute()
    print(f"Seeded {len(template_rows)} templates (PPT + Infographic)")

    # 3. Seed 111 Cover Templates (37 keywords x 3 styles)
    cover_rows = []
    for kw in KEYWORD_LIST:
        vibe_desc = {
            "hero": f"Bespoke {kw['name']} cover featuring '{kw['visualMotif'].replace('_', ' ')}' motif art and dynamic metrics.",
            "split": f"High-contrast color-blocked {kw['name']} masthead split paired with keyword schematic visual.",
            "spotlight": f"Oversized headline metric hook ('{kw['sampleData']['heroMetric']['value']}') leading into {kw['name']} preview art.",
        }
        for cs in COVER_STYLES:
            cover_rows.append({
                "slug": f"{kw['slug']}--cover--{cs['key']}",
                "keyword_slug": kw["slug"],
                "keyword_name": kw["name"],
                "category_slug": kw["categorySlug"],
                "name": f"{kw['name']} · {cs['name']}",
                "style_key": cs["key"],
                "description": vibe_desc.get(cs["key"], cs["description"]),
                "default_cover_data": kw["sampleData"]["cover"],
                "is_builtin": True,
                "is_custom": False,
            })
    for i in range(0, len(cover_rows), 60):
        chunk = cover_rows[i : i + 60]
        client.table("cover_templates").upsert(chunk, on_conflict="slug").execute()
    print(f"Seeded {len(cover_rows)} cover_templates")


if __name__ == "__main__":
    seed_all()
