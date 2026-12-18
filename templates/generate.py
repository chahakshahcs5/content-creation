"""Automated CLI Generator for 10-20 Slide PPTs, Single Infographics, and Dynamic Covers.

Usage examples:
  # Auto-match keyword from topic and build 12-slide PPTX + PDF:
  python templates/generate.py --topic "How UPI International Expansion Works" --slides 12 --format pptx,pdf

  # Build with custom JSON input data, custom background, and 16:9 widescreen aspect ratio:
  python templates/generate.py --keyword myth-vs-fact --data my_myths.json --bg brand.png --aspect 16:9 --format pptx,pdf,zip

  # Build a single-sheet infographic for any keyword:
  python templates/generate.py --keyword budget-breakdown --kind infographic --variant bento --aspect 4:5 --format png,pdf,svg

  # Build a PPT without cover slide and without branding:
  python templates/generate.py --keyword timeline --cover-mode none --no-branding --slides 10 --format pptx,pdf
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Optional

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from templates.engine import (
    KEYWORD_LIST,
    build_topic_payload,
    detect_keyword_from_topic,
    encode_image_data_uri,
    export_catalog_json,
    export_svgs,
    get_keyword_spec,
    render_cover_svg,
    render_deck_svgs,
    render_infographic_svg,
    resolve_aspect,
    resolve_theme_tokens,
)


def _load_image_uri(path_str: Optional[str]) -> tuple[Optional[bytes], Optional[str]]:
    if not path_str or path_str.lower() == "none" or path_str.startswith("#"):
        return None, None
    p = Path(path_str)
    if not p.is_absolute():
        p = (Path.cwd() / p).resolve()
    if not p.is_file():
        raise FileNotFoundError(f"Asset file not found: {path_str}")
    raw = p.read_bytes()
    return raw, encode_image_data_uri(raw, p.suffix)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 10-20 slide PPTs, Infographics, and Covers from keywords & data.")
    parser.add_argument("--topic", type=str, default="", help="Topic headline (auto-detects keyword if --keyword is omitted)")
    parser.add_argument("--keyword", type=str, default="", help="Keyword slug or name (e.g. explainer, myth-vs-fact, timeline)")
    parser.add_argument("--kind", choices=["ppt", "infographic", "cover", "all"], default="ppt", help="Output asset kind")
    parser.add_argument("--variant", type=str, default="", help="Template variant (e.g. editorial-signature, data-visual-grid, executive-brief, broadsheet, bento, split)")
    parser.add_argument("--data", type=str, default="", help="Path to JSON input payload")
    parser.add_argument("--slides", type=int, default=10, help="PPT slide count (enforced 10 to 20)")
    parser.add_argument("--aspect", type=str, default="4:5", help="Aspect ratio preset (4:5, 1:1, 9:16, 16:9, 4:3, a4) or custom W:H / WxH")
    parser.add_argument("--width", type=int, default=None, help="Custom width in pixels")
    parser.add_argument("--height", type=int, default=None, help="Custom height in pixels")
    parser.add_argument("--theme", type=str, default="warm-parchment", help="Theme preset key (see --list-themes)")
    parser.add_argument("--polarity", choices=["auto", "light", "dark"], default="auto", help="Theme polarity override")
    parser.add_argument("--bg", type=str, default="", help="Custom slide background path or #hex")
    parser.add_argument("--cover-bg", type=str, default="", help="Optional separate cover background path or #hex")
    parser.add_argument("--no-background", action="store_true", help="Disable background styling/patterns")
    parser.add_argument("--no-branding", action="store_true", help="Disable brand header/footer chrome")
    parser.add_argument("--brand-handle", type=str, default="@content.studio", help="Custom brand handle")
    parser.add_argument("--brand-name", type=str, default="Content Studio", help="Custom brand display name")
    parser.add_argument("--brand-logo", type=str, default="", help="Optional logo image path")
    parser.add_argument("--accent", type=str, default="", help="Custom accent #hex override")
    parser.add_argument("--cover-mode", choices=["dynamic", "custom", "none"], default="dynamic", help="Cover slide behavior")
    parser.add_argument("--cover-style", choices=["hero", "split", "spotlight"], default="hero", help="Dynamic cover style")
    parser.add_argument("--custom-cover", type=str, default="", help="Path to custom uploaded cover image")
    parser.add_argument("--no-cover-overlay", action="store_true", help="Render custom cover cleanly without text overlay")
    parser.add_argument("--format", type=str, default="pptx,pdf", help="Comma-separated export formats: pptx,pdf,png,jpg,svg,html,json,zip,all")
    parser.add_argument("--out-dir", type=str, default=str(REPO_ROOT / "output" / "generated"), help="Output directory")
    parser.add_argument("--name", type=str, default="", help="Base output filename")
    parser.add_argument("--dump-schema", type=str, default="", help="Write starter JSON input template for the keyword and exit")
    parser.add_argument("--sync-catalog", action="store_true", help="Export catalog.json to templates/catalog and apps/next/src/data")
    parser.add_argument("--list-keywords", action="store_true", help="Print all 37 supported keywords and exit")
    args = parser.parse_args()

    if args.sync_catalog:
        paths = export_catalog_json(REPO_ROOT)
        for p in paths:
            print(f"Synced catalog JSON: {p}")
        return

    if args.list_keywords:
        for kw in KEYWORD_LIST:
            print(f"{kw['num']:02d}. {kw['slug']:22s} | {kw['categoryName']:36s} | {kw['description']}")
        return

    user_data = json.loads(Path(args.data).read_text(encoding="utf-8")) if args.data else None
    kw = get_keyword_spec(args.keyword) if args.keyword else (detect_keyword_from_topic(args.topic) if args.topic else KEYWORD_LIST[0])

    if args.dump_schema:
        payload = build_topic_payload(
            keyword=kw["slug"],
            topic=args.topic or None,
            user_data=user_data,
            slide_count=args.slides,
            include_cover=args.cover_mode != "none",
        )
        out_p = Path(args.dump_schema).resolve()
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote JSON schema for '{kw['name']}': {out_p}")
        return

    aspect = resolve_aspect(args.aspect, args.width, args.height)
    bg_bytes, bg_uri = _load_image_uri(args.bg)
    cover_bg_bytes, cover_bg_uri = _load_image_uri(args.cover_bg or args.bg)
    _, custom_cover_uri = _load_image_uri(args.custom_cover)
    _, logo_uri = _load_image_uri(args.brand_logo)

    bg_hex = args.bg if args.bg.startswith("#") else None
    cov_hex = (args.cover_bg or args.bg) if (args.cover_bg or args.bg).startswith("#") else None

    tokens = resolve_theme_tokens(
        theme_key=args.theme,
        bg_bytes=bg_bytes,
        bg_color=bg_hex,
        polarity=args.polarity,
        accent_override=args.accent or None,
        background_enabled=not args.no_background,
    )
    cover_tokens = resolve_theme_tokens(
        theme_key=args.theme,
        bg_bytes=cover_bg_bytes,
        bg_color=cov_hex,
        polarity=args.polarity,
        accent_override=args.accent or None,
        background_enabled=not args.no_background,
    )

    payload = build_topic_payload(
        keyword=kw["slug"],
        topic=args.topic or None,
        user_data=user_data,
        slide_count=args.slides,
        include_cover=args.cover_mode != "none",
        variant_key=args.variant or ("broadsheet" if args.kind == "infographic" else "editorial-signature"),
    )

    slug_base = args.name or re.sub(r"[^a-z0-9]+", "_", payload["topic"].lower()).strip("_")[:48] or kw["slug"]
    out_dir = Path(args.out_dir).resolve()
    formats = [f.strip() for f in args.format.split(",") if f.strip()]

    kinds_to_build = ["ppt", "infographic", "cover"] if args.kind == "all" else [args.kind]
    for kind in kinds_to_build:
        if kind == "ppt":
            svgs = render_deck_svgs(
                payload=payload,
                aspect=aspect,
                tokens=tokens,
                cover_tokens=cover_tokens,
                variant_key=args.variant or "editorial-signature",
                cover_mode=args.cover_mode,
                cover_style=args.cover_style,
                branding_enabled=not args.no_branding,
                brand_handle=args.brand_handle,
                brand_name=args.brand_name,
                brand_logo_uri=logo_uri,
                bg_data_uri=bg_uri,
                cover_bg_data_uri=cover_bg_uri,
                custom_cover_uri=custom_cover_uri,
                custom_cover_overlay=not args.no_cover_overlay,
                background_enabled=not args.no_background,
            )
            written = export_svgs(svgs=svgs, payload=payload, aspect=aspect, formats=formats, out_dir=out_dir, base_name=f"{slug_base}_{kw['slug']}_ppt")
        elif kind == "infographic":
            svg = render_infographic_svg(
                payload=payload,
                aspect=aspect,
                tokens=tokens,
                variant_key=args.variant or "broadsheet",
                branding_enabled=not args.no_branding,
                brand_handle=args.brand_handle,
                brand_name=args.brand_name,
                brand_logo_uri=logo_uri,
                bg_data_uri=bg_uri,
                background_enabled=not args.no_background,
            )
            written = export_svgs(svgs=[svg], payload=payload, aspect=aspect, formats=formats, out_dir=out_dir, base_name=f"{slug_base}_{kw['slug']}_infographic")
        else:
            svg = render_cover_svg(
                payload=payload,
                aspect=aspect,
                tokens=cover_tokens,
                cover_style=args.cover_style,
                branding_enabled=not args.no_branding,
                brand_handle=args.brand_handle,
                brand_name=args.brand_name,
                brand_logo_uri=logo_uri,
                bg_data_uri=cover_bg_uri,
                background_enabled=not args.no_background,
                custom_cover_uri=custom_cover_uri if args.cover_mode == "custom" else None,
                custom_cover_overlay=not args.no_cover_overlay,
                slide_num=1,
                total_slides=1,
            )
            written = export_svgs(svgs=[svg], payload=payload, aspect=aspect, formats=formats, out_dir=out_dir, base_name=f"{slug_base}_{kw['slug']}_cover")

        for fmt, path in written.items():
            print(f"[{kind.upper()} · {kw['name']} · {aspect.width}x{aspect.height}] {fmt.upper()} -> {path}")


if __name__ == "__main__":
    main()
