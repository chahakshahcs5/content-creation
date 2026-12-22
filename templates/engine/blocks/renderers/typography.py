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


def render_typography_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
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

    if btype == "headline":
        eye = _str(d.get("eyebrow"))
        title = _str(d.get("title"), "Headline Goes Here")
        sub = _str(d.get("subtitle"))
        is_center = v == "centered-poster"
        anc = "middle" if is_center else "start"
        tx = ix + iw / 2 if is_center else ix
        cy = iy
        if eye:
            ez = max(16.0, min(20.0 * s, iw * 0.032))
            if v == "badge-kicker":
                bw = min(iw * 0.85, max(120.0 * s, len(eye) * ez * 0.72 + 32.0 * s))
                bx = ix + (iw - bw) / 2 if is_center else ix
                bh = ez * 1.75
                parts.append(f'<rect x="{bx:.1f}" y="{cy:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["accent"])}"/>')
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{cy+bh*0.66:.1f}" font-size="{ez:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" letter-spacing="1.4" font-family="{l_font}">{_e(eye.upper())}</text>')
                cy += bh + 14 * s
            else:
                cy += ez * 0.92
                parts.append(f'<text x="{tx:.1f}" y="{cy:.1f}" font-size="{ez:.1f}" font-weight="800" fill="{_e(bpal["accent"])}" text-anchor="{anc}" letter-spacing="1.8" font-family="{l_font}">{_e(eye.upper())}</text>')
                cy += 10 * s
                if v == "split-rule":
                    parts.append(f'<line x1="{ix:.1f}" y1="{cy:.1f}" x2="{ix+iw:.1f}" y2="{cy:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.25" stroke-width="2"/>')
                    parts.append(f'<rect x="{ix:.1f}" y="{cy-1.5*s:.1f}" width="{72*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(bpal["accent"])}"/>')
                    cy += 14 * s
        rem_h = max(44.0, iy + ih - cy - (ih * 0.25 if sub else 0.0))
        tsz = max(24.0, min(54.0 * s, iw * 0.088, rem_h * 0.72))
        lines = _wrap(title, max(12, int(iw / (tsz * 0.54))), max_lines=3 if ih > 165 * s else 2)
        lh = tsz * 1.1
        if v == "highlight-marker":
            bw = min(10.0 * s, 8.0)
            parts.append(f'<rect x="{ix:.1f}" y="{cy+4*s:.1f}" width="{bw:.1f}" height="{len(lines)*lh:.1f}" rx="3" fill="{_e(bpal["accent"])}"/>')
            parts.append(_tspans(lines, ix + bw + 16 * s, cy + tsz * 0.88, lh, tsz, bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        else:
            parts.append(_tspans(lines, tx, cy + tsz * 0.88, lh, tsz, bpal["fg"], weight=900, anchor=anc, extra_attrs=f'font-family="{t_font}"'))
        sy = cy + tsz * 0.88 + max(0, len(lines) - 1) * lh + max(14.0, 18.0 * s)
        if sub and sy < iy + ih - 8 * s:
            ssz = max(17.0, min(25.0 * s, iw * 0.042))
            parts.append(_tspans(_wrap(sub, max(18, int(iw / (ssz * 0.5))), 2), tx, sy + ssz * 0.65, ssz * 1.28, ssz, bpal["body"], weight=500, anchor=anc))

    elif btype == "pull_quote":
        q = _str(d.get("quote"))
        author = _str(d.get("author"))
        role = _str(d.get("role"))
        q_font = "Georgia, 'Liberation Serif', serif"
        qsz = max(19.0, min(34.0 * s, ih * 0.145, iw * 0.056))
        if v == "editorial-ruled":
            parts.append(f'<line x1="{ix:.1f}" y1="{iy+4*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+4*s:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            lines = _wrap(f"“{q}”", max(16, int(iw / (qsz * 0.52))), 4)
            parts.append(_tspans(lines, ix, iy + max(qsz + 18 * s, (ih - len(lines) * qsz * 1.32 - 46 * s) / 2 + qsz), qsz * 1.3, qsz, bpal["fg"], weight=600, extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            parts.append(f'<line x1="{ix:.1f}" y1="{iy+ih-44*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+ih-44*s:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.35" stroke-width="1.5"/>')
            attr = " · ".join(p for p in (author, role) if p)
            if attr:
                parts.append(f'<text x="{ix:.1f}" y="{iy+ih-14*s:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="800" fill="{_e(bpal["accent"])}" font-family="{l_font}">{_e(attr.upper())}</text>')
        elif v == "speech-slab":
            slab_h = ih * 0.72
            sbg = _mix_hex(ref_bg, "#FFFFFF", 0.1) if bpal["isDark"] else bpal["accent"]
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{slab_h:.1f}" rx="{18*s:.1f}" fill="{_e(sbg)}"/>')
            parts.append(f'<polygon points="{ix+48*s:.1f},{iy+slab_h:.1f} {ix+78*s:.1f},{iy+slab_h:.1f} {ix+40*s:.1f},{iy+slab_h+26*s:.1f}" fill="{_e(sbg)}"/>')
            parts.append(_tspans(_wrap(f"“{q}”", max(14, int((iw - 44 * s) / (qsz * 0.54))), 4), ix + 24 * s, iy + max(qsz + 18 * s, slab_h * 0.34), qsz * 1.28, qsz * 0.92, _auto_ink(sbg), weight=700, extra_attrs=f'font-family="{q_font}"'))
            parts.append(f'<text x="{ix+96*s:.1f}" y="{iy+slab_h+34*s:.1f}" font-size="{max(15.0,20*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(author)}{(" — " + _e(role)) if role else ""}</text>')
        elif v == "dark-spotlight":
            cx = ix + iw / 2
            parts.append(f'<rect x="{cx-38*s:.1f}" y="{iy+12*s:.1f}" width="{76*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(bpal["gold"])}"/>')
            parts.append(_tspans(_wrap(f"“{q}”", max(14, int(iw / (qsz * 0.52))), 4), cx, iy + ih * 0.34, qsz * 1.32, qsz, bpal["fg"], weight=700, anchor="middle", extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            if author:
                parts.append(f'<text x="{cx:.1f}" y="{iy+ih-32*s:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["gold"])}" text-anchor="middle" letter-spacing="1.4" font-family="{l_font}">{_e(author.upper())}</text>')
        else:
            parts.append(f'<text x="{ix:.1f}" y="{iy+min(110*s,ih*0.45):.1f}" font-size="{min(160*s,ih*0.72):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" fill-opacity="0.22" font-family="{q_font}">“</text>')
            parts.append(_tspans(_wrap(q, max(15, int((iw - 14 * s) / (qsz * 0.52))), 4), ix + 10 * s, iy + min(82 * s, ih * 0.38), qsz * 1.3, qsz, bpal["fg"], weight=700, extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            if author or role:
                parts.append(f'<rect x="{ix+10*s:.1f}" y="{iy+ih-44*s:.1f}" width="{44*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(bpal["accent"])}"/>')
                parts.append(f'<text x="{ix+64*s:.1f}" y="{iy+ih-37*s:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(author)}{(" · " + _e(role)) if role else ""}</text>')

    elif btype == "callout_banner":
        tag, title, body_txt = _str(d.get("tag")), _str(d.get("title")), _str(d.get("body"))
        tx, tw = ix, iw
        if v == "left-stripe":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{max(6.0,9*s):.1f}" height="{ih:.1f}" rx="4.5" fill="{_e(bpal["accent"])}"/>')
            tx, tw = ix + 24 * s, max(40.0, iw - 24 * s)
        elif v == "ticket-notch":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{ih:.1f}" rx="10" fill="none" stroke="{_e(bpal["accent"])}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="6 5"/>')
            tx, tw = ix + 18 * s, max(40.0, iw - 36 * s)
        tz = max(20.0, min(29.0 * s, ih * 0.25))
        t_lines = _wrap(title, max(14, int(tw / (tz * 0.54))), 2)
        bz = max(16.0, min(22.0 * s, ih * 0.17))
        b_lines = _wrap(body_txt, max(18, int(tw / (bz * 0.5))), 2) if body_txt else []
        tag_h = 36 * s if tag else 0.0
        tot_h = tag_h + len(t_lines) * tz * 1.18 + (8 * s + len(b_lines) * bz * 1.32 if b_lines else 0.0)
        cy = iy + max(0.0, (ih - tot_h) * 0.48)
        if tag:
            fz_t = max(13.0, 15.5 * s)
            bw = min(tw * 0.65, len(tag) * fz_t * 0.72 + 24 * s)
            pbg = bpal["fg"] if v == "full-solid" else bpal["accent"]
            parts.append(f'<rect x="{tx:.1f}" y="{cy:.1f}" width="{bw:.1f}" height="{26*s:.1f}" rx="13" fill="{_e(pbg)}"/>')
            parts.append(f'<text x="{tx+bw/2:.1f}" y="{cy+13.5*s:.1f}" font-size="{fz_t:.1f}" font-weight="900" fill="{_e(_auto_ink(pbg))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(tag.upper())}</text>')
            cy += 36 * s
        parts.append(_tspans(t_lines, tx, cy + tz * 0.8, tz * 1.18, tz, bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        cy += len(t_lines) * tz * 1.18 + 8 * s
        if b_lines:
            parts.append(_tspans(b_lines, tx, cy + bz * 0.8, bz * 1.32, bz, bpal["body"], weight=500))

    elif btype in ("rich_bullets", "glossary_rows"):
        hd_svg, cy = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        footer_note = _str(d.get("footerNote"))
        fn_h = 66.0 * s if footer_note else 0.0
        items = _as_items(d.get("items"))[:6]
        row_h = max(32.0, (iy + ih - cy - fn_h) / max(1, len(items)))
        for idx, it in enumerate(items):
            ry = cy + idx * row_h
            col = bpal["accent"] if idx % 3 == 0 else (bpal["fg"] if idx % 3 == 1 else bpal["secondary"])
            if idx > 0 and v in ("hairline-ledger", "dict-headword", "two-col-ledger"):
                parts.append(f'<line x1="{ix:.1f}" y1="{ry:.1f}" x2="{ix+iw:.1f}" y2="{ry:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            mid_y = ry + row_h * 0.42
            if btype == "glossary_rows" and v == "two-col-ledger":
                lw = iw * 0.3
                parts.append(f'<text x="{ix:.1f}" y="{mid_y-2*s:.1f}" font-size="{max(17.0,22*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{t_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{ix+lw:.1f}" y="{mid_y-6*s:.1f}" font-size="{max(17.0,21*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - lw) / (18 * s * 0.51))), 2), ix + lw, mid_y + 20 * s, 23 * s, max(15.0, 18 * s), bpal["body"], weight=500))
            elif v == "tab-cards":
                ch = max(30.0, row_h - 10 * s)
                tw_tab = max(62.0 * s, 56.0)
                parts.append(f'<rect x="{ix:.1f}" y="{ry+3*s:.1f}" width="{iw:.1f}" height="{ch:.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.5"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+3*s:.1f}" width="{tw_tab:.1f}" height="{ch:.1f}" rx="12" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+tw_tab/2:.1f}" y="{ry+3*s+ch/2:.1f}" font-size="{max(15.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                tx = ix + tw_tab + 18 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry+ch*0.42:.1f}" font-size="{max(17.0,21*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - 90 * s) / (17 * s * 0.52))), 1), tx, ry + ch * 0.78, 22 * s, max(14.0, 17 * s), bpal["body"], weight=500))
            else:
                if v == "numbered-circles":
                    r = min(20.0 * s, max(15.0 * s, row_h * 0.2))
                    cc = bpal["accent"] if idx == 0 else (bpal["fg"] if idx == 1 else (bpal["secondary"] if idx == 2 else _mix_hex(bpal["fg"], "#475569", 0.2)))
                    code_txt = it["code"].lstrip("0") or "0"
                    parts.append(f'<circle cx="{ix+r:.1f}" cy="{ry+r+4*s:.1f}" r="{r:.1f}" fill="{_e(cc)}"/>')
                    parts.append(f'<text x="{ix+r:.1f}" y="{ry+r+5*s:.1f}" font-size="{max(14.0,r*0.96):.1f}" font-weight="900" fill="{_e(_auto_ink(cc))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(code_txt)}</text>')
                    tx = ix + r * 2 + 18 * s
                elif v == "accent-dots":
                    r = max(5.5, 7.5 * s)
                    parts.append(f'<circle cx="{ix+r:.1f}" cy="{ry+18*s:.1f}" r="{r:.1f}" fill="{_e(col)}"/>')
                    tx = ix + r * 2 + 16 * s
                elif v == "left-bar-rows":
                    parts.append(f'<rect x="{ix:.1f}" y="{ry+6*s:.1f}" width="{6*s:.1f}" height="{max(22.0,row_h-22*s):.1f}" rx="3" fill="{_e(col)}"/>')
                    tx = ix + 18 * s
                else:
                    parts.append(f'<text x="{ix:.1f}" y="{ry+28*s:.1f}" font-size="{max(18.0,26*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{l_font}">{_e(it["code"])}</text>')
                    tx = ix + 56 * s
                avail_w = max(40.0, ix + iw - tx)
                tz = max(19.0, min(24.0 * s, row_h * 0.28))
                bz = max(16.0, min(20.0 * s, row_h * 0.22))
                ty_t = ry + tz * 1.15
                parts.append(f'<text x="{tx:.1f}" y="{ty_t:.1f}" font-size="{tz:.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                if it["body"]:
                    parts.append(_tspans(_wrap(it["body"], max(16, int(avail_w / (bz * 0.5))), 2), tx, ty_t + bz * 1.42, bz * 1.28, bz, bpal["body"], weight=500))
        if footer_note:
            fy_n = iy + ih - fn_h + 10 * s
            parts.append(f'<line x1="{ix:.1f}" y1="{fy_n:.1f}" x2="{ix+iw:.1f}" y2="{fy_n:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            parts.append(_tspans(_wrap(footer_note, max(20, int(iw / (17 * s * 0.5))), 2), ix, fy_n + 26 * s, 23 * s, max(15.0, 17.5 * s), bpal["muted"], weight=500))

    elif btype == "source_strip":
        lbl = _str(d.get("label"), "SOURCES")
        sources = _as_strings(d.get("sources"), ["Primary Sources"])
        subnote = _str(d.get("subnote"))
        cta = _str(d.get("cta"))
        cy = iy + ih / 2
        if v == "pill-citations":
            fz = max(14.0, min(16.0 * s, ih * 0.34))
            px = ix
            parts.append(f'<text x="{px:.1f}" y="{cy:.1f}" font-size="{fz:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(lbl.upper())}</text>')
            px += len(lbl) * fz * 0.72 + 18 * s
            for src in sources[:4]:
                txt = f"{src[:26]}…" if len(src) > 28 else src
                pw = len(txt) * fz * 0.58 + 24 * s
                if px + pw > ix + iw:
                    break
                ph = min(ih * 0.76, fz * 2.2)
                parts.append(f'<rect x="{px:.1f}" y="{cy-ph/2:.1f}" width="{pw:.1f}" height="{ph:.1f}" rx="{ph/2:.1f}" fill="{_e(bpal["track"])}"/>')
                parts.append(f'<text x="{px+pw/2:.1f}" y="{cy:.1f}" font-size="{fz*0.94:.1f}" font-weight="700" fill="{_e(bpal["body"])}" text-anchor="middle" dominant-baseline="middle">{_e(txt)}</text>')
                px += pw + 10 * s
        elif subnote or cta:
            rows_n = (1 if subnote else 0) + (1 if cta else 0) + 1
            fz = max(16.0, min(19.5 * s, ih / (rows_n * 1.9)))
            gap_r = max(24.0 * s, fz * 1.55)
            tot_h = (rows_n - 1) * gap_r + fz
            ry = iy + max(fz * 0.85, (ih - tot_h) * 0.5 + fz * 0.72)
            src_line = f"{lbl}: {'; '.join(sources)}"
            parts.append(f'<text x="{ix:.1f}" y="{ry:.1f}" font-size="{fz:.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(src_line)}</text>')
            if subnote:
                ry += gap_r
                parts.append(f'<text x="{ix:.1f}" y="{ry:.1f}" font-size="{fz*0.94:.1f}" font-weight="500" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(subnote)}</text>')
            if cta:
                ry += gap_r
                parts.append(f'<text x="{ix:.1f}" y="{ry:.1f}" font-size="{fz*0.98:.1f}" font-weight="800" fill="{_e(bpal["accent"])}" font-family="{l_font}">{_e(cta)}</text>')
        else:
            if v == "ruled-footer":
                parts.append(f'<line x1="{ix:.1f}" y1="{iy+2:.1f}" x2="{ix+iw:.1f}" y2="{iy+2:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            fz = max(14.0, min(18.0 * s, ih * 0.36))
            lines = _wrap(f"{lbl}: {' · '.join(sources)}", max(22, int(iw / (fz * 0.52))), 2)
            parts.append(_tspans(lines, ix, cy + (5 * s if len(lines) == 1 else -5 * s), fz * 1.25, fz, bpal["muted"], weight=700, extra_attrs=f'font-family="{l_font}"'))

    elif btype == "mini_card_stack":
        items = _as_items(d.get("items"))[:4]
        n = max(1, len(items))
        gap_c = max(12.0, 16.0 * s)
        ch = (ih - gap_c * (n - 1)) / n
        is_stripe = v == "left-accent"
        is_dark_t = bool(tokens.get("is_dark", False))
        card_fill = tokens["palette"]["surfaceBg"] if is_dark_t else "#FFFFFF"
        for i, it in enumerate(items):
            cy_c = iy + i * (ch + gap_c)
            col = bpal["series"][i % len(bpal["series"])]
            if not is_dark_t:
                parts.append(f'<rect x="{ix:.1f}" y="{cy_c+4*s:.1f}" width="{iw:.1f}" height="{ch:.1f}" rx="{18*s:.1f}" fill="#0F172A" fill-opacity="0.045"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{cy_c+2*s:.1f}" width="{iw:.1f}" height="{ch:.1f}" rx="{18*s:.1f}" fill="#0F172A" fill-opacity="0.03"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{cy_c:.1f}" width="{iw:.1f}" height="{ch:.1f}" rx="{18*s:.1f}" fill="{_e(card_fill)}" stroke="{_e(tokens["palette"]["surfaceBorder"])}" stroke-width="1.3"/>')
            if is_stripe:
                parts.append(f'<rect x="{ix:.1f}" y="{cy_c:.1f}" width="{7*s:.1f}" height="{ch:.1f}" rx="3.5" fill="{_e(col)}"/>')
            px_c = ix + (26 * s if is_stripe else 24 * s)
            pw_c = iw - (46 * s if is_stripe else 44 * s)
            kz = max(14.0, 17.0 * s)
            bz = max(19.0, min(23.0 * s, ch * 0.19))
            b_lines = _wrap(it["body"], max(12, int(pw_c / (bz * 0.52))), 3)
            stk_h = kz + 14 * s + len(b_lines) * bz * 1.28
            top_c = cy_c + max(18 * s, (ch - stk_h) * 0.5)
            parts.append(f'<text x="{px_c:.1f}" y="{top_c+kz*0.85:.1f}" font-size="{kz:.1f}" font-weight="800" fill="{_e(bpal["accent"])}" letter-spacing="1.2" font-family="{l_font}">{_e(it["title"].upper())}</text>')
            parts.append(_tspans(b_lines, px_c, top_c + kz + 14 * s + bz * 0.8, bz * 1.28, bz, bpal["fg"], weight=800, extra_attrs=f'font-family="{t_font}"'))

    elif btype == "data_table":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        cols = _as_strings(d.get("columns"), ["Metric", "Before", "Now", "Shift"])[:4]
        items = _as_items(d.get("items"))[:6]
        rem_h = max(90.0, iy + ih - next_y)
        head_h = min(54.0 * s, rem_h * 0.2)
        rh = max(46.0, (rem_h - head_h) / max(1, len(items)))
        cw = iw / max(1, len(cols))
        first_w = iw * 0.32 if len(cols) == 4 else cw
        other_w = (iw - first_w) / 3.0 if len(cols) == 4 else cw
        parts.append(f'<rect x="{ix:.1f}" y="{next_y:.1f}" width="{iw:.1f}" height="{head_h:.1f}" rx="10" fill="{_e(bpal["fg"])}"/>')
        for i, c in enumerate(cols):
            tx = ix + 18 * s if i == 0 else ix + first_w + (i - 1) * other_w + other_w / 2
            anc = "start" if i == 0 else "middle"
            parts.append(f'<text x="{tx:.1f}" y="{next_y+head_h*0.53:.1f}" font-size="{max(15.0,17.5*s):.1f}" font-weight="800" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="{anc}" dominant-baseline="middle" letter-spacing="1.0" font-family="{l_font}">{_e(c.upper())}</text>')
        for r_i, it in enumerate(items):
            ry = next_y + head_h + r_i * rh
            if v == "striped-cards" or (v != "ledger-ruled" and r_i % 2 == 0):
                parts.append(f'<rect x="{ix:.1f}" y="{ry+4*s:.1f}" width="{iw:.1f}" height="{max(30.0,rh-8*s):.1f}" rx="10" fill="{_e(bpal["track"])}" fill-opacity="0.48"/>')
            else:
                parts.append(f'<line x1="{ix:.1f}" y1="{ry+rh:.1f}" x2="{ix+iw:.1f}" y2="{ry+rh:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            vals = [it["title"]] + [x.strip() for x in it["body"].split("|")]
            for c_i in range(len(cols)):
                val = vals[c_i] if c_i < len(vals) else (it["code"] if c_i == len(cols) - 1 else "—")
                tx = ix + 18 * s if c_i == 0 else ix + first_w + (c_i - 1) * other_w + other_w / 2
                anc = "start" if c_i == 0 else "middle"
                if c_i == len(cols) - 1:
                    pw = min(other_w - 14 * s, max(96.0 * s, len(val) * 10.5 * s + 26 * s))
                    ph = min(38.0 * s, rh * 0.52)
                    parts.append(f'<rect x="{tx-pw/2:.1f}" y="{ry+rh/2-ph/2:.1f}" width="{pw:.1f}" height="{ph:.1f}" rx="{ph/2:.1f}" fill="{_e(_mix_hex(bpal["accent"], ref_bg, 0.86))}"/>')
                    parts.append(f'<text x="{tx:.1f}" y="{ry+rh*0.52:.1f}" font-size="{max(15.0,18.5*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(val[:16])}</text>')
                else:
                    fw_c = "800" if c_i == 0 else "600"
                    fc_c = bpal["fg"] if c_i == 0 else bpal["body"]
                    fz_c = max(17.0, (21.0 if c_i == 0 else 20.0) * s)
                    ff_c = t_font if c_i == 0 else l_font
                    parts.append(f'<text x="{tx:.1f}" y="{ry+rh*0.52:.1f}" font-size="{fz_c:.1f}" font-weight="{fw_c}" fill="{_e(fc_c)}" text-anchor="{anc}" dominant-baseline="middle" font-family="{ff_c}">{_e(val[:22])}</text>')

    elif btype == "footnote_key":
        items = _as_items(d.get("items"))[:4]
        cw = iw / max(1, len(items))
        for i, it in enumerate(items):
            col = bpal["series"][i % len(bpal["series"])]
            bx, cy_f = ix + i * cw, iy + ih / 2
            parts.append(f'<rect x="{bx:.1f}" y="{cy_f-7*s:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{bx+20*s:.1f}" y="{cy_f:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" dominant-baseline="middle">{_e(it["title"][:18])}</text>')

    return parts, defs
