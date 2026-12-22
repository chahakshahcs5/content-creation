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


def render_compare_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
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

    if btype == "versus_split":
        left = _as_col(d.get("leftColumn"), "Side A")
        right = _as_col(d.get("rightColumn"), "Side B")
        stack = ih > iw * 1.15 and v not in ("scoreboard-rows", "diagonal-clash")
        gap = max(12.0, 20.0 * s)
        if v == "scoreboard-rows":
            rows_n = max(len(left["points"]), len(right["points"]), 1)
            head_h = 38 * s
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw/2-4*s:.1f}" height="{head_h:.1f}" rx="8" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{ix+iw*0.25:.1f}" y="{iy+head_h/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(left["heading"])}</text>')
            parts.append(f'<rect x="{ix+iw/2+4*s:.1f}" y="{iy:.1f}" width="{iw/2-4*s:.1f}" height="{head_h:.1f}" rx="8" fill="{_e(bpal["secondary"])}"/>')
            parts.append(f'<text x="{ix+iw*0.75:.1f}" y="{iy+head_h/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["secondary"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(right["heading"])}</text>')
            rh = (ih - head_h - 12 * s) / rows_n
            for i in range(rows_n):
                ry = iy + head_h + 10 * s + i * rh
                if i % 2 == 0:
                    parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{iw:.1f}" height="{rh:.1f}" rx="6" fill="{_e(bpal["track"])}" fill-opacity="0.45"/>')
                lp = left["points"][i] if i < len(left["points"]) else "—"
                rp = right["points"][i] if i < len(right["points"]) else "—"
                parts.append(_tspans(_wrap(lp, max(12, int((iw * 0.44) / (16 * s * 0.54))), 2), ix + 14 * s, ry + rh * 0.48, 20 * s, max(12.0, 16 * s), bpal["body"], weight=600))
                parts.append(_tspans(_wrap(rp, max(12, int((iw * 0.44) / (16 * s * 0.54))), 2), ix + iw / 2 + 16 * s, ry + rh * 0.48, 20 * s, max(12.0, 16 * s), bpal["body"], weight=600))
        else:
            boxes = (
                [(ix, iy, iw, (ih - gap) / 2, left, bpal["accent"]), (ix, iy + (ih - gap) / 2 + gap, iw, (ih - gap) / 2, right, bpal["secondary"])]
                if stack
                else [(ix, iy, (iw - gap) / 2, ih, left, bpal["accent"]), (ix + (iw - gap) / 2 + gap, iy, (iw - gap) / 2, ih, right, bpal["secondary"])]
            )
            for bx, by, bw, bh, data, col in boxes:
                bg_col = _mix_hex(col, ref_bg, 0.86) if v == "split-tint-bands" else bpal["track"]
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{16*s:.1f}" fill="{_e(bg_col)}" stroke="{_e(col)}" stroke-opacity="0.4" stroke-width="1.6"/>')
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{6*s:.1f}" rx="3" fill="{_e(col)}"/>')
                parts.append(f'<text x="{bx+22*s:.1f}" y="{by+40*s:.1f}" font-size="{max(17.0,24*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{t_font}">{_e(data["heading"])}</text>')
                py = by + 76 * s
                for pt in data["points"][:4]:
                    ll = _wrap(f"• {pt}", max(12, int((bw - 44 * s) / (18 * s * 0.53))), 2)
                    parts.append(_tspans(ll, bx + 22 * s, py, 24 * s, max(13.0, 19 * s), bpal["body"], weight=600))
                    py += len(ll) * 24 * s + 12 * s
            if v == "vs-badge-center":
                r = min(30.0 * s, min(iw, ih) * 0.11)
                parts.append(f'<circle cx="{ix+iw/2:.1f}" cy="{iy+ih/2:.1f}" r="{r:.1f}" fill="{_e(bpal["fg"])}" stroke="{_e(ref_bg)}" stroke-width="4"/>')
                parts.append(f'<text x="{ix+iw/2:.1f}" y="{iy+ih/2:.1f}" font-size="{r*0.72:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">VS</text>')

    elif btype == "myth_fact":
        myth_t, myth_b = _str(d.get("mythTitle"), "MYTH"), _str(d.get("myth"), "Common misconception")
        fact_t, fact_b = _str(d.get("factTitle"), "FACT"), _str(d.get("fact"), "Verified reality")
        gap = max(14.0, 20.0 * s)
        sbs = v == "split-verdict" or iw > ih * 1.35
        mr = (ix, iy, (iw - gap) / 2, ih) if sbs else (ix, iy, iw, (ih - gap) / 2)
        fr = (ix + (iw - gap) / 2 + gap, iy, (iw - gap) / 2, ih) if sbs else (ix, iy + (ih - gap) / 2 + gap, iw, (ih - gap) / 2)
        m_sz = max(20.0, min(28.0 * s, mr[3] * 0.145))
        m_lines = _wrap(myth_b, max(14, int((mr[2] - 56 * s) / (m_sz * 0.51))), 4)
        m_top = mr[1] + max(22 * s, (mr[3] - (60 * s + len(m_lines) * m_sz * 1.3)) * 0.45)
        m_bg = _mix_hex("#DC2626", ref_bg, 0.78 if bpal["isDark"] else 0.92)
        parts.append(f'<rect x="{mr[0]:.1f}" y="{mr[1]:.1f}" width="{mr[2]:.1f}" height="{mr[3]:.1f}" rx="{20*s:.1f}" fill="{_e(m_bg)}" stroke="#DC2626" stroke-opacity="0.45" stroke-width="2"/>')
        parts.append(f'<rect x="{mr[0]+28*s:.1f}" y="{m_top:.1f}" width="{118*s:.1f}" height="{36*s:.1f}" rx="18" fill="#DC2626"/>')
        parts.append(f'<text x="{mr[0]+87*s:.1f}" y="{m_top+18.5*s:.1f}" font-size="{max(14.0,16.5*s):.1f}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">✕ {_e(myth_t)}</text>')
        extra = 'text-decoration="line-through" opacity="0.78"' if v == "strike-vs-check" else ""
        parts.append(_tspans(m_lines, mr[0] + 28 * s, m_top + 60 * s + m_sz * 0.8, m_sz * 1.3, m_sz, bpal["fg"], weight=600, extra_attrs=extra))
        f_col = "#15803D"
        f_bg = _mix_hex(f_col, ref_bg, 0.72 if bpal["isDark"] else 0.9)
        f_lines = _wrap(fact_b, max(14, int((fr[2] - 56 * s) / (m_sz * 0.51))), 4)
        f_top = fr[1] + max(22 * s, (fr[3] - (60 * s + len(f_lines) * m_sz * 1.3)) * 0.45)
        parts.append(f'<rect x="{fr[0]:.1f}" y="{fr[1]:.1f}" width="{fr[2]:.1f}" height="{fr[3]:.1f}" rx="{20*s:.1f}" fill="{_e(f_bg)}" stroke="{f_col}" stroke-width="2.4"/>')
        parts.append(f'<rect x="{fr[0]+28*s:.1f}" y="{f_top:.1f}" width="{122*s:.1f}" height="{36*s:.1f}" rx="18" fill="{f_col}"/>')
        parts.append(f'<text x="{fr[0]+89*s:.1f}" y="{f_top+18.5*s:.1f}" font-size="{max(14.0,16.5*s):.1f}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">✓ {_e(fact_t)}</text>')
        parts.append(_tspans(f_lines, fr[0] + 28 * s, f_top + 60 * s + m_sz * 0.8, m_sz * 1.3, m_sz, bpal["fg"], weight=800))

    elif btype == "winners_losers":
        left = _as_col(d.get("leftColumn"), "GAINERS ↑")
        right = _as_col(d.get("rightColumn"), "PRESSURED ↓")
        mid_x = ix + iw / 2
        n = max(len(left["points"]), len(right["points"]), 1)
        rh = ih / n
        parts.append(f'<line x1="{mid_x:.1f}" y1="{iy:.1f}" x2="{mid_x:.1f}" y2="{iy+ih:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.25" stroke-width="2"/>')
        for i in range(n):
            ry = iy + i * rh
            if i < len(left["points"]):
                parts.append(f'<rect x="{mid_x-iw*0.46:.1f}" y="{ry+8*s:.1f}" width="{iw*0.43:.1f}" height="{max(24.0,rh-16*s):.1f}" rx="10" fill="{_e(_mix_hex("#15803D", ref_bg, 0.85))}"/>')
                parts.append(f'<text x="{mid_x-18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="#15803D" text-anchor="end" dominant-baseline="middle">↑ {_e(left["points"][i])}</text>')
            if i < len(right["points"]):
                parts.append(f'<rect x="{mid_x+iw*0.03:.1f}" y="{ry+8*s:.1f}" width="{iw*0.43:.1f}" height="{max(24.0,rh-16*s):.1f}" rx="10" fill="{_e(_mix_hex("#DC2626", ref_bg, 0.85))}"/>')
                parts.append(f'<text x="{mid_x+18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="#DC2626" dominant-baseline="middle">↓ {_e(right["points"][i])}</text>')

    elif btype == "venn_diagram":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))
        rem_h = max(70.0, iy + ih - next_y)
        cx_v, cy_v = ix + iw / 2, next_y + rem_h / 2
        r = min(iw * 0.25, rem_h * 0.36)
        fo = "0.08" if v == "outline-rings" else "0.32"
        if v == "trio-core" or len(items) >= 4:
            for i, (ox, oy) in enumerate([(0.0, -r * 0.48), (-r * 0.56, r * 0.42), (r * 0.56, r * 0.42)]):
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx_v+ox:.1f}" cy="{cy_v+oy:.1f}" r="{r:.1f}" fill="{_e(col)}" fill-opacity="{fo}" stroke="{_e(col)}" stroke-width="2.5"/>')
                lbl = items[i]["title"] if i < len(items) else f"Set {i+1}"
                parts.append(f'<text x="{cx_v+ox*1.48:.1f}" y="{cy_v+oy*1.48:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(lbl)}</text>')
            parts.append(f'<text x="{cx_v:.1f}" y="{cy_v+r*0.12:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "CORE"))}</text>')
        else:
            dx = r * 0.58
            for idx, (cx_i, col, fallback) in enumerate([(cx_v - dx, bpal["accent"], "Speed"), (cx_v + dx, bpal["secondary"], "Trust")]):
                parts.append(f'<circle cx="{cx_i:.1f}" cy="{cy_v:.1f}" r="{r:.1f}" fill="{_e(col)}" fill-opacity="{fo}" stroke="{_e(col)}" stroke-width="2.8"/>')
                lbl = items[idx]["title"] if idx < len(items) else fallback
                tx = cx_i - r * 0.36 if idx == 0 else cx_i + r * 0.36
                parts.append(f'<text x="{tx:.1f}" y="{cy_v:.1f}" font-size="{max(13.0,17*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(lbl)}</text>')
            parts.append(f'<circle cx="{cx_v:.1f}" cy="{cy_v:.1f}" r="{r*0.34:.1f}" fill="{_e(bpal["gold"])}"/>')
            parts.append(f'<text x="{cx_v:.1f}" y="{cy_v:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["gold"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "SWEET SPOT"))}</text>')

    elif btype == "spectrum_slider":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:4]
        bar_y, bar_h = next_y + max(50.0, iy + ih - next_y) * 0.56, max(14.0 * s, 20.0 * s)
        gid = f"{clip_id}-spec"
        defs += f'<linearGradient id="{gid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="{_e(bpal["secondary"])}"/><stop offset="50%" stop-color="{_e(bpal["gold"])}"/><stop offset="100%" stop-color="{_e(bpal["accent"])}"/></linearGradient>'
        parts.append(f'<rect x="{ix:.1f}" y="{bar_y-bar_h/2:.1f}" width="{iw:.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="url(#{gid})"/>')
        parts.append(f'<text x="{ix:.1f}" y="{bar_y+bar_h+18*s:.1f}" font-size="{max(10.5,13*s):.1f}" font-weight="900" fill="{_e(bpal["secondary"])}" font-family="{l_font}">{_e(_str(d.get("leftLabel"), "LOW"))}</text>')
        parts.append(f'<text x="{ix+iw:.1f}" y="{bar_y+bar_h+18*s:.1f}" font-size="{max(10.5,13*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="end" font-family="{l_font}">{_e(_str(d.get("rightLabel"), "HIGH"))}</text>')
        for i, b in enumerate(bars):
            px_s = ix + (b["pct"] / 100.0) * iw
            parts.append(f'<circle cx="{px_s:.1f}" cy="{bar_y:.1f}" r="{10*s:.1f}" fill="{_e(bpal["fg"])}" stroke="{_e(ref_bg)}" stroke-width="3"/>')
            ly_s = bar_y - 34 * s if i % 2 == 0 else bar_y + 46 * s
            parts.append(f'<text x="{px_s:.1f}" y="{ly_s:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(b["label"])}</text>')

    elif btype == "delta_arrow_strip":
        eyebrow = _str(d.get("eyebrow"), "THE TREND")
        from_lbl, from_val = _str(d.get("fromLabel"), "2014"), _str(d.get("fromValue"), "248 km")
        to_lbl, to_val = _str(d.get("toLabel"), "2025–26"), _str(d.get("toValue"), "1,095+ km")
        delta = _str(d.get("delta"))
        caption = _str(d.get("caption"))
        mid_y = iy + ih * 0.58
        eye_sz = max(14.0, 17.0 * s)
        parts.append(f'<text x="{ix:.1f}" y="{iy+eye_sz*0.9:.1f}" font-size="{eye_sz:.1f}" font-weight="800" fill="{_e(bpal["accent"])}" letter-spacing="1.4" font-family="{l_font}">{_e(eyebrow.upper())}</text>')
        vsz = max(26.0, min(40.0 * s, ih * 0.34, iw * 0.065))
        lsz = max(14.0, 17.0 * s)
        x1, xa1, xa2, xcap = ix, ix + iw * 0.22, ix + iw * 0.36, ix + iw * 0.62
        x2 = xa2 + 22 * s
        parts.append(f'<text x="{x1:.1f}" y="{mid_y-vsz*0.68:.1f}" font-size="{lsz:.1f}" font-weight="600" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(from_lbl)}</text>')
        parts.append(f'<text x="{x1:.1f}" y="{mid_y+vsz*0.28:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(from_val)}</text>')
        parts.append(f'<line x1="{xa1:.1f}" y1="{mid_y:.1f}" x2="{xa2:.1f}" y2="{mid_y:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="{3.2*s:.1f}" stroke-linecap="round"/>')
        parts.append(f'<polyline points="{xa2-11*s:.1f},{mid_y-9*s:.1f} {xa2:.1f},{mid_y:.1f} {xa2-11*s:.1f},{mid_y+9*s:.1f}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{3.2*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        if v == "pill-delta" and delta:
            mx = (xa1 + xa2) / 2
            pw = max(76.0 * s, len(delta) * 10 * s + 20 * s)
            parts.append(f'<rect x="{mx-pw/2:.1f}" y="{mid_y-34*s:.1f}" width="{pw:.1f}" height="{24*s:.1f}" rx="12" fill="{_e(_mix_hex(bpal["accent"], ref_bg, 0.86))}"/>')
            parts.append(f'<text x="{mx:.1f}" y="{mid_y-21*s:.1f}" font-size="{max(12.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(delta)}</text>')
        parts.append(f'<text x="{x2:.1f}" y="{mid_y-vsz*0.68:.1f}" font-size="{lsz:.1f}" font-weight="600" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(to_lbl)}</text>')
        parts.append(f'<text x="{x2:.1f}" y="{mid_y+vsz*0.28:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" font-family="{t_font}">{_e(to_val)}</text>')
        if caption:
            cz = max(16.0, min(20.0 * s, ih * 0.2))
            clines = _wrap(caption, max(14, int((ix + iw - xcap) / (cz * 0.5))), 2)
            parts.append(_tspans(clines, xcap, mid_y - (len(clines) - 1) * cz * 0.52, cz * 1.28, cz, bpal["body"], weight=500))

    return parts, defs
