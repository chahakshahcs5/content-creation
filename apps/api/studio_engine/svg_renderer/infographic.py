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


from .primitives import _e, _wrap, _tspans, _font_family, _title_char_factor, _render_styled_card, _hex_luma_255, _contrast_text_on, _sanitize_svg_for_raster, _render_backdrop, _render_chrome, _motif_diagram
from ..aspect import AspectSpec

def render_infographic_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    variant_key: str = "broadsheet",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render a dense, crisp single-sheet infographic for any keyword and aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(34.0, 48.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=f"{payload['keywordName'].upper()} INFOGRAPHIC", counter_text=aspect.ratio_text,
        footer_text=f"{brand_handle} · {payload['keywordName'].upper()}", hide_top=False,
    )

    info = payload["infographic"]
    usable_w = w - 2 * pad_x
    cur_y = top_y + 6 * s
    parts: List[str] = []
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)

    # Title band
    t_sz = max(30.0, 44.0 * s)
    sub_sz = max(17.0, 23.0 * s)
    cur_y += t_sz * 0.92
    t_lines = _wrap(info.get("title", payload["topic"]), max(18, int(usable_w / (t_sz * _title_char_factor(tokens)))), 2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_sz * 1.12, t_sz, pal["inkStrong"], weight=900, extra_attrs=f'font-family="{t_font}"'))
    cur_y += max(0, len(t_lines) - 1) * t_sz * 1.12 + sub_sz * 1.25 + 12 * s
    s_lines = _wrap(info.get("subtitle", ""), max(28, int(usable_w / (sub_sz * 0.5))), 2)
    parts.append(_tspans(s_lines, pad_x, cur_y, sub_sz * 1.28, sub_sz, pal["body"], weight=500))
    cur_y += max(0, len(s_lines) - 1) * sub_sz * 1.28 + 24 * s

    rem_h = max(220.0, bot_y - cur_y)
    src_h = max(56.0, 68.0 * s)
    body_h = rem_h - src_h - 12 * s
    gap = 16 * s

    hero = info.get("heroMetric") or {"value": "", "label": ""}
    pillars = list(info.get("pillars") or [])[:4]
    bars = list(info.get("bars") or [])[:4]
    is_land = aspect.orientation == "landscape"

    if variant_key == "bento":
        # 2-zone top hero + 2x2 bento pillars + bottom bar strip
        top_h = body_h * 0.30
        mid_h = body_h * 0.46
        low_h = body_h - top_h - mid_h - gap * 2

        left_w = usable_w * 0.48
        right_w = usable_w - left_w - gap
        bento_ink = (
            pal["inkStrong"]
            if tokens.get("has_ink_override") and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(pal["accent"])) >= 42
            else _contrast_text_on(pal["accent"])
        )
        parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{left_w:.1f}" height="{top_h:.1f}" rx="16" fill="{_e(pal["accent"])}"/>')
        parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + top_h*0.46:.1f}" font-size="{max(32, 50*s):.1f}" font-weight="900" fill="{_e(bento_ink)}" font-family="{t_font}">{_e(hero.get("value",""))}</text>')
        hl = _wrap(hero.get("label", ""), max(14, int((left_w - 40*s) / (21*s*0.52))), 2)
        parts.append(_tspans(hl, pad_x + 20*s, cur_y + top_h*0.72, 25*s, max(16, 21*s), bento_ink, weight=600))

        parts.append(_render_styled_card(x=pad_x + left_w + gap, y=cur_y, w=right_w, h=top_h, rx=16, stroke_color=pal["surfaceBorder"], accent_bar_color=pal["secondary"], pal=pal, tokens=tokens, s=s))
        parts.append(_motif_diagram(info.get("visualType", "flow"), pad_x + left_w + gap + 10*s, cur_y + 10*s, right_w - 20*s, top_h - 20*s, pal))

        mid_y = cur_y + top_h + gap
        cw = (usable_w - gap) / 2
        ch = (mid_h - gap) / 2
        for idx, p in enumerate(pillars):
            bx = pad_x + (idx % 2) * (cw + gap)
            by = mid_y + (idx // 2) * (ch + gap)
            parts.append(_render_styled_card(x=bx, y=by, w=cw, h=ch, rx=14, stroke_color=pal["surfaceBorder"], stroke_width=1.5, accent_bar_color=pal["accent"] if idx % 2 == 0 else pal["secondary"], pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{bx + 18*s:.1f}" y="{by + 34*s:.1f}" font-size="{max(17, 23*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{t_font}">{_e(p.get("title",""))}</text>')
            pl = _wrap(p.get("body", ""), max(16, int((cw - 36*s) / (20*s*0.52))), 2)
            parts.append(_tspans(pl, bx + 18*s, by + 64*s, 25*s, max(16, 20*s), pal["body"], weight=500))

        low_y = mid_y + mid_h + gap
        parts.append(_render_styled_card(x=pad_x, y=low_y, w=usable_w, h=low_h, rx=14, stroke_color=pal["surfaceBorder"], stroke_width=1.5, pal=pal, tokens=tokens, s=s))
        bw = usable_w / max(1, len(bars))
        for idx, b in enumerate(bars):
            bx = pad_x + idx * bw + 14 * s
            parts.append(f'<text x="{bx:.1f}" y="{low_y + low_h*0.42:.1f}" font-size="{max(19, 26*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(b.get("display",""))}</text>')
            bl = _wrap(b.get("label", ""), max(12, int((bw - 24*s) / (18*s*0.54))), 2)
            parts.append(_tspans(bl, bx, low_y + low_h*0.68, 21*s, max(14, 18*s), pal["muted"], weight=600))
    elif variant_key == "dashboard":
        # KPI tile row + motif panel + pillar rail + metric bar strip
        top_h = body_h * 0.30
        mid_h = body_h * 0.42
        low_h = body_h - top_h - mid_h - gap * 2
        hero_w = usable_w * 0.40
        tile_w = (usable_w - hero_w - gap * 2) / 2
        kpi_ink = (
            pal["inkStrong"]
            if tokens.get("has_ink_override") and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(pal["accent"])) >= 42
            else _contrast_text_on(pal["accent"])
        )

        parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{hero_w:.1f}" height="{top_h:.1f}" rx="16" fill="{_e(pal["accent"])}"/>')
        parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + top_h*0.5:.1f}" font-size="{max(30, 46*s):.1f}" font-weight="900" fill="{_e(kpi_ink)}" font-family="{t_font}">{_e(hero.get("value",""))}</text>')
        dash_hero_label = _wrap(hero.get("label", ""), max(12, int((hero_w - 40*s) / (19*s*0.52))), 2)
        parts.append(_tspans(dash_hero_label, pad_x + 20*s, cur_y + top_h*0.74, 25*s, max(15, 19*s), kpi_ink, weight=600))

        for idx in range(2):
            metric = bars[idx] if idx < len(bars) else (pillars[idx] if idx < len(pillars) else None)
            if not metric:
                continue
            tx = pad_x + hero_w + gap + idx * (tile_w + gap)
            parts.append(_render_styled_card(x=tx, y=cur_y, w=tile_w, h=top_h, rx=16, stroke_color=pal["surfaceBorder"], stroke_width=1.5, accent_bar_color=pal["secondary"] if idx == 0 else pal["gold"], pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{tx + 16*s:.1f}" y="{cur_y + top_h*0.46:.1f}" font-size="{max(22, 32*s):.1f}" font-weight="900" fill="{_e(pal["secondary"] if idx == 0 else pal["gold"])}" font-family="{t_font}">{_e(metric.get("display") or metric.get("title") or "")}</text>')
            ml = _wrap(metric.get("label") or metric.get("body") or "", max(12, int((tile_w - 32*s) / (17*s*0.52))), 2)
            parts.append(_tspans(ml, tx + 16*s, cur_y + top_h*0.7, 23*s, max(14, 17*s), pal["body"], weight=600))

        dash_mid_y = cur_y + top_h + gap
        motif_w = usable_w * 0.52
        parts.append(_render_styled_card(x=pad_x, y=dash_mid_y, w=motif_w, h=mid_h, rx=16, stroke_color=pal["surfaceBorder"], stroke_width=1.5, pal=pal, tokens=tokens, s=s))
        parts.append(_motif_diagram(info.get("visualType", "flow"), pad_x + 12*s, dash_mid_y + 12*s, motif_w - 24*s, mid_h - 24*s, pal))

        dash_rx = pad_x + motif_w + gap
        dash_right_w = usable_w - motif_w - gap
        dash_row_h = (mid_h - gap) / 2
        for idx, p in enumerate(pillars[:2]):
            ry = dash_mid_y + idx * (dash_row_h + gap)
            parts.append(_render_styled_card(x=dash_rx, y=ry, w=dash_right_w, h=dash_row_h, rx=14, stroke_color=pal["surfaceBorder"], stroke_width=1.5, accent_bar_color=pal["accent"] if idx % 2 == 0 else pal["secondary"], pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{dash_rx + 16*s:.1f}" y="{ry + 32*s:.1f}" font-size="{max(16, 22*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{t_font}">{_e(p.get("title", ""))}</text>')
            pl = _wrap(p.get("body", ""), max(14, int((dash_right_w - 32*s) / (18*s*0.52))), 2)
            parts.append(_tspans(pl, dash_rx + 16*s, ry + 60*s, 24*s, max(14, 18*s), pal["body"], weight=500))

        dash_low_y = dash_mid_y + mid_h + gap
        parts.append(_render_styled_card(x=pad_x, y=dash_low_y, w=usable_w, h=low_h, rx=14, stroke_color=pal["surfaceBorder"], stroke_width=1.5, pal=pal, tokens=tokens, s=s))
        dash_rows = bars[: 3 if low_h >= 170*s else (2 if low_h >= 100*s else 1)]
        dash_bar_row_h = low_h / max(1, len(dash_rows))
        for idx, b in enumerate(dash_rows):
            by = dash_low_y + idx * dash_bar_row_h + 12*s
            pct = max(8, min(100, int(b.get("pct", 50))))
            parts.append(f'<text x="{pad_x + 14*s:.1f}" y="{by + 16*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" font-family="{l_font}">{_e(b.get("label", ""))}</text>')
            parts.append(f'<text x="{pad_x + usable_w - 14*s:.1f}" y="{by + 16*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="end" font-family="{t_font}">{_e(b.get("display", ""))}</text>')
            parts.append(f'<rect x="{pad_x + 14*s:.1f}" y="{by + 24*s:.1f}" width="{usable_w - 28*s:.1f}" height="{max(9, 11*s):.1f}" rx="5" fill="{_e(pal["surfaceBorder"])}"/>')
            parts.append(f'<rect x="{pad_x + 14*s:.1f}" y="{by + 24*s:.1f}" width="{(usable_w - 28*s) * (pct / 100.0):.1f}" height="{max(9, 11*s):.1f}" rx="5" fill="{_e(pal["accent"] if idx % 2 == 0 else pal["secondary"])}"/>')
    elif variant_key == "matrix":
        # Indexed spec matrix: hero band, columned idea table, metric chips
        hero_h = body_h * 0.16
        parts.append(_render_styled_card(x=pad_x, y=cur_y, w=usable_w, h=hero_h, rx=14, stroke_color=pal["accent"], stroke_width=2, accent_bar_color=pal["accent"], pal=pal, tokens=tokens, s=s))
        parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + hero_h*0.56:.1f}" font-size="{max(24, 34*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{t_font}">{_e(hero.get("value", ""))}</text>')
        mx_hero = _wrap(hero.get("label", ""), max(18, int((usable_w * 0.6) / (17*s*0.52))), 1)
        parts.append(_tspans(mx_hero, pad_x + 20*s, cur_y + hero_h*0.82, 22*s, max(13, 16*s), pal["body"], weight=600))
        parts.append(f'<text x="{w - pad_x - 16*s:.1f}" y="{cur_y + hero_h*0.56:.1f}" text-anchor="end" font-size="{max(13, 17*s):.1f}" font-weight="900" fill="{_e(pal["muted"])}" font-family="{l_font}">INDEX · {len(pillars):02d} ENTRIES</text>')

        table_y = cur_y + hero_h + gap
        table_h = body_h * 0.5
        mx_cols = max(2, min(4, len(pillars) or 2))
        col_w = usable_w / mx_cols
        for idx, p in enumerate(pillars[:mx_cols]):
            cx = pad_x + idx * col_w
            if idx > 0:
                parts.append(f'<line x1="{cx:.1f}" y1="{table_y:.1f}" x2="{cx:.1f}" y2="{table_y + table_h:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            parts.append(f'<text x="{cx + 14*s:.1f}" y="{table_y + 32*s:.1f}" font-size="{max(19, 27*s):.1f}" font-weight="900" fill="{_e(pal["accent"] if idx % 2 == 0 else pal["secondary"])}" font-family="{t_font}">{_e(p.get("code") or f"0{idx+1}")}</text>')
            tl = _wrap(p.get("title", ""), max(10, int((col_w - 28*s) / (17*s*0.52))), 2)
            parts.append(_tspans(tl, cx + 14*s, table_y + 64*s, 24*s, max(15, 18*s), pal["inkStrong"], weight=800))
            bl = _wrap(p.get("body", ""), max(10, int((col_w - 28*s) / (16*s*0.52))), 3)
            parts.append(_tspans(bl, cx + 14*s, table_y + 64*s + len(tl) * 24*s + 12*s, 23*s, max(13, 16*s), pal["body"], weight=500))
        parts.append(f'<line x1="{pad_x:.1f}" y1="{table_y + table_h:.1f}" x2="{w - pad_x:.1f}" y2="{table_y + table_h:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2" stroke-opacity="0.35"/>')

        chip_y = table_y + table_h + gap
        chip_h = body_h - hero_h - table_h - gap * 2
        chip_w = (usable_w - gap) / 2
        chip_hh = (chip_h - gap) / 2
        mx_chips = bars[:4] if chip_hh >= 56*s else bars[:2]
        for idx, b in enumerate(mx_chips):
            bx = pad_x + (idx % 2) * (chip_w + gap)
            by = chip_y + (idx // 2) * (chip_hh + gap) if chip_hh >= 56*s else chip_y
            ch_h = chip_hh if chip_hh >= 56*s else chip_h
            parts.append(_render_styled_card(x=bx, y=by, w=chip_w, h=ch_h, rx=12, stroke_color=pal["surfaceBorder"], stroke_width=1.5, pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{bx + 14*s:.1f}" y="{by + ch_h*0.5:.1f}" font-size="{max(19, 27*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(b.get("display", ""))}</text>')
            bl = _wrap(b.get("label", ""), max(10, int((chip_w - 28*s) / (15*s*0.52))), 1)
            parts.append(_tspans(bl, bx + 14*s, by + ch_h*0.78, 21*s, max(12, 15*s), pal["muted"], weight=600))
    else:
        # Broadsheet or Split responsive layout
        if is_land or variant_key == "split":
            left_w = usable_w * (0.44 if is_land else 0.46)
            right_w = usable_w - left_w - gap
            parts.append(_render_styled_card(x=pad_x, y=cur_y, w=left_w, h=body_h, rx=18, stroke_color=pal["accent"], accent_bar_color=pal["accent"], pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + 56*s:.1f}" font-size="{max(34, 54*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{t_font}">{_e(hero.get("value",""))}</text>')
            hl = _wrap(hero.get("label", ""), max(15, int((left_w - 40*s) / (22*s*0.52))), 3)
            parts.append(_tspans(hl, pad_x + 20*s, cur_y + 90*s, 27*s, max(17, 22*s), pal["body"], weight=600))
            parts.append(_motif_diagram(info.get("visualType", "flow"), pad_x + 14*s, cur_y + body_h*0.44, left_w - 28*s, body_h*0.50, pal))

            rx = pad_x + left_w + gap
            row_h = body_h / max(1, len(pillars))
            for idx, p in enumerate(pillars):
                ry = cur_y + idx * row_h
                parts.append(_render_styled_card(x=rx, y=ry, w=right_w, h=row_h - 10*s, rx=14, stroke_color=pal["surfaceBorder"], stroke_width=1.5, accent_bar_color=pal["accent"] if idx % 2 == 0 else pal["secondary"], pal=pal, tokens=tokens, s=s))
                parts.append(f'<text x="{rx + 20*s:.1f}" y="{ry + 34*s:.1f}" font-size="{max(18, 24*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(p.get("code",""))} · {_e(p.get("title",""))}</text>')
                pl = _wrap(p.get("body", ""), max(18, int((right_w - 40*s) / (20*s*0.52))), 2)
                parts.append(_tspans(pl, rx + 20*s, ry + 64*s, 25*s, max(16, 20*s), pal["body"], weight=500))
        else:
            # Classic vertical broadsheet
            hero_h = body_h * 0.25
            parts.append(_render_styled_card(x=pad_x, y=cur_y, w=usable_w, h=hero_h, rx=18, stroke_color=pal["accent"], accent_bar_color=pal["accent"], pal=pal, tokens=tokens, s=s))
            parts.append(f'<text x="{pad_x + 24*s:.1f}" y="{cur_y + hero_h*0.46:.1f}" font-size="{max(38, 60*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{t_font}">{_e(hero.get("value",""))}</text>')
            hl = _wrap(hero.get("label", ""), 34, 2)
            parts.append(_tspans(hl, pad_x + 24*s, cur_y + hero_h*0.74, 27*s, max(17, 23*s), pal["body"], weight=600))

            mid_y = cur_y + hero_h + gap
            mid_h = body_h * 0.44
            row_h = mid_h / max(1, len(pillars))
            for idx, p in enumerate(pillars):
                ry = mid_y + idx * row_h
                if idx > 0:
                    parts.append(f'<line x1="{pad_x:.1f}" y1="{ry:.1f}" x2="{w - pad_x:.1f}" y2="{ry:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
                parts.append(f'<text x="{pad_x:.1f}" y="{ry + 36*s:.1f}" font-size="{max(22, 30*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="{l_font}">{_e(p.get("code", f"0{idx+1}"))}</text>')
                parts.append(f'<text x="{pad_x + 64*s:.1f}" y="{ry + 32*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="{t_font}">{_e(p.get("title",""))}</text>')
                pl = _wrap(p.get("body", ""), max(26, int((usable_w - 72*s) / (21*s*0.52))), 2)
                parts.append(_tspans(pl, pad_x + 64*s, ry + 60*s, 26*s, max(17, 21*s), pal["body"], weight=500))

            bar_y = mid_y + mid_h + gap
            bar_h_zone = body_h - hero_h - mid_h - gap * 2
            bh_row = bar_h_zone / max(1, len(bars))
            for idx, b in enumerate(bars):
                by = bar_y + idx * bh_row
                pct = max(8, min(100, int(b.get("pct", 50))))
                parts.append(f'<text x="{pad_x:.1f}" y="{by + 18*s:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" font-family="{l_font}">{_e(b.get("label",""))}</text>')
                parts.append(f'<text x="{w - pad_x:.1f}" y="{by + 18*s:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="end" font-family="{t_font}">{_e(b.get("display",""))}</text>')
                parts.append(f'<rect x="{pad_x:.1f}" y="{by + 28*s:.1f}" width="{usable_w:.1f}" height="{max(12, 16*s):.1f}" rx="7" fill="{_e(pal["surfaceBorder"])}"/>')
                parts.append(f'<rect x="{pad_x:.1f}" y="{by + 28*s:.1f}" width="{usable_w*(pct/100.0):.1f}" height="{max(12, 16*s):.1f}" rx="7" fill="{_e(pal["accent"] if idx%2==0 else pal["secondary"])}"/>')

    # Sources bar
    src_y = bot_y - src_h + 12 * s
    parts.append(f'<line x1="{pad_x:.1f}" y1="{src_y - 10*s:.1f}" x2="{w - pad_x:.1f}" y2="{src_y - 10*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
    src_text = "Sources: " + " · ".join(info.get("sources") or [])
    src_lines = _wrap(src_text, max(36, int(usable_w / (18*s*0.5))), 2)
    parts.append(_tspans(src_lines, pad_x, src_y + 14*s, 22*s, max(14, 18*s), pal["muted"], weight=600))

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )
