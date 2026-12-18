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


from .primitives import _e, _wrap, _tspans, _font_family, _short_svg_id, _hex_luma_255, _contrast_text_on, _mix_hex, _sanitize_svg_for_raster, _render_linear_band_rect, _fit_cover_headline, _render_cover_typography_stack, _render_backdrop, _render_chrome
from ..aspect import AspectSpec
from ..cover_art import get_keyword_edition_badge, get_keyword_vibe, render_cover_abstract_art, render_cover_decor

def render_cover_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    cover_style: str = "hero",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    custom_cover_uri: Optional[str] = None,
    custom_cover_overlay: bool = True,
    slide_num: int = 1,
    total_slides: int = 10,
) -> str:
    """Render dynamic or custom cover SVG adapted to any aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)
    slug = payload.get("keywordSlug", "explainer")
    vibe = get_keyword_vibe(slug)
    comp = vibe.get("composition", "hero-editorial")
    badge_tag = get_keyword_edition_badge(slug, cover_style)
    fs = tokens.get("font_style") or "modern-sans"
    title_font_attr = f'font-family="{_font_family("title", tokens)}"' if fs != "modern-sans" else ('font-family="Georgia, \'Times New Roman\', serif"' if vibe["serifTitle"] else "")

    if custom_cover_uri and not custom_cover_overlay:
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<image href="{_e(custom_cover_uri)}" x="0" y="0" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice"/>'
            f'</svg>'
        )

    bg_uri_effective = custom_cover_uri or bg_data_uri
    decor = "" if custom_cover_uri else render_cover_decor(slug, w, h, pal, s)
    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_uri_effective, background_enabled=background_enabled or bool(custom_cover_uri), scrim_override=0.42 if custom_cover_uri else None) + decor
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"01 / {total_slides:02d}" if total_slides > 1 else "",
        footer_text=payload["meta"]["footerText"], hide_top=True,
    )

    cov = payload.get("cover") or {
        "kicker": payload["keywordName"].upper(),
        "title": payload["topic"],
        "subtitle": "",
        "metrics": [],
    }
    usable_w = w - 2 * pad_x
    is_land = aspect.orientation == "landscape"
    is_centered = comp == "centered-serif" and not is_land
    is_track = comp == "kinetic-track"
    is_clash = comp == "color-clash"

    body_parts: List[str] = []

    if branding_enabled:
        lx = pad_x
        if brand_logo_uri:
            lsz = max(22.0, 28.0 * s)
            body_parts.append(f'<image href="{_e(brand_logo_uri)}" x="{lx:.1f}" y="{top_y - 4*s:.1f}" width="{lsz:.1f}" height="{lsz:.1f}" preserveAspectRatio="xMidYMid meet"/>')
            lx += lsz + 10 * s
        body_parts.append(f'<text x="{lx:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(16, 20*s):.1f}" font-weight="800" fill="{_e(pal["ink"])}" fill-opacity="0.86" font-family="Segoe UI, sans-serif">{_e(brand_handle or brand_name)}</text>')
        pill_w = min(324.0 * s, max(166.0 * s, len(badge_tag) * 11.4 * s + 44.0 * s))
        body_parts.append(f'<rect x="{w - pad_x - pill_w:.1f}" y="{top_y - 4*s:.1f}" width="{pill_w:.1f}" height="{28*s:.1f}" rx="{5 if is_centered else 14}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.88" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.2"/>')
        body_parts.append(f'<circle cx="{w - pad_x - pill_w + 15*s:.1f}" cy="{top_y + 10*s:.1f}" r="{4.5*s:.1f}" fill="{_e(pal.get("gold", pal["secondary"]))}"/>')
        body_parts.append(f'<text x="{w - pad_x - pill_w/2 + 6*s:.1f}" y="{top_y + 15*s:.1f}" font-size="{max(12, 14.5*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')

    content_start_y = top_y + (54.0 * s if branding_enabled else 22.0 * s)
    avail_h = max(240.0, bot_y - content_start_y - 14.0 * s)
    kicker_text = str(cov.get("kicker") or payload["keywordName"]).strip()
    title_text = str(cov.get("title") or payload["topic"]).strip()
    sub_text = str(cov.get("subtitle") or "").strip()
    sub_size = max(18.0, (23.0 if is_land else 26.0) * s)

    if cover_style == "split":
        base_stop = pal["secondary"] if is_clash else pal["accent"]
        alt_base = pal["accent"] if is_clash else pal["secondary"]
        end_stop = _mix_hex(base_stop, alt_base, 0.28)
        on_slab_ink = _contrast_text_on(base_stop)
        if _contrast_text_on(end_stop) != on_slab_ink:
            end_stop = _mix_hex(base_stop, "#090D16" if on_slab_ink == "#FFFFFF" else "#FFFFFF", 0.18)
        g_id = f'covclip_{_short_svg_id(f"{base_stop}:{end_stop}:{w}x{h}")}'
        use_custom_split_ink = bool(tokens.get("has_ink_override")) and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(base_stop)) >= 42.0
        split_title_ink = pal["inkStrong"] if use_custom_split_ink else on_slab_ink
        split_sub_ink = _mix_hex(pal["inkStrong"], base_stop, 0.14) if use_custom_split_ink else on_slab_ink
        slab_pill_bg = "rgba(255,255,255,0.18)" if on_slab_ink == "#FFFFFF" else "rgba(15,23,42,0.12)"
        slab_pill_border = "rgba(255,255,255,0.42)" if on_slab_ink == "#FFFFFF" else "rgba(15,23,42,0.28)"

        if is_land:
            slab_w = usable_w * 0.56
            slab_h = avail_h - 8 * s
            right_x = pad_x + slab_w + 26 * s
            right_w = usable_w - slab_w - 26 * s
            body_parts.append(_render_linear_band_rect(pad_x, content_start_y, slab_w, slab_h, 26, base_stop, end_stop, g_id))
            body_parts.append(f'<circle cx="{pad_x + slab_w - 44*s:.1f}" cy="{content_start_y + 56*s:.1f}" r="{76*s:.1f}" fill="{_e(on_slab_ink)}" fill-opacity="0.06"/>')
            in_pad = 38 * s
            text_w = slab_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 58 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 20 * s, zone_h=slab_h - 40 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": split_title_ink, "pillBg": slab_pill_bg, "pillBorder": slab_pill_border, "title": split_title_ink, "sub": split_sub_ink, "rule": split_title_ink},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 18 * s, w=right_w, h=slab_h - 80 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<line x1="{right_x:.1f}" y1="{content_start_y + slab_h - 50*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + slab_h - 50*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
            body_parts.append(f'<text x="{right_x:.1f}" y="{content_start_y + slab_h - 20*s:.1f}" font-size="{max(14, 17*s):.1f}" font-weight="800" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} DECK</text>')
        else:
            slab_h = avail_h * 0.68
            in_pad = 40 * s
            text_w = usable_w - 2 * in_pad
            body_parts.append(_render_linear_band_rect(pad_x, content_start_y, usable_w, slab_h, 28, base_stop, end_stop, g_id))
            body_parts.append(f'<circle cx="{pad_x + usable_w - 54*s:.1f}" cy="{content_start_y + 64*s:.1f}" r="{88*s:.1f}" fill="{_e(on_slab_ink)}" fill-opacity="0.06"/>')
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 64 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 24 * s, zone_h=slab_h - 48 * s,
                v_bias=0.48, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": split_title_ink, "pillBg": slab_pill_bg, "pillBorder": slab_pill_border, "title": split_title_ink, "sub": split_sub_ink, "rule": split_title_ink},
            ))
            below_y = content_start_y + slab_h + 18 * s
            below_h = max(80.0 * s, bot_y - below_y - 8.0 * s)
            below_mid = below_y + below_h * 0.48
            body_parts.append(f'<text x="{pad_x:.1f}" y="{below_mid - 8*s:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{below_mid + 22*s:.1f}" font-size="{max(18, 24*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} Presentation</text>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=w - pad_x - usable_w * 0.34, y=below_y + 4 * s, w=usable_w * 0.34, h=below_h - 8 * s, pal=pal, s=s, opacity=0.94
            ))
    elif cover_style == "spotlight":
        card_h = avail_h - 10 * s
        in_pad = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{card_h:.1f}" rx="26" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
        body_parts.append(f'<rect x="{pad_x + 14*s:.1f}" y="{content_start_y + 14*s:.1f}" width="{usable_w - 28*s:.1f}" height="{card_h - 28*s:.1f}" rx="18" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')
        bar_x = pad_x + (usable_w - 78 * s) / 2 if (is_centered and not is_land) else (pad_x + in_pad)
        body_parts.append(f'<rect x="{bar_x:.1f}" y="{content_start_y + 28*s:.1f}" width="{78*s:.1f}" height="{6*s:.1f}" rx="3" fill="{_e(pal["accent"])}"/>')
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + in_pad + 20 * s
            right_w = usable_w - text_w - in_pad * 2 - 20 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 46 * s, zone_h=card_h - 96 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 44 * s, w=right_w, h=card_h - 88 * s, pal=pal, s=s, opacity=0.94
            ))
        else:
            text_w = usable_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 62 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 46 * s, zone_h=card_h * 0.52,
                v_bias=0.44, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal.get("gold", pal["accent"])},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=pad_x + in_pad, y=content_start_y + card_h * 0.57, w=text_w, h=card_h * 0.30, pal=pal, s=s, opacity=0.85
            ))
            bot_meta_y = content_start_y + card_h - 36 * s
            body_parts.append(f'<line x1="{pad_x + in_pad:.1f}" y1="{bot_meta_y - 26*s:.1f}" x2="{w - pad_x - in_pad:.1f}" y2="{bot_meta_y - 26*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{pad_x + in_pad:.1f}" y="{bot_meta_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x - in_pad:.1f}" y="{bot_meta_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])}</text>')
    elif cover_style == "dashboard":
        in_pad = 38 * s
        card_x = pad_x
        card_w = usable_w
        card_y = content_start_y
        card_h = avail_h - 8 * s
        gold_col = pal.get("gold", pal["secondary"])
        body_parts.append(f'<rect x="{card_x:.1f}" y="{card_y:.1f}" width="{card_w:.1f}" height="{card_h:.1f}" rx="22" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
        for di, dot_c in enumerate((pal["accent"], gold_col, pal["secondary"])):
            body_parts.append(f'<circle cx="{card_x + in_pad + di*16*s:.1f}" cy="{card_y + 26*s:.1f}" r="{5*s:.1f}" fill="{_e(dot_c)}"/>')
        body_parts.append(f'<text x="{card_x + card_w - in_pad:.1f}" y="{card_y + 30*s:.1f}" text-anchor="end" font-size="{max(11, 13*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.3" font-family="Segoe UI, sans-serif">DATA SHEET · {_e(badge_tag)}</text>')
        body_parts.append(f'<line x1="{card_x + in_pad:.1f}" y1="{card_y + 44*s:.1f}" x2="{card_x + card_w - in_pad:.1f}" y2="{card_y + 44*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')

        inner_top = card_y + 58 * s
        inner_w = card_w - 2 * in_pad
        text_w = inner_w * 0.5 if is_land else inner_w
        t_lines, t_sz = _fit_cover_headline(title_text, text_w, (50 if is_land else 60) * s, 34 * s, 4)
        s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=2)
        stack_zone_h = card_h * (0.5 if is_land else 0.36)
        body_parts.append(_render_cover_typography_stack(
            x=card_x + in_pad, width=text_w, zone_top=inner_top, zone_h=stack_zone_h,
            v_bias=0.42, align="middle" if (is_centered and not is_land) else "start",
            kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
            title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
            is_centered=is_centered and not is_land, is_track=is_track, s=s,
            inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": gold_col},
        ))

        chips = list((cov.get("metrics") or [])[:3])
        while len(chips) < 3:
            chips.append({"value": f"{len(chips)+1}0{len(chips)+1}", "label": payload["keywordName"]})
        chip_y = inner_top + stack_zone_h + 18 * s
        chip_h = max(58 * s, min(96 * s, card_h * 0.18))
        chip_gap = 12 * s
        chip_w = (inner_w - chip_gap * 2) / 3
        for i, m in enumerate(chips):
            cx = card_x + in_pad + i * (chip_w + chip_gap)
            chip_col = pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold_col)
            body_parts.append(f'<rect x="{cx:.1f}" y="{chip_y:.1f}" width="{chip_w:.1f}" height="{chip_h:.1f}" rx="14" fill="{_e(pal["canvasBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{cx + 14*s:.1f}" y="{chip_y + chip_h*0.48:.1f}" font-size="{max(19, 27*s):.1f}" font-weight="900" fill="{_e(chip_col)}" font-family="{_font_family("title", tokens)}">{_e(m.get("value", ""))}</text>')
            lbl = m.get("label", "")
            lbl = lbl[:21] + "…" if len(lbl) > 22 else lbl
            body_parts.append(f'<text x="{cx + 14*s:.1f}" y="{chip_y + chip_h*0.78:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" font-family="Segoe UI, sans-serif">{_e(lbl)}</text>')

        chart_y = chip_y + chip_h + 18 * s
        chart_h = max(40 * s, card_y + card_h - chart_y - 52 * s)
        if chart_h > 30 * s:
            bar_n = 7
            bar_gap = 10 * s
            bar_w = (inner_w - bar_gap * (bar_n - 1)) / bar_n
            for i, f in enumerate([0.36, 0.52, 0.44, 0.7, 0.58, 0.86, 0.96]):
                bh = chart_h * f
                bx = card_x + in_pad + i * (bar_w + bar_gap)
                bar_col = pal["accent"] if i >= 5 else (pal["secondary"] if i % 2 == 0 else gold_col)
                body_parts.append(f'<rect x="{bx:.1f}" y="{chart_y + chart_h - bh:.1f}" width="{bar_w:.1f}" height="{bh:.1f}" rx="{min(6, bar_w/3):.1f}" fill="{_e(bar_col)}" fill-opacity="{0.95 if i >= 5 else 0.55}"/>')
            body_parts.append(f'<line x1="{card_x + in_pad:.1f}" y1="{chart_y + chart_h:.1f}" x2="{card_x + in_pad + inner_w:.1f}" y2="{chart_y + chart_h:.1f}" stroke="{_e(pal["ink"])}" stroke-opacity="0.35" stroke-width="1.5"/>')

        foot_y = card_y + card_h - 18 * s
        body_parts.append(f'<text x="{card_x + in_pad:.1f}" y="{foot_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
        body_parts.append(f'<text x="{card_x + card_w - in_pad:.1f}" y="{foot_y:.1f}" text-anchor="end" font-size="{max(14, 17*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} · {_e(aspect.ratio_text)}</text>')
    elif cover_style == "index":
        text_w = usable_w
        t_lines, t_sz = _fit_cover_headline(title_text, text_w, 58 * s, 34 * s, 3)
        s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=2)
        body_parts.append(_render_cover_typography_stack(
            x=pad_x, width=text_w, zone_top=content_start_y, zone_h=avail_h * 0.4,
            v_bias=0.4, align="middle" if is_centered else "start",
            kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
            title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
            is_centered=is_centered, is_track=is_track, s=s,
            inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
        ))

        rows_top = content_start_y + avail_h * 0.44
        entries = list((payload.get("infographic") or {}).get("pillars") or [])[:4]
        row_h = min(48 * s, (avail_h * 0.32) / max(1, len(entries)))
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{rows_top:.1f}" x2="{w - pad_x:.1f}" y2="{rows_top:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2" stroke-opacity="0.55"/>')
        for i, p in enumerate(entries):
            ry = rows_top + (i + 1) * row_h - row_h * 0.3
            body_parts.append(f'<text x="{pad_x:.1f}" y="{ry:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{i + 1:02d}</text>')
            body_parts.append(f'<text x="{pad_x + 34*s:.1f}" y="{ry:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(p.get("title", ""))}</text>')
            body_parts.append(f'<text x="{w - pad_x:.1f}" y="{ry:.1f}" text-anchor="end" font-size="{max(12, 15*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" font-family="Segoe UI, sans-serif">{_e(p.get("code", ""))}</text>')
            body_parts.append(f'<line x1="{pad_x:.1f}" y1="{ry + 10*s:.1f}" x2="{w - pad_x:.1f}" y2="{ry + 10*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')

        strip_y = content_start_y + avail_h - 64 * s
        metrics = list((cov.get("metrics") or [])[:3])
        for i, m in enumerate(metrics):
            mx = pad_x + i * (usable_w / max(1, len(metrics)))
            body_parts.append(f'<text x="{mx:.1f}" y="{strip_y + 18*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{_font_family("title", tokens)}">{_e(m.get("value", ""))}</text>')
            body_parts.append(f'<text x="{mx:.1f}" y="{strip_y + 38*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" font-family="Segoe UI, sans-serif">{_e(m.get("label", ""))}</text>')
        body_parts.append(f'<text x="{w - pad_x:.1f}" y="{strip_y + 18*s:.1f}" text-anchor="end" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["secondary"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} · {_e(aspect.ratio_text)}</text>')
    elif cover_style == "frame":
        fm = 24 * s
        body_parts.append(f'<rect x="{fm:.1f}" y="{fm:.1f}" width="{w - 2*fm:.1f}" height="{h - 2*fm:.1f}" fill="none" stroke="{_e(pal["ink"])}" stroke-width="{max(2, 2.5*s):.1f}" stroke-opacity="0.5"/>')
        body_parts.append(f'<rect x="{fm + 8*s:.1f}" y="{fm + 8*s:.1f}" width="{w - 2*(fm + 8*s):.1f}" height="{h - 2*(fm + 8*s):.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')
        for cx, cy, dx, dy in ((fm, fm, 1, 1), (w - fm, fm, -1, 1), (fm, h - fm, 1, -1), (w - fm, h - fm, -1, -1)):
            body_parts.append(f'<path d="M{cx:.1f} {cy + 22*s*dy:.1f} L{cx:.1f} {cy:.1f} L{cx + 22*s*dx:.1f} {cy:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{max(2, 3*s):.1f}"/>')

        text_w = usable_w * 0.84
        bx = pad_x + (usable_w - text_w) / 2
        t_lines, t_sz = _fit_cover_headline(title_text, text_w, 64 * s, 36 * s, 4)
        s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=2)
        body_parts.append(_render_cover_typography_stack(
            x=bx, width=text_w, zone_top=content_start_y + avail_h * 0.08, zone_h=avail_h * 0.56,
            v_bias=0.42, align="middle",
            kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
            title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
            is_centered=True, is_track=False, s=s,
            inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal.get("gold", pal["accent"])},
        ))
        body_parts.append(render_cover_abstract_art(
            slug=slug, composition=comp, x=bx, y=content_start_y + avail_h * 0.64, w=text_w, h=avail_h * 0.2, pal=pal, s=s, opacity=0.9
        ))
        foot_y = h - fm - 18 * s
        body_parts.append(f'<text x="{fm + 18*s:.1f}" y="{foot_y:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
        body_parts.append(f'<text x="{w - fm - 18*s:.1f}" y="{foot_y:.1f}" text-anchor="end" font-size="{max(11, 13*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} · {_e(aspect.ratio_text)}</text>')
    elif cover_style == "quote-card":
        card_x = pad_x
        card_w = usable_w
        card_y = content_start_y + 10 * s
        card_h = avail_h - 18 * s
        in_x = card_x + 56 * s
        text_w = card_w - 112 * s
        body_parts.append(f'<rect x="{card_x:.1f}" y="{card_y:.1f}" width="{card_w:.1f}" height="{card_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.6"/>')
        body_parts.append(f'<text x="{in_x:.1f}" y="{card_y + 118*s:.1f}" font-size="{210*s:.1f}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.15">“</text>')
        body_parts.append(f'<text x="{in_x + 8*s:.1f}" y="{card_y + 62*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.5" font-family="Segoe UI, sans-serif">{_e(kicker_text.upper())}</text>')
        q_lines, q_sz = _fit_cover_headline(title_text, text_w, (58 if is_land else 66) * s, 36 * s, 4)
        q_start_y = card_y + 158 * s
        body_parts.append(_tspans(q_lines, in_x, q_start_y, q_sz * 1.12, q_sz, pal["inkStrong"], weight=800, extra_attrs="font-family=\"Georgia, 'Times New Roman', serif\""))
        q_sub_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
        q_sub_y = q_start_y + max(0, len(q_lines) - 1) * q_sz * 1.12 + 46 * s
        body_parts.append(_tspans(q_sub_lines, in_x, q_sub_y, sub_size * 1.34, sub_size, pal["body"], weight=500))
        q_rule_y = q_sub_y + max(0, len(q_sub_lines) - 1) * sub_size * 1.34 + 30 * s
        body_parts.append(f'<line x1="{in_x:.1f}" y1="{q_rule_y:.1f}" x2="{card_x + card_w - 56*s:.1f}" y2="{q_rule_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
        q_metrics = list((cov.get("metrics") or [])[:3])
        for i, m in enumerate(q_metrics):
            mx = in_x + i * (text_w / max(1, len(q_metrics)))
            met_col = pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else pal.get("gold", pal["accent"]))
            body_parts.append(f'<text x="{mx:.1f}" y="{q_rule_y + 46*s:.1f}" font-size="{max(21, 30*s):.1f}" font-weight="900" fill="{_e(met_col)}" font-family="{_font_family("title", tokens)}">{_e(m.get("value", ""))}</text>')
            body_parts.append(f'<text x="{mx:.1f}" y="{q_rule_y + 66*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" font-family="Segoe UI, sans-serif">{_e(m.get("label", ""))}</text>')
        body_parts.append(f'<text x="{in_x:.1f}" y="{card_y + card_h - 24*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
        body_parts.append(f'<text x="{card_x + card_w - 56*s:.1f}" y="{card_y + card_h - 24*s:.1f}" text-anchor="end" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} · {_e(aspect.ratio_text)}</text>')
    elif cover_style == "masthead":
        bar_col = pal["secondary"] if is_clash else pal["accent"]
        on_bar_ink = _contrast_text_on(bar_col)
        bar_h = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{bar_h:.1f}" rx="8" fill="{_e(bar_col)}"/>')
        body_parts.append(f'<text x="{pad_x + 18*s:.1f}" y="{content_start_y + bar_h*0.66:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="900" fill="{_e(on_bar_ink)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} EDITION</text>')
        body_parts.append(f'<text x="{w - pad_x - 18*s:.1f}" y="{content_start_y + bar_h*0.66:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(on_bar_ink)}" fill-opacity="0.9" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["meta"]["issueCode"])}</text>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y + bar_h + 8*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + bar_h + 8*s:.1f}" stroke="{_e(pal["inkStrong"])}" stroke-width="2.2"/>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y + bar_h + 14*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + bar_h + 14*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')

        body_top = content_start_y + bar_h + 26 * s
        body_h = max(180 * s, bot_y - body_top - 16 * s)
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + 28 * s
            right_w = usable_w - text_w - 28 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=body_top, zone_h=body_h - 12 * s,
                v_bias=0.44, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(f'<rect x="{right_x:.1f}" y="{body_top:.1f}" width="{right_w:.1f}" height="{body_h - 18*s:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
            body_parts.append(f'<rect x="{right_x:.1f}" y="{body_top:.1f}" width="{right_w:.1f}" height="{8*s:.1f}" rx="4" fill="{_e(pal["secondary"])}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="masthead", x=right_x + 16 * s, y=body_top + 22 * s, w=right_w - 32 * s, h=body_h - 54 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            text_w = usable_w * 0.96
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 62 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=body_top, zone_h=body_h * 0.48,
                v_bias=0.36, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            plate_y = body_top + body_h * 0.51
            plate_h = body_h * 0.39
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{plate_y:.1f}" width="{usable_w:.1f}" height="{plate_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.8"/>')
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{plate_y:.1f}" width="{10*s:.1f}" height="{plate_h:.1f}" rx="5" fill="{_e(bar_col)}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="masthead", x=pad_x + 26 * s, y=plate_y + 14 * s, w=usable_w - 44 * s, h=plate_h - 28 * s, pal=pal, s=s, opacity=0.96
            ))
            sig_y = bot_y - 14 * s
            body_parts.append(f'<line x1="{pad_x:.1f}" y1="{sig_y - 24*s:.1f}" x2="{w - pad_x:.1f}" y2="{sig_y - 24*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 15*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 15*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
    elif cover_style == "monograph":
        is_dark_theme = tokens.get("is_dark", False)
        slab_bg = _mix_hex(pal["accent"], "#090D16", 0.56) if is_dark_theme else _mix_hex(pal["inkStrong"], pal["accent"], 0.24)
        on_mono = _contrast_text_on(slab_bg)
        use_custom_mono_ink = bool(tokens.get("has_ink_override")) and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(slab_bg)) >= 42.0
        mono_text_ink = pal["inkStrong"] if use_custom_mono_ink else on_mono
        mono_sub_ink = _mix_hex(pal["inkStrong"], slab_bg, 0.14) if use_custom_mono_ink else _mix_hex(on_mono, slab_bg, 0.16)

        def _bump(col: str) -> str:
            if on_mono == "#FFFFFF":
                return _mix_hex(col, "#FFFFFF", 0.14 if _contrast_text_on(col) == "#0F172A" else 0.44)
            return _mix_hex(col, "#0F172A", 0.25)

        mono_gold = _bump(pal.get("gold", pal["accent"]))
        mono_pal = {
            **pal,
            "canvasBg": slab_bg,
            "canvasBgAlt": _mix_hex(slab_bg, on_mono, 0.08),
            "surfaceBg": _mix_hex(slab_bg, on_mono, 0.10),
            "surfaceBorder": _mix_hex(slab_bg, on_mono, 0.26),
            "ink": mono_text_ink,
            "inkStrong": mono_text_ink,
            "body": mono_sub_ink,
            "muted": _mix_hex(on_mono, slab_bg, 0.34),
            "accent": _bump(pal["accent"]),
            "secondary": _bump(pal["secondary"]),
            "gold": mono_gold,
            "hairline": _mix_hex(slab_bg, on_mono, 0.22),
        }
        card_h = avail_h - 8 * s
        in_pad = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{card_h:.1f}" rx="24" fill="{_e(slab_bg)}"/>')
        body_parts.append(f'<rect x="{pad_x + 16*s:.1f}" y="{content_start_y + 16*s:.1f}" width="{usable_w - 32*s:.1f}" height="{card_h - 32*s:.1f}" rx="16" fill="none" stroke="{_e(mono_gold)}" stroke-opacity="0.45" stroke-width="1.5"/>')
        pill_bg_m = _mix_hex(slab_bg, on_mono, 0.14)
        pill_bd_m = _mix_hex(slab_bg, on_mono, 0.34)
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + in_pad + 14 * s
            right_w = usable_w - text_w - in_pad * 2 - 14 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 26 * s, zone_h=card_h - 52 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": mono_text_ink, "pillBg": pill_bg_m, "pillBorder": pill_bd_m, "title": mono_text_ink, "sub": mono_pal["body"], "rule": mono_gold},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="monograph", x=right_x, y=content_start_y + 38 * s, w=right_w, h=card_h - 76 * s, pal=mono_pal, s=s, opacity=0.98
            ))
        else:
            text_w = usable_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 60 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 34 * s, zone_h=card_h * 0.48,
                v_bias=0.40, align="middle", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=True, is_track=False, s=s,
                inks={"kicker": mono_gold, "pillBg": pill_bg_m, "pillBorder": pill_bd_m, "title": mono_text_ink, "sub": mono_pal["body"], "rule": mono_gold},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="monograph", x=pad_x + in_pad, y=content_start_y + card_h * 0.52, w=text_w, h=card_h * 0.34, pal=mono_pal, s=s, opacity=0.98
            ))
            foot_y = content_start_y + card_h - 34 * s
            body_parts.append(f'<text x="{w*0.5:.1f}" y="{foot_y:.1f}" font-size="{max(12, 15*s):.1f}" font-weight="800" fill="{_e(mono_gold)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} MONOGRAPH · {_e(badge_tag)}</text>')
    elif cover_style == "blueprint":
        arm = 24 * s
        bx0, by0, bx1, by1 = pad_x, content_start_y, w - pad_x, bot_y - 10 * s
        bh_full = max(200 * s, by1 - by0)
        bk_attr = f'fill="none" stroke="{_e(pal["accent"])}" stroke-width="{3*s:.1f}" stroke-linecap="square"'
        body_parts.append(f'<polyline points="{bx0 + arm:.1f},{by0:.1f} {bx0:.1f},{by0:.1f} {bx0:.1f},{by0 + arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx1 - arm:.1f},{by0:.1f} {bx1:.1f},{by0:.1f} {bx1:.1f},{by0 + arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx0 + arm:.1f},{by1:.1f} {bx0:.1f},{by1:.1f} {bx0:.1f},{by1 - arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx1 - arm:.1f},{by1:.1f} {bx1:.1f},{by1:.1f} {bx1:.1f},{by1 - arm:.1f}" {bk_attr}/>')

        spine_w = 44 * s
        spine_mid_x = bx0 + 20 * s
        spine_mid_y = by0 + bh_full * 0.5
        body_parts.append(f'<line x1="{bx0 + spine_w:.1f}" y1="{by0 + 14*s:.1f}" x2="{bx0 + spine_w:.1f}" y2="{by1 - 14*s:.1f}" stroke="{_e(pal["accent"])}" stroke-width="2.2"/>')
        body_parts.append(f'<text x="{spine_mid_x:.1f}" y="{spine_mid_y:.1f}" transform="rotate(-90 {spine_mid_x:.1f} {spine_mid_y:.1f})" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["muted"])}" text-anchor="middle" letter-spacing="2" font-family="Segoe UI, sans-serif">PLATE · {_e(payload["meta"]["issueCode"])} · {_e(badge_tag)}</text>')

        main_x = bx0 + spine_w + 24 * s
        main_w = max(180 * s, usable_w - spine_w - 36 * s)
        if is_land:
            text_w = main_w * 0.50
            plate_x = main_x + text_w + 24 * s
            plate_w = main_w - text_w - 24 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 54 * s, 34 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=text_w, zone_top=by0 + 16 * s, zone_h=bh_full - 32 * s,
                v_bias=0.46, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["secondary"]},
            ))
            body_parts.append(f'<rect x="{plate_x:.1f}" y="{by0 + 18*s:.1f}" width="{plate_w:.1f}" height="{bh_full - 36*s:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="1.8" stroke-dasharray="7 4"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="blueprint", x=plate_x + 14 * s, y=by0 + 30 * s, w=plate_w - 28 * s, h=bh_full - 86 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<text x="{plate_x + 18*s:.1f}" y="{by1 - 30*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
        else:
            t_lines, t_sz = _fit_cover_headline(title_text, main_w, 60 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(main_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=main_w, zone_top=by0 + 16 * s, zone_h=bh_full * 0.48,
                v_bias=0.42, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["secondary"]},
            ))
            spec_y = by0 + bh_full * 0.52
            spec_h = bh_full * 0.40
            body_parts.append(f'<rect x="{main_x:.1f}" y="{spec_y:.1f}" width="{main_w:.1f}" height="{spec_h:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="1.8" stroke-dasharray="8 5"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="blueprint", x=main_x + 18 * s, y=spec_y + 14 * s, w=main_w - 36 * s, h=spec_h - 52 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<line x1="{main_x + 18*s:.1f}" y1="{spec_y + spec_h - 36*s:.1f}" x2="{main_x + main_w - 18*s:.1f}" y2="{spec_y + spec_h - 36*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{main_x + 18*s:.1f}" y="{spec_y + spec_h - 14*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">SPECIMEN · {_e(badge_tag)}</text>')
            body_parts.append(f'<text x="{main_x + main_w - 18*s:.1f}" y="{spec_y + spec_h - 14*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())}</text>')
    elif cover_style == "diagonal":
        sash_fill = _mix_hex(pal["accent"], pal["secondary"], 0.25)
        gold_bar = pal.get("gold", pal["secondary"])
        if is_land:
            x_top, x_bot = w * 0.56, w * 0.44
            body_parts.insert(0, f'<polygon points="{x_top:.1f},0 {w},0 {w},{bot_y:.1f} {x_bot:.1f},{bot_y:.1f}" fill="{_e(sash_fill)}" fill-opacity="0.93"/>')
            body_parts.insert(1, f'<line x1="{x_top - 10*s:.1f}" y1="0" x2="{x_bot - 10*s:.1f}" y2="{bot_y:.1f}" stroke="{_e(gold_bar)}" stroke-width="{5*s:.1f}"/>')
            text_w = usable_w * 0.46
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=content_start_y, zone_h=avail_h - 20 * s,
                v_bias=0.46, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": gold_bar},
            ))
            card_x, card_w, card_y, card_h = w * 0.58, w - pad_x - w * 0.58, content_start_y + 26 * s, avail_h - 52 * s
            body_parts.append(f'<rect x="{card_x:.1f}" y="{card_y:.1f}" width="{card_w:.1f}" height="{card_h:.1f}" rx="24" fill="{_e(pal["surfaceBg"])}" stroke="{_e(gold_bar)}" stroke-width="2.2" fill-opacity="0.96"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=card_x + 20 * s, y=card_y + 20 * s, w=card_w - 40 * s, h=card_h - 40 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            y_left, y_right = content_start_y + avail_h * 0.54, content_start_y + avail_h * 0.42
            body_parts.append(f'<polygon points="0,{y_left:.1f} {w},{y_right:.1f} {w},{bot_y:.1f} 0,{bot_y:.1f}" fill="{_e(sash_fill)}" fill-opacity="0.93"/>')
            body_parts.append(f'<line x1="0" y1="{y_left - 10*s:.1f}" x2="{w}" y2="{y_right - 10*s:.1f}" stroke="{_e(gold_bar)}" stroke-width="{5*s:.1f}"/>')
            text_w = usable_w * 0.94
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 62 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=content_start_y + 4 * s, zone_h=avail_h * 0.46,
                v_bias=0.36, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": gold_bar},
            ))
            card_y, card_h = content_start_y + avail_h * 0.53, avail_h * 0.41
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{card_y:.1f}" width="{usable_w:.1f}" height="{card_h:.1f}" rx="24" fill="{_e(pal["surfaceBg"])}" stroke="{_e(gold_bar)}" stroke-width="2.2" fill-opacity="0.97"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=pad_x + 24 * s, y=card_y + 18 * s, w=usable_w - 48 * s, h=card_h - 48 * s, pal=pal, s=s, opacity=0.95
            ))
            body_parts.append(f'<text x="{pad_x + 24*s:.1f}" y="{card_y + card_h - 16*s:.1f}" font-size="{max(12, 14.5*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
            body_parts.append(f'<text x="{w - pad_x - 24*s:.1f}" y="{card_y + card_h - 16*s:.1f}" font-size="{max(12, 14.5*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])}</text>')
    elif cover_style == "sidebar":
        is_dark_theme = tokens.get("is_dark", False)
        rail_bg = _mix_hex(pal["accent"], "#090D16", 0.42) if is_dark_theme else _mix_hex(pal["inkStrong"], pal["accent"], 0.22)
        on_rail = _contrast_text_on(rail_bg)
        rail_gold = pal.get("gold", pal["secondary"])
        rail_w = max(96 * s, usable_w * (0.17 if is_land else 0.21))
        rail_h = avail_h - 8 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{rail_w:.1f}" height="{rail_h:.1f}" rx="18" fill="{_e(rail_bg)}"/>')
        body_parts.append(f'<rect x="{pad_x + rail_w - 6*s:.1f}" y="{content_start_y + 18*s:.1f}" width="{6*s:.1f}" height="{rail_h - 36*s:.1f}" rx="3" fill="{_e(rail_gold)}"/>')
        rail_cx = pad_x + (rail_w - 6 * s) / 2
        rail_cy = content_start_y + rail_h * 0.5
        body_parts.append(f'<text x="{rail_cx:.1f}" y="{content_start_y + 38*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="900" fill="{_e(rail_gold)}" text-anchor="middle" letter-spacing="1.4" font-family="Segoe UI, sans-serif">{_e(payload["meta"]["issueCode"])}</text>')
        body_parts.append(f'<text x="{rail_cx:.1f}" y="{rail_cy:.1f}" transform="rotate(-90 {rail_cx:.1f} {rail_cy:.1f})" font-size="{max(14, 18*s):.1f}" font-weight="900" fill="{_e(on_rail)}" text-anchor="middle" letter-spacing="2.2" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} · {_e(badge_tag)}</text>')
        body_parts.append(f'<text x="{rail_cx:.1f}" y="{content_start_y + rail_h - 22*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="800" fill="{_e(on_rail)}" fill-opacity="0.78" text-anchor="middle" font-family="Segoe UI, sans-serif">{total_slides} SLIDES</text>')
        main_x = pad_x + rail_w + 24 * s
        main_w = usable_w - rail_w - 24 * s
        if is_land:
            col_w = main_w * 0.54
            art_x, art_w = main_x + col_w + 20 * s, main_w - col_w - 20 * s
            t_lines, t_sz = _fit_cover_headline(title_text, col_w, 54 * s, 34 * s, 4)
            s_lines = _wrap(sub_text, max(16, int(col_w / (sub_size * 0.54))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=col_w, zone_top=content_start_y, zone_h=rail_h,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": rail_gold},
            ))
            body_parts.append(f'<rect x="{art_x:.1f}" y="{content_start_y:.1f}" width="{art_w:.1f}" height="{rail_h:.1f}" rx="20" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.8"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=art_x + 14 * s, y=content_start_y + 18 * s, w=art_w - 28 * s, h=rail_h - 36 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            t_lines, t_sz = _fit_cover_headline(title_text, main_w, 58 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(main_w / (sub_size * 0.54))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=main_w, zone_top=content_start_y, zone_h=rail_h * 0.53,
                v_bias=0.4, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": rail_gold},
            ))
            box_y, box_h = content_start_y + rail_h * 0.57, rail_h * 0.43
            body_parts.append(f'<rect x="{main_x:.1f}" y="{box_y:.1f}" width="{main_w:.1f}" height="{box_h:.1f}" rx="20" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.8"/>')
            body_parts.append(f'<rect x="{main_x:.1f}" y="{box_y:.1f}" width="{main_w:.1f}" height="{6*s:.1f}" rx="3" fill="{_e(pal["accent"])}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=main_x + 16 * s, y=box_y + 20 * s, w=main_w - 32 * s, h=box_h - 36 * s, pal=pal, s=s, opacity=0.95
            ))
    elif cover_style == "journal":
        j_serif = "Georgia, 'Times New Roman', serif"
        gold_col = pal.get("gold", pal["secondary"])
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y:.1f}" stroke="{_e(pal["inkStrong"])}" stroke-width="3"/>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y + 6*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + 6*s:.1f}" stroke="{_e(pal["accent"])}" stroke-width="1.2"/>')
        meta_y = content_start_y + 30 * s
        body_parts.append(f'<text x="{pad_x:.1f}" y="{meta_y:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
        body_parts.append(f'<text x="{w*0.5:.1f}" y="{meta_y:.1f}" font-size="{max(12, 14.5*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} REPORT</text>')
        body_parts.append(f'<text x="{w - pad_x:.1f}" y="{meta_y:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["meta"]["issueCode"])}</text>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{meta_y + 12*s:.1f}" x2="{w - pad_x:.1f}" y2="{meta_y + 12*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')

        head_y = meta_y + 26 * s
        head_max_h = avail_h * (0.34 if is_land else 0.38)
        t_lines, t_sz = _fit_cover_headline(title_text, usable_w, (54 if is_land else 62) * s, 34 * s, 3)
        lh = t_sz * 1.12
        body_parts.append(_tspans(t_lines, pad_x, head_y + t_sz * 0.9, lh, t_sz, pal["inkStrong"], weight=900, extra_attrs=f'font-family="{j_serif}"'))
        div_y = min(head_y + head_max_h, head_y + len(t_lines) * lh + 18 * s)
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{div_y:.1f}" width="{96*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(pal["accent"])}"/>')
        body_parts.append(f'<rect x="{pad_x + 104*s:.1f}" y="{div_y:.1f}" width="{48*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(gold_col)}"/>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{div_y + 14*s:.1f}" x2="{w - pad_x:.1f}" y2="{div_y + 14*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.4"/>')

        cols_y = div_y + 28 * s
        cols_h = max(160 * s, bot_y - cols_y - 18 * s)
        left_w = usable_w * 0.44
        right_x, right_w = pad_x + left_w + 24 * s, usable_w - left_w - 24 * s
        body_parts.append(f'<line x1="{pad_x + left_w + 12*s:.1f}" y1="{cols_y:.1f}" x2="{pad_x + left_w + 12*s:.1f}" y2="{cols_y + cols_h:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
        body_parts.append(f'<text x="{pad_x:.1f}" y="{cols_y + 18*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["secondary"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(kicker_text.upper())}</text>')
        abs_lines = _wrap(sub_text, max(16, int(left_w / (sub_size * 0.54))), max_lines=6)
        body_parts.append(_tspans(abs_lines, pad_x, cols_y + 52 * s, sub_size * 1.32, sub_size, pal["body"], weight=500))
        metrics = cov.get("metrics") or []
        if metrics and cols_h > 220 * s:
            m0 = metrics[0]
            m_y = cols_y + cols_h - 72 * s
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{m_y:.1f}" width="{left_w:.1f}" height="{68*s:.1f}" rx="12" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.5"/>')
            body_parts.append(f'<text x="{pad_x + 16*s:.1f}" y="{m_y + 32*s:.1f}" font-size="{max(20, 26*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(m0.get("value",""))}</text>')
            body_parts.append(f'<text x="{pad_x + 16*s:.1f}" y="{m_y + 54*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="600" fill="{_e(pal["muted"])}" font-family="Segoe UI, sans-serif">{_e(str(m0.get("label",""))[:32])}</text>')

        body_parts.append(f'<rect x="{right_x:.1f}" y="{cols_y:.1f}" width="{right_w:.1f}" height="{cols_h:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.6"/>')
        body_parts.append(f'<rect x="{right_x:.1f}" y="{cols_y:.1f}" width="{right_w:.1f}" height="{30*s:.1f}" rx="6" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
        body_parts.append(f'<text x="{right_x + 14*s:.1f}" y="{cols_y + 20*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="800" fill="{_e(pal["secondary"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">FIGURE 01 · {_e(badge_tag)}</text>')
        body_parts.append(render_cover_abstract_art(
            slug=slug, composition=comp, variant="masthead", x=right_x + 14 * s, y=cols_y + 42 * s, w=right_w - 28 * s, h=cols_h - 56 * s, pal=pal, s=s, opacity=0.96
        ))
    elif cover_style == "badge":
        gold_col = pal.get("gold", pal["secondary"])
        if is_land:
            text_w = usable_w * 0.48
            right_x, right_w = pad_x + text_w + 26 * s, usable_w - text_w - 26 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=content_start_y, zone_h=avail_h - 18 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": _mix_hex(pal["accent"], pal["canvasBg"], 0.86), "pillBorder": pal["accent"], "title": pal["inkStrong"], "sub": pal["body"], "rule": gold_col},
            ))
            body_parts.append(f'<rect x="{right_x + 8*s:.1f}" y="{content_start_y + 18*s:.1f}" width="{right_w:.1f}" height="{avail_h - 28*s:.1f}" rx="28" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
            body_parts.append(f'<rect x="{right_x:.1f}" y="{content_start_y + 10*s:.1f}" width="{right_w:.1f}" height="{avail_h - 28*s:.1f}" rx="28" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
            for di, dot_c in enumerate((pal["accent"], gold_col, pal["secondary"])):
                body_parts.append(f'<circle cx="{right_x + 24*s + di*16*s:.1f}" cy="{content_start_y + 32*s:.1f}" r="{5*s:.1f}" fill="{_e(dot_c)}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x + 20 * s, y=content_start_y + 48 * s, w=right_w - 40 * s, h=avail_h - 80 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            text_w = usable_w * 0.92
            block_x = pad_x + (usable_w - text_w) / 2
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 64 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=block_x, width=text_w, zone_top=content_start_y + 4 * s, zone_h=avail_h * 0.48,
                v_bias=0.44, align="middle", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=True, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": _mix_hex(pal["accent"], pal["canvasBg"], 0.86), "pillBorder": pal["accent"], "title": pal["inkStrong"], "sub": pal["body"], "rule": gold_col},
            ))
            box_w = usable_w * 0.86
            box_x = pad_x + (usable_w - box_w) / 2
            box_y, box_h = content_start_y + avail_h * 0.52, avail_h * 0.40
            body_parts.append(f'<rect x="{box_x + 10*s:.1f}" y="{box_y + 10*s:.1f}" width="{box_w:.1f}" height="{box_h:.1f}" rx="28" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
            body_parts.append(f'<rect x="{box_x:.1f}" y="{box_y:.1f}" width="{box_w:.1f}" height="{box_h:.1f}" rx="28" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
            for di, dot_c in enumerate((pal["accent"], gold_col, pal["secondary"])):
                body_parts.append(f'<circle cx="{box_x + 26*s + di*16*s:.1f}" cy="{box_y + 24*s:.1f}" r="{5*s:.1f}" fill="{_e(dot_c)}"/>')
            body_parts.append(f'<text x="{box_x + box_w - 24*s:.1f}" y="{box_y + 28*s:.1f}" font-size="{max(11, 13*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=box_x + 22 * s, y=box_y + 42 * s, w=box_w - 44 * s, h=box_h - 58 * s, pal=pal, s=s, opacity=0.96
            ))
    else:
        if is_land:
            text_w = usable_w * 0.54
            right_x = pad_x + usable_w * 0.58
            right_w = usable_w * 0.42
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 60 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=content_start_y, zone_h=avail_h - 28 * s,
                v_bias=0.46, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 12 * s, w=right_w, h=avail_h - 36 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            text_w = usable_w * (0.90 if is_centered else 0.92)
            block_x = pad_x + (usable_w - text_w) / 2
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 66 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=block_x if is_centered else pad_x, width=text_w, zone_top=content_start_y + 8 * s, zone_h=avail_h * 0.52,
                v_bias=0.42, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal.get("gold", pal["accent"])},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=pad_x + usable_w * 0.06, y=content_start_y + avail_h * 0.56, w=usable_w * 0.88, h=avail_h * 0.34, pal=pal, s=s, opacity=0.92
            ))
            sig_y = bot_y - 18 * s
            body_parts.append(f'<line x1="{pad_x:.1f}" y1="{sig_y - 28*s:.1f}" x2="{w - pad_x:.1f}" y2="{sig_y - 28*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{sig_y - 30*s:.1f}" width="{48*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(pal["secondary"])}"/>')
            body_parts.append(f'<rect x="{pad_x + 54*s:.1f}" y="{sig_y - 30*s:.1f}" width="{28*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(pal.get("gold", pal["accent"]))}"/>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(14, 17*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} Presentation</text>')

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(body_parts)}{chrome}'
        f'</svg>'
    )


