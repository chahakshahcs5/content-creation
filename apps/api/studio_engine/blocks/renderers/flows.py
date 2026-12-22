"""Domain block SVG renderer module (Python parity with apps/next/src/lib/studio/blocks/renderer/)."""

from __future__ import annotations

import math
from typing import Any, Dict, List, Tuple

from ...svg_renderer.primitives import (
    _e,
    _font_family,
    _mix_hex,
    _motif_diagram,
    _tspans,
    _wrap,
)
from ..helpers import (
    _arc_path,
    _as_bars,
    _as_col,
    _as_items,
    _as_strings,
    _num,
    _render_block_heading,
    _render_image_or_placeholder,
    _str,
)
from ..palette import _auto_ink


def render_flow_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
    btype = ctx["btype"]
    v = ctx["v"]
    d = ctx["d"]
    bpal = ctx["bpal"]
    tokens = ctx["tokens"]
    s = ctx["s"]
    ix, iy, iw, ih = ctx["ix"], ctx["iy"], ctx["iw"], ctx["ih"]
    clip_id = ctx["clip_id"]
    t_font = ctx["t_font"]
    l_font = ctx["l_font"]
    ref_bg = ctx["ref_bg"]
    defs = ""
    parts: List[str] = []

    if btype == "process_flow":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:5]
        n = max(1, len(items))
        rem_h = max(50.0, iy + ih - next_y)
        vertical = v == "vertical-ladder" or (rem_h > iw * 0.72 and n >= 3 and v not in ("chevron-ribbon", "stepline-flow"))
        if vertical:
            rh = rem_h / n
            for i, it in enumerate(items):
                ry = next_y + i * rh
                col = bpal["series"][i % len(bpal["series"])]
                if i < n - 1:
                    parts.append(f'<line x1="{ix+22*s:.1f}" y1="{ry+rh*0.5:.1f}" x2="{ix+22*s:.1f}" y2="{ry+rh*1.15:.1f}" stroke="{_e(col)}" stroke-width="3" stroke-dasharray="5 4"/>')
                parts.append(f'<circle cx="{ix+22*s:.1f}" cy="{ry+rh*0.48:.1f}" r="{min(20*s,rh*0.32):.1f}" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+22*s:.1f}" y="{ry+rh*0.48:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<rect x="{ix+54*s:.1f}" y="{ry+6*s:.1f}" width="{max(40.0,iw-54*s):.1f}" height="{max(26.0,rh-12*s):.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.5"/>')
                parts.append(f'<text x="{ix+70*s:.1f}" y="{ry+rh*0.38:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - 90 * s) / (15 * s * 0.54))), 1), ix + 70 * s, ry + rh * 0.72, 18 * s, max(12.0, 15 * s), bpal["body"], weight=500))
        elif v == "chevron-ribbon":
            cw = iw / n
            tip = min(22.0 * s, cw * 0.14)
            bh = min(rem_h * 0.62, 128.0 * s)
            by = next_y + (rem_h - bh) * 0.36
            for i, it in enumerate(items):
                col = bpal["series"][i % len(bpal["series"])]
                x0, x1 = ix + i * cw + 2, ix + (i + 1) * cw - 2
                pts = (
                    f"{x0:.1f},{by:.1f} {x1-tip:.1f},{by:.1f} {x1:.1f},{by+bh/2:.1f} {x1-tip:.1f},{by+bh:.1f} {x0:.1f},{by+bh:.1f}"
                    if i == 0
                    else f"{x0:.1f},{by:.1f} {x1-tip:.1f},{by:.1f} {x1:.1f},{by+bh/2:.1f} {x1-tip:.1f},{by+bh:.1f} {x0:.1f},{by+bh:.1f} {x0+tip:.1f},{by+bh/2:.1f}"
                )
                parts.append(f'<polygon points="{pts}" fill="{_e(col)}"/>')
                ink = _auto_ink(col)
                tx = x0 + cw / 2 + (tip * 0.2 if i > 0 else 0.0)
                parts.append(f'<text x="{tx:.1f}" y="{by+bh*0.36:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" opacity="0.85" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{tx:.1f}" y="{by+bh*0.64:.1f}" font-size="{max(12.0,min(18*s,cw*0.13)):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(9, int((cw - 14 * s) / (12 * s * 0.56))), 3), x0 + cw / 2, by + bh + 22 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=600, anchor="middle"))
        else:
            gap = 14 * s
            cw = (iw - gap * (n - 1)) / n
            for i, it in enumerate(items):
                bx = ix + i * (cw + gap)
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<rect x="{bx:.1f}" y="{next_y:.1f}" width="{cw:.1f}" height="{rem_h:.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.55" stroke="{_e(col)}" stroke-opacity="0.45" stroke-width="1.4"/>')
                parts.append(f'<text x="{bx+12*s:.1f}" y="{next_y+28*s:.1f}" font-size="{max(14.0,22*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(_tspans(_wrap(it["title"], max(8, int((cw - 24 * s) / (15 * s * 0.56))), 2), bx + 12 * s, next_y + 56 * s, 20 * s, max(12.0, 16 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
                parts.append(_tspans(_wrap(it["body"], max(8, int((cw - 24 * s) / (13 * s * 0.56))), 3), bx + 12 * s, next_y + 98 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=500))

    elif btype == "timeline_track":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:5]
        n = max(1, len(items))
        rem_h = max(60.0, iy + ih - next_y)
        if v == "horizontal-rail":
            mid_y = next_y + rem_h * 0.48
            parts.append(f'<line x1="{ix+20*s:.1f}" y1="{mid_y:.1f}" x2="{ix+iw-20*s:.1f}" y2="{mid_y:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="4"/>')
            cw = iw / n
            for i, it in enumerate(items):
                cx_t = ix + (i + 0.5) * cw
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx_t:.1f}" cy="{mid_y:.1f}" r="{12*s:.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="3"/>')
                parts.append(f'<text x="{cx_t:.1f}" y="{mid_y-24*s:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{cx_t:.1f}" y="{mid_y+34*s:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(9, int(cw / (13 * s * 0.56))), 3), cx_t, mid_y + 56 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=500, anchor="middle"))
        else:
            rh = rem_h / n
            rail_x = ix + 78 * s
            if v != "date-badge-stack":
                parts.append(f'<line x1="{rail_x:.1f}" y1="{next_y+14*s:.1f}" x2="{rail_x:.1f}" y2="{iy+ih-14*s:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            for i, it in enumerate(items):
                ry = next_y + i * rh
                col = bpal["series"][i % len(bpal["series"])]
                if v == "date-badge-stack":
                    parts.append(f'<rect x="{ix:.1f}" y="{ry+6*s:.1f}" width="{74*s:.1f}" height="{max(24.0,rh-12*s):.1f}" rx="10" fill="{_e(col)}"/>')
                    parts.append(f'<text x="{ix+37*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                    tx = ix + 92 * s
                else:
                    parts.append(f'<text x="{rail_x-18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                    parts.append(f'<circle cx="{rail_x:.1f}" cy="{ry+rh/2:.1f}" r="{9*s:.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="2.5"/>')
                    tx = rail_x + 24 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry+rh*0.4:.1f}" font-size="{max(14.0,20*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((ix + iw - tx) / (15 * s * 0.54))), 2), tx, ry + rh * 0.72, 19 * s, max(12.0, 15 * s), bpal["body"], weight=500))

    elif btype == "mind_map":
        center = _str(d.get("centerLabel"), "CORE IDEA")
        items = _as_items(d.get("items"))[:4]
        cx_m, cy_m = ix + iw / 2, iy + ih / 2
        nw, nh = min(170.0 * s, iw * 0.3), min(54.0 * s, ih * 0.24)
        side_cnt = math.ceil(len(items) / 2)
        for i, it in enumerate(items):
            is_left = i < side_cnt
            row_i = i if is_left else i - side_cnt
            tot_s = side_cnt if is_left else max(1, len(items) - side_cnt)
            ny = iy + ((row_i + 0.5) / max(1, tot_s)) * ih
            nx = ix + nw * 0.48 if is_left else ix + iw - nw * 0.48
            bw = min(nw, iw * 0.34)
            col = bpal["series"][i % len(bpal["series"])]
            mx = (cx_m + nx) / 2
            parts.append(f'<path d="M {cx_m:.1f} {cy_m:.1f} C {mx:.1f} {cy_m:.1f}, {mx:.1f} {ny:.1f}, {nx:.1f} {ny:.1f}" fill="none" stroke="{_e(col)}" stroke-width="2.6"/>')
            parts.append(f'<rect x="{nx-bw/2:.1f}" y="{ny-nh/2:.1f}" width="{bw:.1f}" height="{nh:.1f}" rx="12" fill="{_e(_mix_hex(col, ref_bg, 0.84))}" stroke="{_e(col)}" stroke-width="1.8"/>')
            parts.append(f'<text x="{nx:.1f}" y="{ny:.1f}" font-size="{max(10.5,13.5*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"][:16])}</text>')
        parts.append(f'<circle cx="{cx_m:.1f}" cy="{cy_m:.1f}" r="{min(52*s,iw*0.14,ih*0.28):.1f}" fill="{_e(bpal["accent"])}"/>')
        parts.append(_tspans(_wrap(center, 10, 2), cx_m, cy_m - 2, 16 * s, max(11.0, 13.5 * s), _auto_ink(bpal["accent"]), weight=900, anchor="middle", extra_attrs=f'font-family="{l_font}"'))

    elif btype == "swot_grid":
        items = _as_items(d.get("items"))[:4]
        meta = [("S", "Strengths", "#15803D"), ("W", "Weaknesses", "#DC2626"), ("O", "Opportunities", "#2563EB"), ("T", "Threats", "#D97706")]
        gap = max(14.0, 18.0 * s)
        cw, ch = (iw - gap) / 2, (ih - gap) / 2
        is_dark_t = bool(tokens.get("is_dark", False))
        for i, (code, title_m, col) in enumerate(meta):
            it = items[i] if i < len(items) else {"code": code, "title": title_m, "body": ""}
            qx, qy = ix + (i % 2) * (cw + gap), iy + (i // 2) * (ch + gap)
            if not is_dark_t:
                parts.append(f'<rect x="{qx:.1f}" y="{qy+4*s:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="18" fill="#0F172A" fill-opacity="0.04"/>')
            parts.append(f'<rect x="{qx:.1f}" y="{qy:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="18" fill="{_e(_mix_hex(col, ref_bg, 0.78 if bpal["isDark"] else 0.92))}" stroke="{col}" stroke-opacity="0.45" stroke-width="1.8"/>')
            if v == "corner-badges":
                parts.append(f'<rect x="{qx:.1f}" y="{qy:.1f}" width="{50*s:.1f}" height="{50*s:.1f}" rx="14" fill="{col}"/>')
                parts.append(f'<text x="{qx+25*s:.1f}" y="{qy+26*s:.1f}" font-size="{max(20.0,26*s):.1f}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{code}</text>')
                parts.append(f'<text x="{qx+64*s:.1f}" y="{qy+32*s:.1f}" font-size="{max(17.0,21*s):.1f}" font-weight="900" fill="{col}" font-family="{l_font}">{_e((it["title"] or title_m).upper())}</text>')
            else:
                parts.append(f'<text x="{qx+22*s:.1f}" y="{qy+38*s:.1f}" font-size="{max(17.0,21*s):.1f}" font-weight="900" fill="{col}" font-family="{l_font}">{code} · {_e((it["title"] or title_m).upper())}</text>')
            raw_b = [p.strip() for p in it["body"].replace("\n", ";").split(";") if p.strip()]
            bz = max(16.5, min(20.5 * s, ch * 0.088))
            sy_q = qy + 82 * s
            avail_h = max(60.0, ch - 96 * s)
            if len(raw_b) > 1:
                step_h = avail_h / min(4, len(raw_b))
                for bi, bp in enumerate(raw_b[:4]):
                    by_q = sy_q + bi * step_h
                    parts.append(f'<circle cx="{qx+26*s:.1f}" cy="{by_q+bz*0.12:.1f}" r="{5*s:.1f}" fill="{col}"/>')
                    parts.append(_tspans(_wrap(bp, max(12, int((cw - 62 * s) / (bz * 0.51))), 3), qx + 42 * s, by_q + bz * 0.42, bz * 1.3, bz, bpal["fg"], weight=600))
            else:
                parts.append(_tspans(_wrap(it["body"], max(12, int((cw - 44 * s) / (bz * 0.5))), 6), qx + 22 * s, sy_q + bz * 0.4, bz * 1.34, bz, bpal["fg"], weight=600))

    elif btype == "countdown_milestone":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:3]
        n = max(1, len(items))
        gap = 12 * s
        cw = (iw - gap * (n - 1)) / n
        rem_h = max(60.0, iy + ih - next_y)
        for i, it in enumerate(items):
            bx = ix + i * (cw + gap)
            col = bpal["series"][i % len(bpal["series"])]
            is_flip = v == "flip-digits"
            parts.append(f'<rect x="{bx:.1f}" y="{next_y:.1f}" width="{cw:.1f}" height="{rem_h:.1f}" rx="14" fill="{_e(bpal["fg"] if is_flip else _mix_hex(col, ref_bg, 0.88))}" stroke="{_e(col)}" stroke-width="1.8"/>')
            fg_c = _auto_ink(bpal["fg"]) if is_flip else bpal["fg"]
            parts.append(f'<text x="{bx+cw/2:.1f}" y="{next_y+rem_h*0.36:.1f}" font-size="{max(24.0,min(46*s,cw*0.28)):.1f}" font-weight="900" fill="{_e(bpal["gold"] if is_flip else col)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
            parts.append(f'<text x="{bx+cw/2:.1f}" y="{next_y+rem_h*0.65:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(fg_c)}" text-anchor="middle" font-family="{l_font}">{_e(it["title"])}</text>')
            parts.append(_tspans(_wrap(it["body"], max(10, int((cw - 20 * s) / (13 * s * 0.56))), 2), bx + cw / 2, next_y + rem_h * 0.84, 16 * s, max(10.5, 13 * s), fg_c if is_flip else bpal["body"], weight=500, anchor="middle"))

    return parts, defs
