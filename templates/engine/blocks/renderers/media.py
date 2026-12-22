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


def render_media_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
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

    if btype == "checklist":
        hd_svg, cy = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:6]
        if v == "progress-header":
            pct = max(0.0, min(100.0, _num(d.get("progressPct"), 75.0)))
            parts.append(f'<rect x="{ix:.1f}" y="{cy:.1f}" width="{iw:.1f}" height="{10*s:.1f}" rx="5" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{cy:.1f}" width="{iw*(pct/100.0):.1f}" height="{10*s:.1f}" rx="5" fill="{_e(bpal["accent"])}"/>')
            cy += 22 * s
        rem_h = max(48.0, iy + ih - cy)
        rh = rem_h / max(1, len(items))
        for i, it in enumerate(items):
            ry = cy + i * rh
            if v == "checkbox-cards":
                parts.append(f'<rect x="{ix:.1f}" y="{ry+3*s:.1f}" width="{iw:.1f}" height="{max(24.0,rh-6*s):.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.48"/>')
            parts.append(f'<rect x="{ix+10*s:.1f}" y="{ry+rh/2-12*s:.1f}" width="{24*s:.1f}" height="{24*s:.1f}" rx="7" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{ix+22*s:.1f}" y="{ry+rh/2:.1f}" font-size="{14*s:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle">✓</text>')
            parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh*0.42:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
            if it["body"]:
                parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh*0.74:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="500" fill="{_e(bpal["body"])}">{_e(it["body"][:56])}</text>')

    elif btype == "quiz_card":
        q = _str(d.get("question"))
        opts = _as_strings(d.get("options"), ["A", "B", "C", "D"])[:4]
        ans_idx = max(0, min(max(0, len(opts) - 1), round(_num(d.get("answerIndex"), 2.0))))
        exp = _str(d.get("explanation"))
        is_rev = v == "reveal-highlight"
        parts.append(_tspans(_wrap(q, max(14, int(iw / (24 * s * 0.54))), 3), ix, iy + 28 * s, 30 * s, max(17.0, 25 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        opt_top = iy + ih * 0.3 + 10 * s
        exp_h = 56 * s if (is_rev and exp) else 0.0
        opt_h = max(60.0, iy + ih - opt_top - exp_h)
        letters = ["A", "B", "C", "D"]
        if v == "option-grid":
            gap = 12 * s
            cw, ch = (iw - gap) / 2, (opt_h - gap) / 2
            for i, opt in enumerate(opts):
                bx, by = ix + (i % 2) * (cw + gap), opt_top + (i // 2) * (ch + gap)
                win = is_rev and i == ans_idx
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="{_e("#15803D" if win else bpal["track"])}" fill-opacity="{"1" if win else "0.6"}"/>')
                parts.append(f'<circle cx="{bx+26*s:.1f}" cy="{by+ch/2:.1f}" r="{16*s:.1f}" fill="{_e("#FFFFFF" if win else bpal["accent"])}"/>')
                parts.append(f'<text x="{bx+26*s:.1f}" y="{by+ch/2:.1f}" font-size="{14*s:.1f}" font-weight="900" fill="{_e("#15803D" if win else _auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle">{letters[i]}</text>')
                parts.append(_tspans(_wrap(opt, max(8, int((cw - 56 * s) / (16 * s * 0.54))), 2), bx + 50 * s, by + ch * 0.52, 20 * s, max(12.0, 17 * s), "#FFFFFF" if win else bpal["fg"], weight=800))
        else:
            rh = opt_h / max(1, len(opts))
            for i, opt in enumerate(opts):
                ry = opt_top + i * rh
                win = is_rev and i == ans_idx
                parts.append(f'<rect x="{ix:.1f}" y="{ry+4*s:.1f}" width="{iw:.1f}" height="{max(26.0,rh-8*s):.1f}" rx="12" fill="{_e("#15803D" if win else bpal["track"])}" fill-opacity="{"1" if win else "0.58"}"/>')
                parts.append(f'<text x="{ix+18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e("#FFFFFF" if win else bpal["accent"])}" dominant-baseline="middle">{letters[i]}.</text>')
                parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="700" fill="{_e("#FFFFFF" if win else bpal["fg"])}" dominant-baseline="middle">{_e(opt)}</text>')
        if is_rev and exp:
            parts.append(f'<rect x="{ix:.1f}" y="{iy+ih-exp_h+6*s:.1f}" width="{iw:.1f}" height="{exp_h-8*s:.1f}" rx="10" fill="{_e(_mix_hex("#15803D", ref_bg, 0.86))}"/>')
            parts.append(_tspans(_wrap(f"✓ {exp}", max(16, int((iw - 24 * s) / (14 * s * 0.54))), 2), ix + 14 * s, iy + ih - exp_h + 28 * s, 18 * s, max(11.0, 14 * s), bpal["fg"], weight=700))

    elif btype == "social_cta_card":
        title = _str(d.get("title"), "Save & share this breakdown")
        sub = _str(d.get("subtitle"))
        handle = _str(d.get("handle"), "@content.studio")
        actions = _as_strings(d.get("actions"), ["SAVE", "SHARE", "COMMENT"])[:3]
        cx = ix + iw / 2
        if v == "split-action":
            lw = iw * 0.65
            parts.append(_tspans(_wrap(title, max(14, int(lw / (22 * s * 0.56))), 2), ix, iy + ih * 0.38, 28 * s, max(16.0, 24 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
            if sub:
                parts.append(_tspans(_wrap(sub, max(14, int(lw / (15 * s * 0.54))), 2), ix, iy + ih * 0.72, 20 * s, max(12.0, 15 * s), bpal["body"], weight=500))
            bw = min(iw * 0.32, 190.0 * s)
            bx = ix + iw - bw
            parts.append(f'<rect x="{bx:.1f}" y="{iy+ih*0.28:.1f}" width="{bw:.1f}" height="{46*s:.1f}" rx="23" fill="{_e(bpal["fg"])}"/>')
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{iy+ih*0.28+23*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="middle" dominant-baseline="middle">{_e(handle)}</text>')
        else:
            parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.3:.1f}" font-size="{max(18.0,min(28*s,ih*0.22)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(title)}</text>')
            if sub:
                parts.append(_tspans(_wrap(sub, max(18, int(iw / (15 * s * 0.54))), 2), cx, iy + ih * 0.54, 20 * s, max(12.0, 15 * s), bpal["body"], weight=600, anchor="middle"))
            pw = min(126.0 * s, (iw - 24 * s) / max(1, len(actions)))
            sx = cx - (pw * len(actions) + 10 * s * (len(actions) - 1)) / 2
            for i, act in enumerate(actions):
                ax = sx + i * (pw + 10 * s)
                parts.append(f'<rect x="{ax:.1f}" y="{iy+ih*0.72:.1f}" width="{pw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(bpal["fg"])}" fill-opacity="{"1" if i == 0 else "0.18"}"/>')
                parts.append(f'<text x="{ax+pw/2:.1f}" y="{iy+ih*0.72+16*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]) if i == 0 else bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(act.upper())}</text>')

    elif btype == "image_frame":
        url = _str(d.get("imageUrl"))
        caption = _str(d.get("caption"))
        badge = _str(d.get("badge"))
        fit = _str(d.get("fit"), "cover")
        cap_h = 32 * s if (caption and v != "scrim-overlay") else 0.0
        img_h = max(40.0, ih - cap_h)
        rx_i = min(iw, img_h) / 2 if v == "circle-spotlight" else (min(iw, img_h) * 0.42 if v == "arch-editorial" else (6 * s if v == "polaroid-frame" else 16 * s))
        if v == "polaroid-frame":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{ih:.1f}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>')
            parts.append(_render_image_or_placeholder(url, ix + 10 * s, iy + 10 * s, iw - 20 * s, max(30.0, img_h - 16 * s), 4.0, fit, f"{clip_id}-im", bpal, s, badge))
        elif v == "circle-spotlight":
            rad = min(iw, img_h) * 0.46
            cx_i, cy_i = ix + iw / 2, iy + img_h / 2
            parts.append(f'<circle cx="{cx_i:.1f}" cy="{cy_i:.1f}" r="{rad+5*s:.1f}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            parts.append(_render_image_or_placeholder(url, cx_i - rad, cy_i - rad, rad * 2, rad * 2, rad, fit, f"{clip_id}-im", bpal, s))
        else:
            parts.append(_render_image_or_placeholder(url, ix, iy, iw, img_h, rx_i, fit, f"{clip_id}-im", bpal, s, badge))
            if v == "duotone-tint":
                parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{img_h:.1f}" rx="{rx_i:.1f}" fill="{_e(bpal["accent"])}" fill-opacity="0.3"/>')
            if v == "scrim-overlay" and caption:
                parts.append(f'<rect x="{ix:.1f}" y="{iy+img_h*0.62:.1f}" width="{iw:.1f}" height="{img_h*0.38:.1f}" rx="{rx_i:.1f}" fill="#000000" fill-opacity="0.58"/>')
                parts.append(_tspans(_wrap(caption, max(12, int((iw - 28 * s) / (15 * s * 0.54))), 2), ix + 14 * s, iy + img_h * 0.84, 20 * s, max(12.0, 15 * s), "#FFFFFF", weight=800))
        if caption and v != "scrim-overlay":
            parts.append(f'<text x="{ix+iw/2:.1f}" y="{iy+ih-8*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="600" fill="{_e("#334155" if v == "polaroid-frame" else bpal["muted"])}" text-anchor="middle">{_e(caption[:46])}</text>')

    elif btype == "poll_card":
        q_lines = _wrap(_str(d.get("question"), "Poll Question"), max(14, int(iw / (21 * s * 0.54))), 2)
        parts.append(_tspans(q_lines, ix, iy + 24 * s, 26 * s, max(16.0, 22 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        bars = _as_bars(d.get("bars"))[:4]
        top_b = iy + 24 * s + len(q_lines) * 26 * s + 10 * s
        rem_h = max(60.0, iy + ih - top_b - 24 * s)
        rh = rem_h / max(1, len(bars))
        win_idx = max(range(len(bars)), key=lambda idx: bars[idx]["pct"]) if bars else 0
        for i, b in enumerate(bars):
            ry = top_b + i * rh
            win = i == win_idx
            col = bpal["accent"] if win else bpal["secondary"]
            bh = max(28.0, rh - 10 * s)
            parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="10" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{max(bh, (b["pct"]/100.0)*iw):.1f}" height="{bh:.1f}" rx="10" fill="{_e(col)}" fill-opacity="{"0.92" if win else "0.38"}"/>')
            l_ink = _auto_ink(col) if (b["pct"] > 38 and win) else bpal["fg"]
            parts.append(f'<text x="{ix+16*s:.1f}" y="{ry+bh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="{"900" if win else "700"}" fill="{_e(l_ink)}" dominant-baseline="middle">{"✓ " if win else ""}{_e(b["label"])}</text>')
            parts.append(f'<text x="{ix+iw-14*s:.1f}" y="{ry+bh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col) if b["pct"] > 86 and win else bpal["fg"])}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
        parts.append(f'<text x="{ix:.1f}" y="{iy+ih-6*s:.1f}" font-size="{max(10.5,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(_str(d.get("votesLabel")).upper())}</text>')

    elif btype == "headline_card":
        parts.append(f'<text x="{ix:.1f}" y="{iy+20*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" letter-spacing="1.6" font-family="Georgia, serif">{_e(_str(d.get("publication"), "BRIEF").upper())}</text>')
        parts.append(f'<text x="{ix+iw:.1f}" y="{iy+20*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="end" font-family="{l_font}">{_e(_str(d.get("date")))}</text>')
        parts.append(f'<line x1="{ix:.1f}" y1="{iy+32*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+32*s:.1f}" stroke="{_e(bpal["fg"])}" stroke-width="2"/>')
        h_sz = max(18.0, min(28.0 * s, ih * 0.16))
        h_lines = _wrap(_str(d.get("title")), max(14, int(iw / (h_sz * 0.54))), 3)
        parts.append(_tspans(h_lines, ix, iy + 32 * s + h_sz * 1.15, h_sz * 1.2, h_sz, bpal["fg"], weight=900, extra_attrs='font-family="Georgia, serif"'))
        ex_y = iy + 32 * s + h_sz * 1.15 + len(h_lines) * h_sz * 1.2 + 8 * s
        if v == "highlighted-quote":
            parts.append(f'<rect x="{ix:.1f}" y="{ex_y-16*s:.1f}" width="{iw:.1f}" height="{max(30.0,iy+ih-ex_y+12*s):.1f}" rx="6" fill="{_e(bpal["gold"])}" fill-opacity="0.24"/>')
        parts.append(_tspans(_wrap(_str(d.get("body")), max(16, int((iw - 12 * s) / (15 * s * 0.54))), 3), ix + (10 * s if v == "highlighted-quote" else 0.0), ex_y + 4 * s, 21 * s, max(12.0, 15.5 * s), bpal["body"], weight=600, extra_attrs='font-family="Georgia, serif" font-style="italic"'))

    return parts, defs
