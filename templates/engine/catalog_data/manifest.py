"""Canonical 5-Category / 37-Keyword Catalog, Auto-Matcher, and 10-20 Slide Topic Builder.

Single source of truth shared between Python CLI/FastAPI and Next.js TypeScript via catalog.json.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


from .categories import CATEGORIES
from .variants import PPT_VARIANTS, INFOGRAPHIC_VARIANTS, COVER_STYLES, KEYWORD_COVER_EDITIONS
from .keywords import KEYWORD_LIST
from ..themes import BUILTIN_THEMES
from ..aspect import ASPECT_PRESETS

def build_full_catalog_manifest() -> Dict[str, Any]:
    """Generate complete catalog manifest of 37 keywords x 3 PPT + 3 Infographic + 6 Cover + Themes."""
    from ..themes import BUILTIN_THEMES
    from ..aspect import ASPECT_PRESETS

    templates: List[Dict[str, Any]] = []
    covers: List[Dict[str, Any]] = []

    for kw in KEYWORD_LIST:
        for v in PPT_VARIANTS:
            templates.append({
                "slug": f"{kw['slug']}--ppt--{v['key']}",
                "keywordSlug": kw["slug"],
                "keywordName": kw["name"],
                "categorySlug": kw["categorySlug"],
                "categoryName": kw["categoryName"],
                "kind": "ppt",
                "variantKey": v["key"],
                "variantName": v["name"],
                "name": f"{kw['name']} — {v['name']}",
                "description": f"{kw['description']} ({v['description']})",
                "defaultSlideCount": 10,
                "minSlides": 10,
                "maxSlides": 20,
                "recommendedThemes": kw["recommendedThemes"],
                "tags": [kw["categorySlug"], kw["slug"], v["key"], *kw["triggers"][:3]],
                "modeScript": kw["modeScript"],
            })

        for v in INFOGRAPHIC_VARIANTS:
            templates.append({
                "slug": f"{kw['slug']}--infographic--{v['key']}",
                "keywordSlug": kw["slug"],
                "keywordName": kw["name"],
                "categorySlug": kw["categorySlug"],
                "categoryName": kw["categoryName"],
                "kind": "infographic",
                "variantKey": v["key"],
                "variantName": v["name"],
                "name": f"{kw['name']} — {v['name']} Infographic",
                "description": f"{kw['description']} ({v['description']})",
                "defaultSlideCount": 1,
                "minSlides": 1,
                "maxSlides": 1,
                "recommendedThemes": kw["recommendedThemes"],
                "tags": [kw["categorySlug"], kw["slug"], v["key"], "infographic"],
                "modeScript": kw["modeScript"],
            })

        _cover_vibe_desc = {
            "hero": f"Clean {kw['name']} presentation cover with minimal typography and '{kw['visualMotif'].replace('_', ' ')}' atmosphere.",
            "split": f"Modern two-tone gradient {kw['name']} poster cover with crisp headline contrast.",
            "spotlight": f"Framed gallery poster cover highlighting what your {kw['name']} deck is about.",
            "diagonal": f"Dynamic angled sash {kw['name']} cover balancing upper display typography and floating keyword visual.",
            "sidebar": f"Editorial left-rail spine {kw['name']} cover pairing a vertical metadata dock with crisp focal art.",
            "journal": f"Broadsheet front-page {kw['name']} cover with ruled masthead, abstract column, and figure box.",
            "badge": f"Modern keynote showcase {kw['name']} cover with centered typography above a framed visual stage.",
            "dashboard": f"Telemetry-style {kw['name']} cover with KPI chips, mini chart strip, and a data-room header.",
            "index": f"Numbered index plate for {kw['name']} briefings with metric strip and editorial rules.",
            "frame": f"Archival framed {kw['name']} cover with corner registration ticks and centered typography.",
            "quote-card": f"Editorial pull-quote {kw['name']} cover with oversized quotation mark, serif headline, and metric footer.",
        }
        kw_editions = KEYWORD_COVER_EDITIONS.get(kw["slug"], {})
        for cs in COVER_STYLES:
            ed = kw_editions.get(cs["key"])
            ed_name = ed["name"] if ed else cs["name"]
            ed_desc = ed["description"] if ed else _cover_vibe_desc.get(cs["key"], cs["description"])
            ed_badge = ed["badge"] if ed else None
            cov_data = dict(kw["sampleData"]["cover"])
            if ed_badge:
                cov_data["editionBadge"] = ed_badge
                cov_data["editionTitle"] = ed_name
            covers.append({
                "slug": f"{kw['slug']}--cover--{cs['key']}",
                "keywordSlug": kw["slug"],
                "keywordName": kw["name"],
                "categorySlug": kw["categorySlug"],
                "name": f"{kw['name']} · {ed_name}",
                "styleKey": cs["key"],
                "description": ed_desc,
                "defaultCoverData": cov_data,
            })

    return {
        "categories": CATEGORIES,
        "keywords": KEYWORD_LIST,
        "pptVariants": PPT_VARIANTS,
        "infographicVariants": INFOGRAPHIC_VARIANTS,
        "coverStyles": COVER_STYLES,
        "keywordCoverEditions": KEYWORD_COVER_EDITIONS,
        "aspectPresets": ASPECT_PRESETS,
        "themes": BUILTIN_THEMES,
        "templates": templates,
        "covers": covers,
    }


def export_catalog_json(repo_root: Optional[Path] = None) -> List[Path]:
    """Write canonical catalog JSON for both Python and Next.js TypeScript."""
    if repo_root is None:
        repo_root = Path(__file__).resolve().parents[3]
    manifest = build_full_catalog_manifest()
    payload = json.dumps(manifest, indent=2, ensure_ascii=False)
    targets = [
        repo_root / "templates" / "catalog" / "catalog.json",
        repo_root / "apps" / "next" / "src" / "data" / "catalog.json",
    ]
    for p in targets:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(payload, encoding="utf-8")
    return targets
