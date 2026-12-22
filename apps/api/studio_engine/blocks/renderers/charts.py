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


def render_chart_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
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

    if btype == "hero_stat":
        val = _str(d.get("value"), "0")
        lbl = _str(d.get("label"))
        eye = _str(d.get("eyebrow"))
        delta = _str(d.get("delta"))
        cx = ix + iw / 2
        vsz = max(30.0, min(82.0 * s, ih * 0.36, iw * 0.24))
        if v == "ribbon-banner":
            lw = iw * 0.48
            parts.append(f'<text x="{ix:.1f}" y="{iy+ih*0.52:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<line x1="{ix+lw:.1f}" y1="{iy+ih*0.16:.1f}" x2="{ix+lw:.1f}" y2="{iy+ih*0.84:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.22" stroke-width="2"/>')
            rx_x = ix + lw + 18 * s
            rw = max(40.0, iw - lw - 18 * s)
            if eye:
                parts.append(f'<text x="{rx_x:.1f}" y="{iy+ih*0.32:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" letter-spacing="1.4" font-family="{l_font}">{_e(eye.upper())}</text>')
            parts.append(_tspans(_wrap(lbl, max(12, int(rw / (17 * s * 0.53))), 3), rx_x, iy + ih * 0.55, 22 * s, max(13.0, 18 * s), bpal["body"], weight=600))
        else:
            if v == "badge-pill" and (delta or eye):
                tag = (delta or eye).upper()
                pw = min(iw * 0.8, len(tag) * 8.5 * s + 28 * s)
                parts.append(f'<rect x="{cx-pw/2:.1f}" y="{iy+6*s:.1f}" width="{pw:.1f}" height="{26*s:.1f}" rx="13" fill="{_e(bpal["gold"])}"/>')
                parts.append(f'<text x="{cx:.1f}" y="{iy+20*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["gold"]))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(tag)}</text>')
            elif eye:
                parts.append(f'<text x="{cx:.1f}" y="{iy+18*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" text-anchor="middle" letter-spacing="1.6" font-family="{l_font}">{_e(eye.upper())}</text>')
            if v == "oversized-watermark":
                parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.46:.1f}" font-size="{vsz*1.48:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" fill-opacity="0.1" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.48:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<rect x="{cx-34*s:.1f}" y="{iy+ih*0.66:.1f}" width="{68*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(bpal["gold"])}"/>')
            parts.append(_tspans(_wrap(lbl, max(14, int(iw / (16 * s * 0.54))), 2), cx, iy + ih * 0.8, 21 * s, max(12.0, 17.0 * s), bpal["body"], weight=600, anchor="middle"))

    elif btype == "stacked_stats_card":
        eye = _str(d.get("eyebrow"))
        hval = _str(d.get("heroValue"), "0")
        hlbl = _str(d.get("heroLabel"))
        items = _as_items(d.get("items"))[:2]
        n_title = _str(d.get("noteTitle"))
        n_body = _str(d.get("noteBody"))
        is_inset = v == "inset-highlight"
        div_col = "#2A4064" if bpal["isDark"] else tokens["palette"]["hairline"]
        acc_ink = "#FF8B4B" if bpal["isDark"] else bpal["accent"]
        cy_s = iy
        if eye:
            ez = max(15.0, 18.0 * s)
            cy_s += ez * 0.9
            parts.append(f'<text x="{ix:.1f}" y="{cy_s:.1f}" font-size="{ez:.1f}" font-weight="800" fill="{_e(acc_ink)}" letter-spacing="1.2" font-family="{l_font}">{_e(eye.upper())}</text>')
            cy_s += 22.0 * s
        hsz = max(40.0, min(84.0 * s, ih * 0.165, (iw * 1.48) / max(3.6, len(hval))))
        cy_s += hsz * 0.85
        parts.append(f'<text x="{ix:.1f}" y="{cy_s:.1f}" font-size="{hsz:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(hval)}</text>')
        if hlbl:
            cy_s += 34.0 * s
            parts.append(f'<text x="{ix:.1f}" y="{cy_s:.1f}" font-size="{max(17.0,22*s):.1f}" font-weight="700" fill="{_e(bpal["body"])}" font-family="{l_font}">{_e(hlbl)}</text>')
        cy_s += 22.0 * s
        for it in items:
            parts.append(f'<line x1="{ix:.1f}" y1="{cy_s:.1f}" x2="{ix+iw:.1f}" y2="{cy_s:.1f}" stroke="{_e(div_col)}" stroke-width="1.3"/>')
            cy_s += 18.0 * s
            tt = it["title"].strip()
            use_lg = bool(tt) and (tt[0] in "+-~₹$0123456789") and len(tt) <= 12
            tfz = max(24.0, min(46.0 * s, iw * 0.145, ih * 0.088)) if use_lg else max(20.0, min(28.0 * s, iw * 0.072))
            cy_s += tfz * 0.9
            parts.append(f'<text x="{ix:.1f}" y="{cy_s:.1f}" font-size="{tfz:.1f}" font-weight="900" fill="{_e(acc_ink)}" font-family="{t_font}">{_e(it["title"])}</text>')
            if it["body"]:
                bz = max(16.0, 20.0 * s)
                blines = _wrap(it["body"], max(14, int(iw / (bz * 0.5))), 2)
                cy_s += bz * 1.45
                parts.append(_tspans(blines, ix, cy_s, bz * 1.28, bz, bpal["body"], weight=500))
                cy_s += (len(blines) - 1) * bz * 1.28
            cy_s += 22.0 * s
        if n_title or n_body:
            if is_inset:
                bh_i = max(76.0 * s, min(126.0 * s, iy + ih - cy_s))
                by_i = iy + ih - bh_i
                ibg = "#152A4D" if bpal["isDark"] else bpal["track"]
                parts.append(f'<rect x="{ix:.1f}" y="{by_i:.1f}" width="{iw:.1f}" height="{bh_i:.1f}" rx="14" fill="{_e(ibg)}" stroke="{_e(div_col)}" stroke-width="1"/>')
                if n_title:
                    parts.append(f'<text x="{ix+20*s:.1f}" y="{by_i+bh_i*0.44:.1f}" font-size="{max(26.0,min(44*s,bh_i*0.36)):.1f}" font-weight="900" fill="{_e(acc_ink)}" font-family="{t_font}">{_e(n_title)}</text>')
                if n_body:
                    parts.append(f'<text x="{ix+20*s:.1f}" y="{by_i+bh_i*0.78:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="600" fill="{_e(bpal["body"])}" font-family="{l_font}">{_e(n_body)}</text>')
            else:
                parts.append(f'<line x1="{ix:.1f}" y1="{cy_s:.1f}" x2="{ix+iw:.1f}" y2="{cy_s:.1f}" stroke="{_e(div_col)}" stroke-width="1.3"/>')
                cy_s += 28.0 * s
                if n_title:
                    parts.append(f'<text x="{ix:.1f}" y="{cy_s:.1f}" font-size="{max(15.0,18.5*s):.1f}" font-weight="800" fill="{_e(acc_ink)}" letter-spacing="1.2" font-family="{l_font}">{_e(n_title.upper())}</text>')
                    cy_s += 28.0 * s
                if n_body:
                    nz = max(15.5, 19.0 * s)
                    nlines: List[str] = []
                    for ln in n_body.split("\n"):
                        nlines.extend(_wrap(ln, max(14, int(iw / (nz * 0.5))), 2))
                    parts.append(_tspans(nlines[:4], ix, cy_s, nz * 1.4, nz, bpal["body"], weight=500))

    elif btype == "kpi_strip":
        items = _as_items(d.get("items"))[:4]
        n = max(1, len(items))
        gap = max(10.0, 14.0 * s)
        cw = (iw - gap * (n - 1)) / n
        for i, it in enumerate(items):
            cx = ix + i * (cw + gap)
            col = bpal["series"][i % len(bpal["series"])]
            if v == "accent-blocks":
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{ih:.1f}" rx="{14*s:.1f}" fill="{_e(col)}"/>')
                ink = _auto_ink(col)
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*0.42:.1f}" font-size="{max(20.0,min(34*s,cw*0.22)):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.58))), 2), cx + cw / 2, iy + ih * 0.72, 18 * s, max(11.0, 14 * s), ink, weight=600, anchor="middle"))
            elif v in ("open-ruled", "inline-divider"):
                if i > 0:
                    parts.append(f'<line x1="{cx-gap/2:.1f}" y1="{iy+ih*0.14:.1f}" x2="{cx-gap/2:.1f}" y2="{iy+ih*0.86:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.5"/>')
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*0.42:.1f}" font-size="{max(20.0,min(36*s,cw*0.24)):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.56))), 2), cx + cw / 2, iy + ih * 0.74, 18 * s, max(11.0, 14 * s), bpal["muted"], weight=700, anchor="middle"))
            else:
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{ih:.1f}" rx="{12*s:.1f}" fill="{_e(bpal["track"])}" fill-opacity="0.55" stroke="{_e(bpal["border"] or tokens["palette"]["surfaceBorder"])}" stroke-width="1.2"/>')
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(col)}"/>')
                if v == "numbered-badges":
                    parts.append(f'<circle cx="{cx+cw/2:.1f}" cy="{iy+24*s:.1f}" r="{12*s:.1f}" fill="{_e(col)}"/>')
                    parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+24*s:.1f}" font-size="{11*s:.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*(0.56 if v=="numbered-badges" else 0.44):.1f}" font-size="{max(19.0,min(34*s,cw*0.22)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.56))), 2), cx + cw / 2, iy + ih * 0.78, 17 * s, max(11.0, 14 * s), bpal["muted"], weight=700, anchor="middle"))

    elif btype == "donut_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(60.0, iy + ih - next_y)
        is_side = v == "ring-legend-split" or iw > rem_h * 1.25
        r_outer = min(iw * 0.25 if is_side else iw * 0.34, rem_h * (0.56 if v == "half-arc" else 0.41 if is_side else 0.34))
        sw = max(14.0, r_outer * 0.38)
        cx = ix + r_outer + sw * 0.6 if is_side else ix + iw / 2
        cy = next_y + r_outer + 14 * s if v == "half-arc" else (next_y + rem_h / 2 if is_side else next_y + r_outer + sw * 0.55)
        pill_note = _str(d.get("pillNote"))
        if len(bars) == 1:
            ph_d = 52.0 * s if pill_note else 0.0
            r_solo = min(iw * 0.36, (rem_h - ph_d) * 0.39)
            sw_solo = max(22.0, r_solo * 0.28)
            cx_s, cy_s = ix + iw / 2, next_y + (rem_h - ph_d) * 0.48
            pct_s = max(2.0, min(99.0, bars[0]["pct"]))
            trk_s = bpal["track"] if bpal["isDark"] else "#EAE3D6"
            parts.append(f'<circle cx="{cx_s:.1f}" cy="{cy_s:.1f}" r="{r_solo:.1f}" fill="none" stroke="{_e(trk_s)}" stroke-width="{sw_solo:.1f}"/>')
            parts.append(f'<path d="{_arc_path(cx_s, cy_s, r_solo, 0.0, (pct_s/100.0)*360.0)}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{sw_solo:.1f}" stroke-linecap="round"/>')
            parts.append(f'<text x="{cx_s:.1f}" y="{cy_s-10*s:.1f}" font-size="{max(38.0,min(68*s,r_solo*0.54)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(_str(d.get("centerValue"), "100%"))}</text>')
            parts.append(f'<text x="{cx_s:.1f}" y="{cy_s+r_solo*0.26:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "TOTAL"))}</text>')
            if pill_note:
                pw_d = min(iw - 12 * s, max(200.0 * s, len(pill_note) * 11 * s + 44 * s))
                px_d, py_d = cx_s - pw_d / 2, iy + ih - 44 * s
                pbg_d = bpal["track"] if bpal["isDark"] else "#EFEAE0"
                parts.append(f'<rect x="{px_d:.1f}" y="{py_d:.1f}" width="{pw_d:.1f}" height="{40*s:.1f}" rx="20" fill="{_e(pbg_d)}"/>')
                parts.append(f'<text x="{cx_s:.1f}" y="{py_d+20.5*s:.1f}" font-size="{max(15.0,18.5*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(pill_note)}</text>')
            bars = []
        elif v == "nested-concentric":
            for i, b in enumerate(bars[:4]):
                rr = r_outer - i * (sw * 0.54)
                if rr < 14:
                    continue
                sw_i = max(8.0, sw * 0.4)
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rr:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw_i:.1f}"/>')
                parts.append(f'<path d="{_arc_path(cx, cy, rr, 0.0, max(12.0, min(358.0, (b["pct"]/100.0)*358.0)))}" fill="none" stroke="{_e(col)}" stroke-width="{sw_i:.1f}" stroke-linecap="round"/>')
        elif v == "half-arc":
            cur = -90.0
            for i, b in enumerate(bars):
                span = (b["pct"] / total) * 180.0
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<path d="{_arc_path(cx, cy, r_outer, cur + 1.5, cur + span - 1.5)}" fill="none" stroke="{_e(col)}" stroke-width="{sw:.1f}"/>')
                cur += span
            parts.append(f'<text x="{cx:.1f}" y="{cy-r_outer*0.16:.1f}" font-size="{max(18.0,r_outer*0.42):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(_str(d.get("centerValue"), "100%"))}</text>')
        else:
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_outer:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}"/>')
            cur = 0.0
            for i, b in enumerate(bars):
                span = (b["pct"] / total) * 360.0
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<path d="{_arc_path(cx, cy, r_outer, cur + 1.2, min(cur + span - 1.2, cur + 358.8))}" fill="none" stroke="{_e(col)}" stroke-width="{sw:.1f}"/>')
                cur += span
            parts.append(f'<text x="{cx:.1f}" y="{cy-4*s:.1f}" font-size="{max(16.0,r_outer*0.42):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(_str(d.get("centerValue"), "100%"))}</text>')
            parts.append(f'<text x="{cx:.1f}" y="{cy+r_outer*0.28:.1f}" font-size="{max(9.0,11*s):.1f}" font-weight="800" fill="{_e(bpal["muted"])}" text-anchor="middle" letter-spacing="1.2" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "TOTAL").upper())}</text>')
        lx = cx + r_outer + sw * 0.9 + 12 * s if is_side else ix
        ly_start = next_y + max(8.0, (rem_h - len(bars) * 32 * s) / 2) if is_side else cy + (22 * s if v == "half-arc" else r_outer + sw * 0.72)
        l_row_h = max(22.0, min(34.0 * s, (iy + ih - ly_start) / max(1, len(bars))))
        for i, b in enumerate(bars):
            ly = ly_start + i * l_row_h
            if ly > iy + ih - 8:
                continue
            col = bpal["series"][i % len(bpal["series"])]
            lbl_txt = f"{b['label'][:15]}…" if (len(b["label"]) > 16 and not is_side) else b["label"]
            parts.append(f'<rect x="{lx:.1f}" y="{ly+l_row_h*0.25:.1f}" width="{12*s:.1f}" height="{12*s:.1f}" rx="3" fill="{_e(col)}"/>')
            parts.append(f'<text x="{lx+19*s:.1f}" y="{ly+l_row_h*0.46:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["body"])}" dominant-baseline="middle" font-family="{l_font}">{_e(lbl_txt)}</text>')
            parts.append(f'<text x="{ix+iw:.1f}" y="{ly+l_row_h*0.46:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')

    elif btype == "bar_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:6]
        rem_h = max(40.0, iy + ih - next_y)
        n = max(1, len(bars))
        if v == "vertical-columns":
            chart_h = rem_h - 34 * s
            base_y = next_y + chart_h
            slot_w = iw / n
            bw = min(68.0 * s, slot_w * 0.62)
            parts.append(f'<line x1="{ix:.1f}" y1="{base_y:.1f}" x2="{ix+iw:.1f}" y2="{base_y:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.3" stroke-width="1.6"/>')
            for i, b in enumerate(bars):
                bh = max(8.0, (b["pct"] / 100.0) * (chart_h - 26 * s))
                bx = ix + i * slot_w + (slot_w - bw) / 2
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<rect x="{bx:.1f}" y="{base_y-bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="6" fill="{_e(col)}"/>')
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y-bh-8*s:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(b["display"])}</text>')
                lbl = f"{b['label'][:11]}…" if len(b["label"]) > 12 else b["label"]
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y+20*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(lbl)}</text>')
        elif v == "lollipop-stems":
            row_h = rem_h / n
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
                sy = ry + row_h * 0.7
                end_x = ix + (b["pct"] / 100.0) * (iw - 10 * s)
                parts.append(f'<line x1="{ix:.1f}" y1="{sy:.1f}" x2="{ix+iw:.1f}" y2="{sy:.1f}" stroke="{_e(bpal["track"])}" stroke-width="3" stroke-linecap="round"/>')
                parts.append(f'<line x1="{ix:.1f}" y1="{sy:.1f}" x2="{end_x:.1f}" y2="{sy:.1f}" stroke="{_e(col)}" stroke-width="5" stroke-linecap="round"/>')
                parts.append(f'<circle cx="{end_x:.1f}" cy="{sy:.1f}" r="{max(7.0,10*s):.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="2.5"/>')
        elif v == "segmented-meter":
            row_h = rem_h / n
            segs = 12
            sg = 4 * s
            seg_w = (iw - sg * (segs - 1)) / segs
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                filled = round((b["pct"] / 100.0) * segs)
                parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
                sy = ry + row_h * 0.48
                sh = max(10.0, min(20.0 * s, row_h * 0.34))
                for k in range(segs):
                    parts.append(f'<rect x="{ix+k*(seg_w+sg):.1f}" y="{sy:.1f}" width="{seg_w:.1f}" height="{sh:.1f}" rx="3" fill="{_e(col if k < filled else bpal["track"])}"/>')
        elif v == "ranked-pills":
            row_h = rem_h / n
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                bh = max(24.0, min(40.0 * s, row_h * 0.68))
                bw = max(iw * 0.28, (b["pct"] / 100.0) * iw)
                parts.append(f'<rect x="{ix:.1f}" y="{ry+(row_h-bh)/2:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+(row_h-bh)/2:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+16*s:.1f}" y="{ry+row_h/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(_auto_ink(col))}" dominant-baseline="middle" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw-14*s:.1f}" y="{ry+row_h/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col) if b["pct"] > 82 else bpal["fg"])}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
        else:
            footer_note = _str(d.get("footerNote"))
            fn_h = 60.0 * s if footer_note else 0.0
            chart_rem_h = max(60.0, rem_h - fn_h)
            row_h = chart_rem_h / n
            max_p = max([100.0] + [b["pct"] for b in bars])
            bar_av = max(60.0, iw - 154.0 * s)
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["secondary"] if i == 0 else (_mix_hex(bpal["accent"], "#000000", 0.16) if i == n - 1 else bpal["accent"])
                bh = max(22.0, min(34.0 * s, row_h * 0.36))
                bw = max(bh * 1.1, (b["pct"] / max_p) * bar_av)
                by_b = ry + row_h * 0.44
                parts.append(f'<text x="{ix:.1f}" y="{by_b-14*s:.1f}" font-size="{max(16.0,20*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<rect x="{ix:.1f}" y="{by_b:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="6" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+bw+14*s:.1f}" y="{by_b+bh*0.54:.1f}" font-size="{max(18.0,24*s):.1f}" font-weight="900" fill="{_e(col)}" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
            if footer_note:
                fy_b = iy + ih - fn_h + 10 * s
                flines: List[str] = []
                for ln in footer_note.split("\n"):
                    flines.extend(_wrap(ln, max(20, int(iw / (17 * s * 0.5))), 2))
                parts.append(_tspans(flines[:2], ix, fy_b + 16 * s, 23 * s, max(15.0, 17.5 * s), bpal["muted"], weight=500))

    elif btype == "stacked_bar":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(40.0, iy + ih - next_y)
        bar_h = max(28.0, min(54.0 * s, rem_h * 0.38))
        cur_x = ix
        for i, b in enumerate(bars):
            seg_w = max(12.0, (b["pct"] / total) * iw)
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{cur_x:.1f}" y="{next_y:.1f}" width="{max(4.0,seg_w-3*s):.1f}" height="{bar_h:.1f}" rx="5" fill="{_e(col)}"/>')
            if seg_w > 54 * s:
                parts.append(f'<text x="{cur_x+seg_w/2:.1f}" y="{next_y+bar_h/2:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
            cur_x += seg_w
        ly = next_y + bar_h + 18 * s
        cw = iw / max(1, 2 if len(bars) > 2 else len(bars))
        for i, b in enumerate(bars):
            gy = ly + (i // 2) * max(28.0, 34.0 * s)
            if gy > iy + ih - 8:
                continue
            gx = ix + (i % 2) * cw
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{gx:.1f}" y="{gy-7*s:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{gx+22*s:.1f}" y="{gy:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{l_font}">{_e(b["display"])} — {_e(b["label"])}</text>')

    elif btype == "gauge_dial":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        pct = max(0.0, min(100.0, _num(d.get("value"), 74.0)))
        display = _str(d.get("display"), f"{round(pct)}%")
        target_lbl = _str(d.get("targetLabel"))
        rem_h = max(50.0, iy + ih - next_y)
        cx = ix + iw / 2
        if v == "linear-threshold":
            bh = max(22.0, min(34.0 * s, rem_h * 0.34))
            by = next_y + rem_h * 0.36
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{max(bh, (pct/100.0)*iw):.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["accent"])}"/>')
            mx = ix + 0.85 * iw
            parts.append(f'<line x1="{mx:.1f}" y1="{by-10*s:.1f}" x2="{mx:.1f}" y2="{by+bh+10*s:.1f}" stroke="{_e(bpal["gold"])}" stroke-width="3"/>')
            parts.append(f'<text x="{ix:.1f}" y="{by-14*s:.1f}" font-size="{max(20.0,32*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(display)}</text>')
            if target_lbl:
                parts.append(f'<text x="{ix:.1f}" y="{by+bh+28*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(target_lbl)}</text>')
        elif v == "ring-progress":
            r = min(iw * 0.3, rem_h * 0.36)
            cy = next_y + rem_h * 0.48
            sw = max(12.0, r * 0.28)
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}"/>')
            parts.append(f'<path d="{_arc_path(cx, cy, r, 0.0, min(358.0, (pct/100.0)*360.0))}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
            parts.append(f'<text x="{cx:.1f}" y="{cy:.1f}" font-size="{max(22.0,r*0.56):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(display)}</text>')
        else:
            r = min(iw * 0.38, rem_h * 0.62)
            cy = next_y + r + 18 * s
            sw = max(14.0, r * 0.24)
            if v == "tick-speedometer":
                ticks = 20
                for i in range(ticks + 1):
                    deg = -90.0 + (180.0 * i) / ticks
                    rad = ((deg - 90.0) * math.pi) / 180.0
                    active = i <= round((pct / 100.0) * ticks)
                    parts.append(f'<line x1="{cx+(r-sw*0.6)*math.cos(rad):.1f}" y1="{cy+(r-sw*0.6)*math.sin(rad):.1f}" x2="{cx+r*math.cos(rad):.1f}" y2="{cy+r*math.sin(rad):.1f}" stroke="{_e(bpal["accent"] if active else bpal["track"])}" stroke-width="{6*s:.1f}" stroke-linecap="round"/>')
            else:
                parts.append(f'<path d="{_arc_path(cx, cy, r, -90.0, 90.0)}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
                parts.append(f'<path d="{_arc_path(cx, cy, r, -90.0, -90.0 + (pct/100.0)*180.0)}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
            parts.append(f'<text x="{cx:.1f}" y="{cy-r*0.16:.1f}" font-size="{max(24.0,r*0.44):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(display)}</text>')
            if target_lbl:
                parts.append(f'<text x="{cx:.1f}" y="{cy+24*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(target_lbl)}</text>')

    elif btype == "waffle_grid":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:4]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(60.0, iy + ih - next_y)
        cells: List[str] = []
        for i, b in enumerate(bars):
            cnt = round((b["pct"] / total) * 100)
            for _ in range(cnt):
                if len(cells) < 100:
                    cells.append(bpal["series"][i % len(bpal["series"])])
        while len(cells) < 100:
            cells.append(bpal["track"])
        side_grid = iw > rem_h * 1.15
        grid_sz = min(rem_h * 0.94, iw * (0.48 if side_grid else 0.8))
        gap = max(2.5, grid_sz * 0.025)
        cell = (grid_sz - gap * 9) / 10.0
        gx = ix if side_grid else ix + (iw - grid_sz) / 2
        gy = next_y + ((rem_h - grid_sz) / 2) * (1.0 if side_grid else 0.25)
        for idx in range(100):
            r_i, c_i = divmod(idx, 10)
            cx_c, cy_c = gx + c_i * (cell + gap), gy + r_i * (cell + gap)
            if v == "dots-10x10":
                parts.append(f'<circle cx="{cx_c+cell/2:.1f}" cy="{cy_c+cell/2:.1f}" r="{cell*0.46:.1f}" fill="{_e(cells[idx])}"/>')
            else:
                crx = cell * 0.28 if v == "rounded-tiles-10x10" else 2.0
                parts.append(f'<rect x="{cx_c:.1f}" y="{cy_c:.1f}" width="{cell:.1f}" height="{cell:.1f}" rx="{crx:.1f}" fill="{_e(cells[idx])}"/>')
        lx = gx + grid_sz + 26 * s if side_grid else ix
        ly = next_y + 24 * s if side_grid else gy + grid_sz + 18 * s
        step = min(54.0 * s, rem_h / max(1, len(bars))) if side_grid else 26.0 * s
        for i, b in enumerate(bars):
            yy = ly + (i * step if side_grid else 0.0)
            xx = lx if side_grid else ix + i * (iw / max(1, len(bars)))
            if yy > iy + ih - 8:
                continue
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{xx:.1f}" y="{yy:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{xx+22*s:.1f}" y="{yy+8*s:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
            if side_grid:
                parts.append(f'<text x="{xx+22*s:.1f}" y="{yy+28*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="600" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(b["label"])}</text>')

    elif btype == "trend_line":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:8]
        if bars:
            rem_h = max(60.0, iy + ih - next_y)
            pad_l, pad_b, pad_t = 18.0 * s, 34.0 * s, 28.0 * s
            pw, ph = max(40.0, iw - pad_l * 2), max(30.0, rem_h - pad_b - pad_t)
            pts = [
                (ix + pad_l + (pw * i) / max(1, len(bars) - 1), next_y + pad_t + ph - (b["pct"] / 100.0) * ph)
                for i, b in enumerate(bars)
            ]
            for g in range(4):
                gy = next_y + pad_t + (ph * g) / 3.0
                parts.append(f'<line x1="{ix+pad_l:.1f}" y1="{gy:.1f}" x2="{ix+pad_l+pw:.1f}" y2="{gy:.1f}" stroke="{_e(bpal["track"])}" stroke-width="1.2" stroke-dasharray="4 4"/>')
            path_d = " ".join(f"{'M' if i == 0 else 'L'} {px_i:.1f} {py_i:.1f}" for i, (px_i, py_i) in enumerate(pts))
            if v in ("smooth-area", "multi-line-compare") and len(pts) > 1:
                gid = f"{clip_id}-area"
                defs += f'<linearGradient id="{gid}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="{_e(bpal["accent"])}" stop-opacity="0.34"/><stop offset="100%" stop-color="{_e(bpal["accent"])}" stop-opacity="0.02"/></linearGradient>'
                base_d = f"{path_d} L {pts[-1][0]:.1f} {next_y+pad_t+ph:.1f} L {pts[0][0]:.1f} {next_y+pad_t+ph:.1f} Z"
                parts.append(f'<path d="{base_d}" fill="url(#{gid})"/>')
            parts.append(f'<path d="{path_d}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
            for i, (b, (px_i, py_i)) in enumerate(zip(bars, pts)):
                r_pt = 9 * s if v == "annotated-dots" else 7.5 * s
                parts.append(f'<circle cx="{px_i:.1f}" cy="{py_i:.1f}" r="{r_pt:.1f}" fill="{_e(bpal["accent"])}" stroke="{_e(ref_bg)}" stroke-width="3"/>')
                if v == "annotated-dots" or len(bars) <= 6 or i == 0 or i == len(bars) - 1:
                    anc_t = "start" if i == 0 else ("end" if i == len(bars) - 1 else "middle")
                    tx_t = px_i - 4 * s if i == 0 else (px_i + 4 * s if i == len(bars) - 1 else px_i)
                    parts.append(f'<text x="{tx_t:.1f}" y="{py_i-16*s:.1f}" font-size="{max(16.0,19.5*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="{anc_t}" font-family="{t_font}">{_e(b["display"])}</text>')
                parts.append(f'<text x="{px_i:.1f}" y="{next_y+pad_t+ph+28*s:.1f}" font-size="{max(15.0,17.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(b["label"])}</text>')

    elif btype == "waterfall_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:6]
        n = max(1, len(bars))
        rem_h = max(60.0, iy + ih - next_y)
        chart_h = rem_h - 36.0 * s
        base_y = next_y + chart_h
        slot_w = iw / n
        bw = min(72.0 * s, slot_w * 0.66)
        parts.append(f'<line x1="{ix:.1f}" y1="{base_y:.1f}" x2="{ix+iw:.1f}" y2="{base_y:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.28" stroke-width="1.5"/>')
        running = 0.0
        segs = []
        for i, b in enumerate(bars):
            is_anchor = i == 0 or i == len(bars) - 1
            disp = b["display"].strip()
            is_neg = (not is_anchor) and (disp.startswith("-") or disp.startswith("−"))
            if is_anchor:
                running = b["pct"]
                segs.append((b["label"], b["display"], 0.0, b["pct"], "total"))
            else:
                delta = max(6.0, min(48.0, b["pct"] * 0.55))
                lo = max(0.0, running - delta) if is_neg else running
                hi = running if is_neg else min(100.0, running + delta)
                running = lo if is_neg else hi
                segs.append((b["label"], b["display"], lo, hi, "neg" if is_neg else "pos"))
        max_hi = max([100.0] + [sg[3] for sg in segs])
        for i, (lbl, disp, lo, hi, kind) in enumerate(segs):
            bx = ix + i * slot_w + (slot_w - bw) / 2
            y_top = base_y - (hi / max_hi) * (chart_h - 26.0 * s)
            y_bot = base_y - (lo / max_hi) * (chart_h - 26.0 * s)
            bh = max(12.0 * s, y_bot - y_top)
            col = bpal["fg"] if kind == "total" else ("#DC2626" if kind == "neg" else "#15803D")
            if i > 0 and v != "baseline-pills":
                prev = segs[i - 1]
                prev_x = ix + (i - 1) * slot_w + (slot_w + bw) / 2
                conn_val = prev[2] if prev[4] == "neg" else prev[3]
                conn_y = base_y - (conn_val / max_hi) * (chart_h - 26.0 * s)
                parts.append(f'<line x1="{prev_x:.1f}" y1="{conn_y:.1f}" x2="{bx:.1f}" y2="{conn_y:.1f}" stroke="{_e(bpal["muted"])}" stroke-width="1.4" stroke-dasharray="4 3"/>')
            rx_w = min(14.0 * s, bw / 2) if v == "baseline-pills" else 6.0 * s
            parts.append(f'<rect x="{bx:.1f}" y="{y_top:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{rx_w:.1f}" fill="{_e(col)}"/>')
            txt_col = bpal["fg"] if kind == "total" else col
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{y_top-8*s:.1f}" font-size="{max(11.0,14.5*s):.1f}" font-weight="900" fill="{_e(txt_col)}" text-anchor="middle" font-family="{t_font}">{_e(disp)}</text>')
            short_lbl = f"{lbl[:9]}…" if len(lbl) > 10 else lbl
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y+20*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(short_lbl)}</text>')

    elif btype == "treemap_grid":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        rem_h = max(60.0, iy + ih - next_y)
        gap = max(6.0, 9.0 * s)
        total = max(1.0, sum(b["pct"] for b in bars))
        rects = []
        if v == "strip-rows":
            cy_t = next_y
            for i, b in enumerate(bars):
                th = max(24.0, (b["pct"] / total) * (rem_h - gap * max(0, len(bars) - 1)))
                rects.append((ix, cy_t, iw, th, b, i))
                cy_t += th + gap
        elif len(bars) >= 2:
            share = max(0.32, min(0.62, bars[0]["pct"] / total))
            lw = (iw - gap) * share
            rects.append((ix, next_y, lw, rem_h, bars[0], 0))
            rest = bars[1:]
            r_tot = max(1.0, sum(b["pct"] for b in rest))
            rx0, rw, cy_t = ix + lw + gap, max(30.0, iw - lw - gap), next_y
            avail = rem_h - gap * max(0, len(rest) - 1)
            for j, b in enumerate(rest):
                rh = max(24.0, (b["pct"] / r_tot) * avail)
                rects.append((rx0, cy_t, rw, rh, b, j + 1))
                cy_t += rh + gap
        elif bars:
            rects.append((ix, next_y, iw, rem_h, bars[0], 0))
        for rx_t, ry_t, rw_t, rh_t, bar, idx in rects:
            col = bpal["series"][idx % len(bpal["series"])]
            is_lbl = v == "labeled-blocks"
            fill = _mix_hex(col, ref_bg, 0.72 if bpal["isDark"] else 0.85) if is_lbl else col
            ink = bpal["fg"] if is_lbl else _auto_ink(col)
            st_attr = f' stroke="{_e(col)}" stroke-width="2"' if is_lbl else ""
            parts.append(f'<rect x="{rx_t:.1f}" y="{ry_t:.1f}" width="{rw_t:.1f}" height="{rh_t:.1f}" rx="{12*s:.1f}" fill="{_e(fill)}"{st_attr}/>')
            dsz = max(14.0, min(34.0 * s, rh_t * 0.34, rw_t * 0.24))
            parts.append(f'<text x="{rx_t+14*s:.1f}" y="{ry_t+min(rh_t*0.44,dsz+14*s):.1f}" font-size="{dsz:.1f}" font-weight="900" fill="{_e(col if is_lbl else ink)}" font-family="{t_font}">{_e(bar["display"])}</text>')
            if rh_t > 46 * s:
                parts.append(f'<text x="{rx_t+14*s:.1f}" y="{ry_t+rh_t-14*s:.1f}" font-size="{max(11.0,min(16.0*s,rh_t*0.22)):.1f}" font-weight="700" fill="{_e(ink)}" opacity="0.92" font-family="{l_font}">{_e(bar["label"][:22])}</text>')

    elif btype == "pictograph_units":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        ratio = max(1, min(10, round(_num(d.get("filledCount"), 7))))
        total_u = max(ratio, min(10, round(_num(d.get("totalCount"), 10))))
        rem_h = max(60.0, iy + ih - next_y)
        parts.append(f'<text x="{ix:.1f}" y="{next_y+min(44*s,rem_h*0.24):.1f}" font-size="{max(24.0,min(44*s,rem_h*0.24)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(_str(d.get("headline"), f"{ratio} out of {total_u}"))}</text>')
        row_y, row_h = next_y + max(46.0 * s, rem_h * 0.34), max(42.0 * s, rem_h * 0.42)
        cols = min(total_u, 5)
        rows_u = math.ceil(total_u / cols)
        cell_w, cell_h = (iw - 12 * s * (cols - 1)) / cols, (row_h - 12 * s * (rows_u - 1)) / rows_u
        isz = min(cell_w * 0.62, cell_h * 0.88, 52.0 * s)
        for i in range(total_u):
            r_i, c_i = divmod(i, cols)
            cx_u, cy_u = ix + c_i * (cell_w + 12 * s) + cell_w / 2, row_y + r_i * (cell_h + 12 * s) + cell_h / 2
            col = bpal["accent"] if i < ratio else bpal["track"]
            if v == "dot-ratio":
                parts.append(f'<circle cx="{cx_u:.1f}" cy="{cy_u:.1f}" r="{isz*0.46:.1f}" fill="{_e(col)}"/>')
            elif v == "bar-units":
                parts.append(f'<rect x="{cx_u-isz*0.42:.1f}" y="{cy_u-isz*0.42:.1f}" width="{isz*0.84:.1f}" height="{isz*0.84:.1f}" rx="{isz*0.2:.1f}" fill="{_e(col)}"/>')
            else:
                parts.append(f'<circle cx="{cx_u:.1f}" cy="{cy_u-isz*0.26:.1f}" r="{isz*0.19:.1f}" fill="{_e(col)}"/>')
                parts.append(f'<rect x="{cx_u-isz*0.23:.1f}" y="{cy_u-isz*0.04:.1f}" width="{isz*0.46:.1f}" height="{isz*0.52:.1f}" rx="{isz*0.16:.1f}" fill="{_e(col)}"/>')
        c_sz = max(15.5, 18.5 * s)
        parts.append(_tspans(_wrap(_str(d.get("caption")), max(24, int(iw / (c_sz * 0.5))), 2), ix, iy + ih - 24 * s, c_sz * 1.28, c_sz, bpal["muted"], weight=600))

    elif btype == "slope_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        x_l, x_r = ix + iw * 0.28, ix + iw * 0.72
        top_p, bot_p = next_y + 28 * s, iy + ih - 14 * s
        span_h = max(40.0, bot_p - top_p)
        parts.append(f'<text x="{x_l:.1f}" y="{next_y+14*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("leftLabel"), "2021"))}</text>')
        parts.append(f'<text x="{x_r:.1f}" y="{next_y+14*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("rightLabel"), "2026"))}</text>')
        parts.append(f'<line x1="{x_l:.1f}" y1="{top_p:.1f}" x2="{x_l:.1f}" y2="{bot_p:.1f}" stroke="{_e(bpal["track"])}" stroke-width="2"/>')
        parts.append(f'<line x1="{x_r:.1f}" y1="{top_p:.1f}" x2="{x_r:.1f}" y2="{bot_p:.1f}" stroke="{_e(bpal["track"])}" stroke-width="2"/>')
        import re as _re
        for i, b in enumerate(bars):
            nums = _re.findall(r"\d+", b["display"])
            fv = max(5.0, min(95.0, float(nums[0]))) if nums else 25.0 + i * 12.0
            tv = max(5.0, min(95.0, float(nums[1]))) if len(nums) > 1 else b["pct"]
            y1, y2 = bot_p - (fv / 100.0) * span_h, bot_p - (tv / 100.0) * span_h
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<line x1="{x_l:.1f}" y1="{y1:.1f}" x2="{x_r:.1f}" y2="{y2:.1f}" stroke="{_e(col)}" stroke-width="3" stroke-linecap="round"/>')
            parts.append(f'<circle cx="{x_l:.1f}" cy="{y1:.1f}" r="{5.5*s:.1f}" fill="{_e(col)}"/>')
            parts.append(f'<circle cx="{x_r:.1f}" cy="{y2:.1f}" r="{6.5*s:.1f}" fill="{_e(col)}"/>')
            parts.append(f'<text x="{x_l-10*s:.1f}" y="{y1:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="end" dominant-baseline="middle">{_e(b["label"][:12])}</text>')
            parts.append(f'<text x="{x_r+10*s:.1f}" y="{y2:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(col)}" dominant-baseline="middle">{round(tv)}%</text>')

    elif btype == "progress_bars_card":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        rh = max(28.0, (iy + ih - next_y) / max(1, len(bars)))
        for i, b in enumerate(bars):
            ry = next_y + i * rh
            col = bpal["series"][i % len(bpal["series"])]
            bh = max(5.0, 7.0 * s) if v == "minimal-lines" else max(12.0, min(22.0 * s, rh * 0.34))
            by = ry + rh * 0.56
            parts.append(f'<text x="{ix:.1f}" y="{ry+rh*0.32:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
            parts.append(f'<text x="{ix+iw:.1f}" y="{ry+rh*0.32:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{max(bh, (b["pct"]/100.0)*iw):.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(col)}"/>')
            if v == "target-ticks":
                tx_p = ix + iw * 0.8
                parts.append(f'<line x1="{tx_p:.1f}" y1="{by-5*s:.1f}" x2="{tx_p:.1f}" y2="{by+bh+5*s:.1f}" stroke="{_e(bpal["gold"])}" stroke-width="3"/>')

    elif btype == "ratio_compare":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        mult = _str(d.get("multiplier"), "4.2×")
        l_lbl, l_val = _str(d.get("leftLabel"), "Base"), _str(d.get("leftValue"), "1.0×")
        r_lbl, r_val = _str(d.get("rightLabel"), "Peak"), _str(d.get("rightValue"), "4.2×")
        ratio = max(0.18, min(0.65, _num(d.get("smallRatio"), 0.32)))
        rem_h = max(80.0, iy + ih - next_y)
        cx_l, cx_r, cy_r = ix + iw * 0.25, ix + iw * 0.72, next_y + rem_h * 0.5
        if v == "height-bars":
            base_y = iy + ih - 42 * s
            max_h = max(80.0, rem_h * 0.68)
            bw = min(180.0 * s, iw * 0.28)
            parts.append(f'<line x1="{ix+10*s:.1f}" y1="{base_y:.1f}" x2="{ix+iw-10*s:.1f}" y2="{base_y:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.22" stroke-width="2"/>')
            parts.append(f'<rect x="{cx_l-bw/2:.1f}" y="{base_y-max_h*ratio:.1f}" width="{bw:.1f}" height="{max_h*ratio:.1f}" rx="14" fill="{_e(bpal["track"])}" stroke="{_e(bpal["muted"])}" stroke-opacity="0.4" stroke-width="1.5"/>')
            parts.append(f'<rect x="{cx_r-bw/2:.1f}" y="{base_y-max_h:.1f}" width="{bw:.1f}" height="{max_h:.1f}" rx="14" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{cx_l:.1f}" y="{base_y-max_h*ratio-14*s:.1f}" font-size="{max(22.0,30*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(l_val)}</text>')
            parts.append(f'<text x="{cx_r:.1f}" y="{base_y-max_h-14*s:.1f}" font-size="{max(26.0,36*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="middle" font-family="{t_font}">{_e(r_val)}</text>')
            parts.append(f'<text x="{cx_l:.1f}" y="{base_y+28*s:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle">{_e(l_lbl)}</text>')
            parts.append(f'<text x="{cx_r:.1f}" y="{base_y+28*s:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="middle">{_e(r_lbl)}</text>')
        else:
            r_big = min(iw * 0.21, rem_h * 0.37)
            r_small = max(44.0 * s, r_big * math.sqrt(ratio))
            lfz = max(16.0, min(30.0 * s, (r_small * 1.68) / max(2.6, len(l_val) * 0.62)))
            rfz = max(16.0, min(46.0 * s, (r_big * 1.68) / max(2.6, len(r_val) * 0.62)))
            parts.append(f'<circle cx="{cx_l:.1f}" cy="{cy_r:.1f}" r="{r_small:.1f}" fill="{_e(bpal["track"])}" stroke="{_e(bpal["muted"])}" stroke-opacity="0.45" stroke-width="2"/>')
            parts.append(f'<circle cx="{cx_r:.1f}" cy="{cy_r:.1f}" r="{r_big:.1f}" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{cx_l:.1f}" y="{cy_r:.1f}" font-size="{lfz:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(l_val)}</text>')
            parts.append(f'<text x="{cx_r:.1f}" y="{cy_r:.1f}" font-size="{rfz:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(r_val)}</text>')
            parts.append(f'<text x="{cx_l:.1f}" y="{iy+ih-12*s:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle">{_e(l_lbl)}</text>')
            parts.append(f'<text x="{cx_r:.1f}" y="{iy+ih-12*s:.1f}" font-size="{max(15.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="middle">{_e(r_lbl)}</text>')
        btxt = f"{mult} LARGER"
        bpw = max(120.0 * s, len(btxt) * 10 * s + 30 * s)
        bpx = (cx_l + cx_r) / 2 - bpw / 2
        bpy = next_y + 4 * s
        parts.append(f'<rect x="{bpx:.1f}" y="{bpy:.1f}" width="{bpw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(_mix_hex(bpal["gold"], ref_bg, 0.84))}"/>')
        parts.append(f'<text x="{(cx_l+cx_r)/2:.1f}" y="{bpy+16.5*s:.1f}" font-size="{max(13.0,16*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.8" font-family="{l_font}">{_e(btxt)}</text>')

    return parts, defs
