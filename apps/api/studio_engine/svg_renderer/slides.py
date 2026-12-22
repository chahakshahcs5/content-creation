"""Self-contained SVG renderer for PPT slides (10-20), infographics, and covers across any aspect ratio."""

from __future__ import annotations

import html
import math
import re
import textwrap
from typing import Any, Dict, List, Optional, Sequence, Tuple

from ..aspect import AspectSpec
from ..cover_art import (
    get_keyword_edition_badge,
    get_keyword_vibe,
    render_cover_abstract_art,
    render_cover_decor,
)


from .primitives import _e, _wrap, _tspans, _font_family, _title_char_factor, _render_styled_card, _sanitize_svg_for_raster, _render_backdrop, _render_chrome
from .cover import render_cover_svg
from ..aspect import AspectSpec

def render_inner_slide_svg(
    *,
    slide: Dict[str, Any],
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int,
    total_slides: int,
    variant_key: str = "editorial-signature",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render an inner PPT slide cleanly across any variant and any aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"{slide_num:02d} / {total_slides:02d}",
        footer_text=payload["meta"]["footerText"], hide_top=False,
    )

    usable_w = w - 2 * pad_x
    cur_y = top_y + 10 * s
    parts: List[str] = []
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)
    t_attr = f'font-family="{t_font}"'
    c_factor = _title_char_factor(tokens)

    eyebrow = slide.get("eyebrow", payload["keywordName"].upper())
    parts.append(f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.8" font-family="{l_font}">{_e(eyebrow)}</text>')
    t_size = max(32.0, 48.0 * s)
    cur_y += t_size * 0.96 + 10 * s

    t_lines = _wrap(slide.get("title", ""), max(16, int(usable_w / (t_size * c_factor))), max_lines=2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_size * 1.12, t_size, pal["inkStrong"], weight=900, extra_attrs=t_attr))
    cur_y += max(0, len(t_lines) - 1) * t_size * 1.12 + 32 * s

    sub = slide.get("subtitle", "")
    if sub:
        sub_sz = max(19.0, 25.0 * s)
        s_lines = _wrap(sub, max(26, int(usable_w / (sub_sz * 0.50))), max_lines=2)
        parts.append(_tspans(s_lines, pad_x, cur_y, sub_sz * 1.32, sub_sz, pal["body"], weight=500))
        cur_y += max(1, len(s_lines)) * sub_sz * 1.32 + 12 * s

    rem_h = max(180.0, bot_y - cur_y)
    layout = slide.get("layout", "editorial_split")
    is_land = aspect.orientation == "landscape"

    if layout in ("bar_compare", "donut_share") and slide.get("bars"):
        bars = list(slide["bars"])[:6]
        row_h = rem_h / max(1, len(bars))
        for i, b in enumerate(bars):
            ry = cur_y + i * row_h + 6 * s
            parts.append(f'<text x="{pad_x:.1f}" y="{ry + 22*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" font-family="{l_font}">{_e(b.get("label",""))}</text>')
            parts.append(f'<text x="{w - pad_x:.1f}" y="{ry + 22*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="end" font-family="{t_font}">{_e(b.get("display",""))}</text>')
            bar_y = ry + 36 * s
            bar_h = max(16.0, min(26.0, row_h * 0.28))
            pct = max(6, min(100, int(b.get("pct", 50))))
            parts.append(f'<rect x="{pad_x:.1f}" y="{bar_y:.1f}" width="{usable_w:.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="{_e(pal["surfaceBorder"])}"/>')
            fill_col = pal["accent"] if i % 2 == 0 else pal["secondary"]
            parts.append(f'<rect x="{pad_x:.1f}" y="{bar_y:.1f}" width="{usable_w * (pct / 100.0):.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="{_e(fill_col)}"/>')
    elif layout in ("comparison_table", "before_after", "myth_fact", "winners_losers") and (slide.get("leftColumn") or slide.get("rightColumn")):
        left = slide.get("leftColumn") or {"heading": "Before", "points": []}
        right = slide.get("rightColumn") or {"heading": "After", "points": []}
        gap = 20 * s
        if is_land or aspect.orientation == "square":
            cw = (usable_w - gap) / 2
            cols = [(pad_x, left, pal["accent"]), (pad_x + cw + gap, right, pal["secondary"])]
            for cx, col_data, badge_col in cols:
                parts.append(_render_styled_card(x=cx, y=cur_y, w=cw, h=rem_h, rx=18, stroke_color=pal["surfaceBorder"], accent_bar_color=badge_col, top_bar=True, pal=pal, tokens=tokens, s=s))
                parts.append(f'<text x="{cx + 22*s:.1f}" y="{cur_y + 46*s:.1f}" font-size="{max(22, 28*s):.1f}" font-weight="900" fill="{_e(badge_col)}" font-family="{t_font}">{_e(col_data.get("heading",""))}</text>')
                py = cur_y + 88 * s
                for pt in col_data.get("points", [])[:4]:
                    lines = _wrap(f"• {pt}", max(17, int((cw - 44 * s) / (23 * s * 0.52))), max_lines=2)
                    parts.append(_tspans(lines, cx + 22 * s, py, 29 * s, max(18, 24 * s), pal["body"], weight=600))
                    py += len(lines) * 30 * s + 16 * s
        else:
            ch = (rem_h - gap) / 2
            for idx, (col_data, badge_col) in enumerate([(left, pal["accent"]), (right, pal["secondary"])]):
                ry = cur_y + idx * (ch + gap)
                parts.append(_render_styled_card(x=pad_x, y=ry, w=usable_w, h=ch, rx=18, stroke_color=pal["surfaceBorder"], accent_bar_color=badge_col, pal=pal, tokens=tokens, s=s))
                parts.append(f'<text x="{pad_x + 30*s:.1f}" y="{ry + 58*s:.1f}" font-size="{max(24, 30*s):.1f}" font-weight="900" fill="{_e(badge_col)}" font-family="{t_font}">{_e(col_data.get("heading",""))}</text>')
                parts.append(f'<line x1="{pad_x + 30*s:.1f}" y1="{ry + 78*s:.1f}" x2="{pad_x + usable_w - 30*s:.1f}" y2="{ry + 78*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
                pts = list(col_data.get("points", []))[:3]
                py = ry + 124 * s
                step_gap = max(24 * s, (ch - 140 * s) / max(1, len(pts)))
                for pt in pts:
                    lines = _wrap(f"• {pt}", max(24, int((usable_w - 60 * s) / (25 * s * 0.52))), max_lines=3)
                    parts.append(_tspans(lines, pad_x + 30 * s, py, 33 * s, max(20, 26 * s), pal["body"], weight=600))
                    py += max(step_gap, len(lines) * 33 * s + 18 * s)
    elif layout == "hero_stat" and slide.get("heroValue"):
        box_h = rem_h * 0.42
        gold_col = pal.get("gold", pal["secondary"])
        parts.append(_render_styled_card(x=pad_x, y=cur_y, w=usable_w, h=box_h, rx=20, stroke_color=pal["accent"], stroke_width=2.5, accent_bar_color=pal["accent"], pal=pal, tokens=tokens, s=s))
        parts.append(f'<text x="{w/2:.1f}" y="{cur_y + box_h*0.40:.1f}" font-size="{max(52, 86*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="middle" font-family="{t_font}">{_e(slide["heroValue"])}</text>')
        parts.append(f'<rect x="{w/2 - 42*s:.1f}" y="{cur_y + box_h*0.49:.1f}" width="{84*s:.1f}" height="{4.5*s:.1f}" rx="2.5" fill="{_e(gold_col)}"/>')
        hl_sz = max(20.0, 24.0 * s)
        hl = _wrap(slide.get("heroLabel", ""), max(28, int((usable_w - 84 * s) / (hl_sz * 0.52))), 3)
        parts.append(_tspans(hl, w / 2, cur_y + box_h * 0.65, hl_sz * 1.32, hl_sz, pal["body"], weight=600, anchor="middle"))
        items = list(slide.get("items") or [])[:3]
        if items:
            iy = cur_y + box_h + 28 * s
            gap = 24 * s
            cw = (usable_w - gap * (len(items) - 1)) / len(items)
            bar_cols = [pal["accent"], pal["secondary"], gold_col]
            for idx, it in enumerate(items):
                ix = pad_x + idx * (cw + gap)
                title_sz = max(19.0, 23.0 * s)
                body_sz = max(18.0, 21.0 * s)
                parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{46*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(bar_cols[idx % len(bar_cols)])}"/>')
                tlines = _wrap(it.get("title", ""), max(12, int(cw / (title_sz * 0.54))), 2)
                parts.append(_tspans(tlines, ix, iy + 32 * s, title_sz * 1.2, title_sz, pal["inkStrong"], weight=800, extra_attrs=f'font-family="{t_font}"'))
                body_y = iy + 32 * s + len(tlines) * title_sz * 1.2 + 12 * s
                blines = _wrap(it.get("body", ""), max(14, int(cw / (body_sz * 0.52))), 7)
                parts.append(_tspans(blines, ix, body_y, body_sz * 1.32, body_sz, pal["body"], weight=500))
    else:
        # Clean numbered rows / grid adapting to variant_key & orientation
        items = list(slide.get("items") or [])[:4]
        if variant_key == "data-visual-grid" or (is_land and len(items) >= 2):
            cols = 2
            rows = max(1, math.ceil(len(items) / cols))
            gap = 18 * s
            cw = (usable_w - gap) / cols
            ch = (rem_h - gap * (rows - 1)) / rows
            for idx, it in enumerate(items):
                c_i = idx % cols
                r_i = idx // cols
                bx = pad_x + c_i * (cw + gap)
                by = cur_y + r_i * (ch + gap)
                parts.append(_render_styled_card(x=bx, y=by, w=cw, h=ch, rx=18, stroke_color=pal["surfaceBorder"], accent_bar_color=pal["accent"] if idx % 2 == 0 else pal["secondary"], pal=pal, tokens=tokens, s=s))
                parts.append(f'<text x="{bx + 22*s:.1f}" y="{by + 44*s:.1f}" font-size="{max(26, 38*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{l_font}">{_e(it.get("code", f"0{idx+1}"))}</text>')
                parts.append(f'<text x="{bx + 22*s:.1f}" y="{by + 82*s:.1f}" font-size="{max(21, 27*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(it.get("title",""))}</text>')
                blines = _wrap(it.get("body", ""), max(15, int((cw - 44 * s) / (23 * s * 0.52))), 3)
                parts.append(_tspans(blines, bx + 22 * s, by + 116 * s, 29 * s, max(18, 24 * s), pal["body"], weight=500))
        elif len(items) == 2 and layout == "editorial_split":
            gap = 26 * s
            ch = (rem_h - gap) / 2
            hero_tag = slide.get("heroValue", "")
            for idx, it in enumerate(items):
                ry = cur_y + idx * (ch + gap)
                accent_c = pal["accent"] if idx == 0 else pal["secondary"]
                parts.append(_render_styled_card(x=pad_x, y=ry, w=usable_w, h=ch, rx=20, stroke_color=pal["surfaceBorder"], accent_bar_color=accent_c, pal=pal, tokens=tokens, s=s))
                parts.append(f'<text x="{pad_x + 34*s:.1f}" y="{ry + 62*s:.1f}" font-size="{max(32, 46*s):.1f}" font-weight="900" fill="{_e(accent_c)}" font-family="{l_font}">{_e(it.get("code", f"0{idx+1}"))}</text>')
                if idx == 0 and hero_tag:
                    tw = max(140 * s, (len(hero_tag) * 12.5 + 36) * s)
                    px = pad_x + usable_w - tw - 30 * s
                    parts.append(f'<rect x="{px:.1f}" y="{ry + 28*s:.1f}" width="{tw:.1f}" height="{40*s:.1f}" rx="{20*s:.1f}" fill="{_e(pal["canvasBg"])}" stroke="{_e(accent_c)}" stroke-width="1.5"/>')
                    parts.append(f'<text x="{px + tw/2:.1f}" y="{ry + 55*s:.1f}" font-size="{max(17, 19*s):.1f}" font-weight="800" fill="{_e(accent_c)}" text-anchor="middle" font-family="{l_font}">{_e(hero_tag)}</text>')
                it_t_sz = max(24.0, 30.0 * s)
                tlines = _wrap(it.get("title", ""), max(18, int((usable_w - 68 * s) / (it_t_sz * 0.54))), 2)
                parts.append(_tspans(tlines, pad_x + 34 * s, ry + 114 * s, it_t_sz * 1.18, it_t_sz, pal["inkStrong"], weight=800, extra_attrs=f'font-family="{t_font}"'))
                by_start = ry + 114 * s + len(tlines) * it_t_sz * 1.18 + 16 * s
                b_sz = max(21.0, 26.0 * s)
                blines = _wrap(it.get("body", ""), max(22, int((usable_w - 68 * s) / (b_sz * 0.52))), 5)
                parts.append(_tspans(blines, pad_x + 34 * s, by_start, b_sz * 1.38, b_sz, pal["body"], weight=500))
        else:
            row_h = rem_h / max(1, len(items))
            for idx, it in enumerate(items):
                ry = cur_y + idx * row_h
                if idx > 0:
                    parts.append(f'<line x1="{pad_x:.1f}" y1="{ry:.1f}" x2="{w - pad_x:.1f}" y2="{ry:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
                parts.append(f'<text x="{pad_x:.1f}" y="{ry + 48*s:.1f}" font-size="{max(28, 44*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{l_font}">{_e(it.get("code", f"0{idx+1}"))}</text>')
                tx = pad_x + 80 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry + 38*s:.1f}" font-size="{max(22, 29*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(it.get("title",""))}</text>')
                blines = _wrap(it.get("body", ""), max(22, int((usable_w - 88 * s) / (24 * s * 0.52))), 3)
                parts.append(_tspans(blines, tx, ry + 74 * s, 30 * s, max(19, 24 * s), pal["body"], weight=500))

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )


def render_closing_slide_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int,
    total_slides: int,
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render closing takeaway + sources slide."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"{slide_num:02d} / {total_slides:02d}",
        footer_text=payload["meta"]["closingFooterText"], hide_top=False,
    )

    cl = payload["closing"]
    usable_w = w - 2 * pad_x
    cur_y = top_y + 18 * s
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)
    parts: List[str] = [
        f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.8" font-family="{l_font}">{_e(cl.get("eyebrow", "KEY TAKEAWAY"))}</text>'
    ]
    t_sz = max(32.0, 48.0 * s)
    cur_y += t_sz * 0.98 + 10 * s
    t_lines = _wrap(cl.get("title", ""), max(18, int(usable_w / (t_sz * _title_char_factor(tokens)))), 2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_sz * 1.12, t_sz, pal["inkStrong"], weight=900, extra_attrs=f'font-family="{t_font}"'))
    cur_y += max(0, len(t_lines) - 1) * t_sz * 1.12 + 26 * s

    parts.append(f'<line x1="{pad_x:.1f}" y1="{cur_y:.1f}" x2="{w - pad_x:.1f}" y2="{cur_y:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2.5"/>')
    cur_y += 44 * s
    take_sz = max(22.0, 34.0 * s)
    take_lines = _wrap(f"“{cl.get('takeaway', '')}”", max(22, int(usable_w / (take_sz * 0.52))), 4)
    parts.append(_tspans(take_lines, pad_x, cur_y, take_sz * 1.32, take_sz, pal["ink"], weight=600, extra_attrs='font-style="italic"'))
    cur_y += len(take_lines) * take_sz * 1.35 + 28 * s
    parts.append(f'<line x1="{pad_x:.1f}" y1="{cur_y:.1f}" x2="{w - pad_x:.1f}" y2="{cur_y:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2.5"/>')
    cur_y += 40 * s

    parts.append(f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">VERIFIED SOURCES</text>')
    cur_y += 30 * s
    for src in (cl.get("sources") or [])[:4]:
        slines = _wrap(f"• {src}", max(28, int(usable_w / (23 * s * 0.5))), 2)
        parts.append(_tspans(slines, pad_x, cur_y, 28 * s, max(18, 23 * s), pal["body"], weight=600))
        cur_y += len(slines) * 29 * s + 10 * s

    parts.append(f'<text x="{pad_x:.1f}" y="{bot_y - 10*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(cl.get("cta",""))}</text>')

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )


def render_deck_svgs(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    cover_tokens: Optional[Dict[str, Any]] = None,
    variant_key: str = "editorial-signature",
    cover_mode: str = "dynamic",
    cover_style: str = "hero",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    cover_bg_data_uri: Optional[str] = None,
    custom_cover_uri: Optional[str] = None,
    custom_cover_overlay: bool = True,
    background_enabled: bool = True,
) -> List[str]:
    """Render full 10-20 slide PPT deck as SVG documents."""
    include_cover = cover_mode != "none" and payload.get("cover") is not None
    slides = list(payload.get("slides") or [])
    total = (1 if include_cover else 0) + len(slides) + 1
    if total < 10 or total > 20:
        raise ValueError(f"Deck must have 10 to 20 slides; got {total}.")

    svgs: List[str] = []
    idx = 1
    if include_cover:
        svgs.append(render_cover_svg(
            payload=payload,
            aspect=aspect,
            tokens=cover_tokens or tokens,
            cover_style=cover_style,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=cover_bg_data_uri or bg_data_uri,
            background_enabled=background_enabled,
            custom_cover_uri=custom_cover_uri if cover_mode == "custom" else None,
            custom_cover_overlay=custom_cover_overlay,
            slide_num=1,
            total_slides=total,
        ))
        idx += 1

    for sl in slides:
        svgs.append(render_inner_slide_svg(
            slide=sl,
            payload=payload,
            aspect=aspect,
            tokens=tokens,
            slide_num=idx,
            total_slides=total,
            variant_key=variant_key,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
        ))
        idx += 1

    svgs.append(render_closing_slide_svg(
        payload=payload,
        aspect=aspect,
        tokens=tokens,
        slide_num=idx,
        total_slides=total,
        branding_enabled=branding_enabled,
        brand_handle=brand_handle,
        brand_name=brand_name,
        brand_logo_uri=brand_logo_uri,
        bg_data_uri=bg_data_uri,
        background_enabled=background_enabled,
    ))
    return svgs


