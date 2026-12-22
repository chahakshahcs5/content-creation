"""Pure blocks-v2 Python layout & rendering package.

Canonical source lives in templates/engine/blocks/ and mirrors
apps/next/src/lib/studio/blocks/. Always sync to apps/api/studio_engine/ via:
    python templates/sync_engine.py
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from ..aspect import AspectSpec
from ..svg_renderer.cover import render_cover_svg
from ..svg_renderer.primitives import (
    _render_backdrop,
    _render_chrome,
    _sanitize_svg_for_raster,
)
from .helpers import _normalize_spans
from .palette import _resolve_slide_tokens
from .renderers import _render_block_svg


def render_block_slide_svg(
    *,
    slide: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int = 1,
    total_slides: int = 1,
    section_label: str = "STUDIO",
    branding_enabled: bool = True,
    brand_handle: str = "@content.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    cover_payload: Optional[Dict[str, Any]] = None,
) -> str:
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0

    if slide.get("role") == "cover" and slide.get("coverStyleOverride") not in (None, "blocks") and cover_payload:
        return render_cover_svg(
            payload=cover_payload,
            aspect=aspect,
            tokens=tokens,
            cover_style=str(slide["coverStyleOverride"]),
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
            slide_num=slide_num,
            total_slides=total_slides,
        )

    slide_tokens = _resolve_slide_tokens(tokens, slide.get("backdrop"))
    backdrop = _render_backdrop(w=w, h=h, tokens=slide_tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    if slide.get("hideChrome"):
        chrome, top_y, bot_y = "", max(24.0, 42.0 * s), h - max(24.0, 42.0 * s)
    else:
        counter = f"{slide_num:02d} / {total_slides:02d}" if total_slides > 1 else aspect.ratio_text
        chrome, top_y, bot_y = _render_chrome(
            w=w, h=h, tokens=slide_tokens, branding_enabled=branding_enabled,
            brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
            section_label=section_label, counter_text=counter,
            footer_text=f"{brand_handle} · {section_label}", hide_top=False,
        )

    pad_x = 0.0 if slide.get("padding") == "bleed" else max(28.0, 52.0 * s)
    row_gap = max(12.0, 20.0 * s)
    content_x, content_y = pad_x, top_y + 12.0 * s
    content_w, content_h = max(120.0, w - 2 * pad_x), max(120.0, bot_y - top_y - 24.0 * s)

    rows = [r for r in (slide.get("rows") or []) if r.get("blocks")]
    total_w = sum(max(0.25, float(r.get("heightWeight") or 1.0)) for r in rows) or 1.0
    avail_h = max(60.0, content_h - row_gap * max(0, len(rows) - 1))

    body: List[str] = []
    cur_y = content_y
    for row in rows:
        blocks = list(row.get("blocks") or [])
        rh = max(36.0, avail_h * (max(0.25, float(row.get("heightWeight") or 1.0)) / total_w))
        spans = _normalize_spans(blocks)
        col_gap = max(10.0, 18.0 * s)
        col_unit = max(10.0, (content_w - col_gap * max(0, len(blocks) - 1)) / 12.0)
        cur_x = content_x
        for block, sp in zip(blocks, spans):
            bw = col_unit * sp
            body.append(_render_block_svg(block, cur_x, cur_y, bw, rh, slide_tokens, s, str(slide.get("id") or "sl")))
            cur_x += bw + col_gap
        cur_y += rh + row_gap

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(body)}{chrome}'
        f"</svg>"
    )


def render_block_deck_svgs(
    *,
    doc: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    branding_enabled: bool = True,
    brand_handle: str = "@content.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    cover_payload: Optional[Dict[str, Any]] = None,
) -> List[str]:
    slides = list(doc.get("slides") or [])
    total = len(slides)
    label = str(doc.get("title") or "STUDIO").upper()[:22]
    return [
        render_block_slide_svg(
            slide=sl,
            aspect=aspect,
            tokens=tokens,
            slide_num=i + 1,
            total_slides=total,
            section_label=label,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
            cover_payload=cover_payload,
        )
        for i, sl in enumerate(slides)
    ]

__all__ = ["render_block_slide_svg", "render_block_deck_svgs"]
