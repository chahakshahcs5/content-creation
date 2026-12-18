"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


from .shared import _e
from .masthead import _render_masthead_keyword_art
from .monograph import _render_monograph_keyword_art
from .blueprint import _render_blueprint_keyword_art

def render_cover_abstract_art(
    *,
    slug: str = "explainer",
    composition: str = "hero-editorial",
    variant: str = "classic",
    x: float,
    y: float,
    w: float,
    h: float,
    pal: Dict[str, str],
    s: float,
    opacity: float = 1.0,
) -> str:
    """Pure vector keyword-authentic emblems for covers (zero data tables or crowded bullet boxes)."""
    cx = x + w * 0.5
    cy = y + h * 0.5
    bw = max(60.0, min(w * 0.88, 520.0 * s))
    bh = max(60.0, min(h * 0.88, 340.0 * s))
    bx = cx - bw * 0.5
    by = cy - bh * 0.5
    u = min(bw, bh)
    gold = pal.get("gold", pal["accent"])
    shapes: List[str] = []

    def rc(rx: float, ry: float, rw: float, rh: float, fill: str = "", stroke: str = "", sw: float = 2.0, r: int = 12, op: float = 1.0) -> str:
        fc = fill or pal["surfaceBg"]
        sc = stroke if stroke else pal["surfaceBorder"]
        s_attr = 'stroke="none" stroke-width="0"' if sc == "none" else f'stroke="{_e(sc)}" stroke-width="{sw}"'
        return f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{max(1.0, rw):.1f}" height="{max(1.0, rh):.1f}" rx="{r}" fill="{_e(fc)}" fill-opacity="{op}" {s_attr}/>'

    def cr(ccx: float, ccy: float, rad: float, fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        f_attr = 'fill="none" fill-opacity="1"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<circle cx="{ccx:.1f}" cy="{ccy:.1f}" r="{max(1.0, rad):.1f}" {f_attr} {s_attr}/>'

    def ln(x1: float, y1: float, x2: float, y2: float, stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"{d_attr}/>'

    def gl(txt_str: str, tx: float, ty: float, sz: float, fill: str = "", op: float = 1.0, serif: bool = False) -> str:
        fc = fill or pal["accent"]
        ff = "Georgia, serif" if serif else "Segoe UI, sans-serif"
        return f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{sz:.1f}" font-weight="900" fill="{_e(fc)}" fill-opacity="{op}" text-anchor="middle" font-family="{ff}">{_e(txt_str)}</text>'

    def pg(pts: List[tuple], fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        p_str = " ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
        f_attr = 'fill="none"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<polygon points="{p_str}" {f_attr} {s_attr} stroke-linejoin="round"/>'

    def pl(pts: List[tuple], stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        p_str = " ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<polyline points="{p_str}" fill="none" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{d_attr}/>'

    if variant != "classic":
        ctx = {"cx": cx, "cy": cy, "bw": bw, "bh": bh, "bx": bx, "by": by, "u": u, "s": s, "pal": pal, "gold": gold, "rc": rc, "cr": cr, "ln": ln, "gl": gl, "pg": pg, "pl": pl}
        alt_shapes = (
            _render_masthead_keyword_art(slug, ctx)
            if variant == "masthead"
            else (_render_monograph_keyword_art(slug, ctx) if variant == "monograph" else _render_blueprint_keyword_art(slug, ctx))
        )
        inner = "".join(alt_shapes)
        return f'<g opacity="{opacity:.2f}">{inner}</g>' if opacity < 1.0 else inner

    def cr(ccx: float, ccy: float, rad: float, fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        f_attr = 'fill="none" fill-opacity="1"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<circle cx="{ccx:.1f}" cy="{ccy:.1f}" r="{rad:.1f}" {f_attr} {s_attr}/>'

    def ln(x1: float, y1: float, x2: float, y2: float, stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"{d_attr}/>'

    def gl(txt_str: str, tx: float, ty: float, sz: float, fill: str = "", op: float = 1.0, serif: bool = False) -> str:
        fc = fill or pal["accent"]
        ff = "Georgia, serif" if serif else "Segoe UI, sans-serif"
        return f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{sz:.1f}" font-weight="900" fill="{_e(fc)}" fill-opacity="{op}" text-anchor="middle" font-family="{ff}">{_e(txt_str)}</text>'

    if slug == "explainer":
        for i in range(3):
            px, py, pw, ph = bx + i * bw * 0.08, by + i * bh * 0.09, bw * 0.78, bh * 0.78
            is_f = i == 2
            sheet_stroke = pal["accent"] if is_f else (gold if i == 1 else pal["secondary"])
            shapes.append(rc(px, py, pw, ph, pal["surfaceBg"] if is_f else pal.get("canvasBgAlt", pal["surfaceBg"]), sheet_stroke, 2.6 if is_f else 2.0, 16, 0.97 if is_f else 0.78))
            if is_f:
                shapes.append(rc(px + pw - 22 * s, py + 22 * s, 32 * s, 42 * s, pal["accent"], "none", 0, 8, 0.96))
                shapes.append(rc(px + pw - 22 * s, py + 72 * s, 32 * s, 34 * s, gold, "none", 0, 8, 0.94))
                shapes.append(rc(px + 24 * s, py + 28 * s, pw * 0.44, 12 * s, pal["accent"], "none", 0, 6, 0.9))
                shapes.append(rc(px + 24 * s + pw * 0.48, py + 28 * s, pw * 0.2, 12 * s, gold, "none", 0, 6, 0.88))
                shapes.append(rc(px + 24 * s, py + 56 * s, pw * 0.68, 9 * s, pal["hairline"], "none", 0, 4, 0.9))
                shapes.append(rc(px + 24 * s, py + 76 * s, pw * 0.56, 9 * s, pal["secondary"], "none", 0, 4, 0.72))
    elif slug == "what-is-this":
        k, m = bw * 0.12, bh * 0.16
        pa = f'fill="none" stroke="{_e(pal["accent"])}" stroke-width="{6*s:.1f}" stroke-linecap="round" stroke-linejoin="round"'
        shapes.append(f'<polyline points="{bx + k*1.5:.1f},{by + m:.1f} {bx + k*0.5:.1f},{by + m:.1f} {bx + k*0.5:.1f},{by + bh - m:.1f} {bx + k*1.5:.1f},{by + bh - m:.1f}" {pa}/>')
        shapes.append(f'<polyline points="{bx + bw - k*1.5:.1f},{by + m:.1f} {bx + bw - k*0.5:.1f},{by + m:.1f} {bx + bw - k*0.5:.1f},{by + bh - m:.1f} {bx + bw - k*1.5:.1f},{by + bh - m:.1f}" {pa}/>')
        shapes.append(cr(cx, cy - u * 0.08, u * 0.22, pal["secondary"], "none", 0, 0.22))
        shapes.append(cr(cx, cy - u * 0.08, u * 0.11, pal["accent"], "none", 0, 0.92))
        shapes.append(rc(cx - bw * 0.24, cy + u * 0.24, bw * 0.48, 8 * s, pal["inkStrong"], "none", 0, 4, 0.75))
    elif slug == "how-it-works":
        r = u * 0.13
        xs = (bx + bw * 0.16, cx, bx + bw * 0.84)
        shapes.append(ln(xs[0], cy, xs[2], cy, pal["secondary"], 4 * s, 0.45, "8 8"))
        for i, nx in enumerate(xs):
            col = pal["accent"] if i == 1 else (gold if i == 2 else pal["secondary"])
            shapes.append(cr(nx, cy, r * 1.42, col, "none", 0, 0.16))
            shapes.append(cr(nx, cy, r, pal["accent"] if i == 1 else pal["surfaceBg"], col, 3 * s, 1))
            shapes.append(cr(nx, cy, r * 0.38, "#FFFFFF" if i == 1 else col, "none", 0, 0.95))
    elif slug == "simplified":
        for idx, wf in enumerate((0.86, 0.62, 0.38)):
            rw, ry = bw * wf, by + bh * (0.14 + idx * 0.22)
            shapes.append(rc(cx - rw / 2, ry, rw, 20 * s, pal["accent"] if idx == 2 else pal["secondary"], "none", 0, 10, 0.28 + idx * 0.28))
        shapes.append(cr(cx, by + bh * 0.84, 16 * s, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        pw, ph, top = bw * 0.42, bh * 0.72, by + bh * 0.14
        shapes.append(rc(cx - pw - 4 * s, top, pw, ph, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.92))
        shapes.append(rc(cx + 4 * s, top, pw, ph, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.92))
        shapes.append(ln(cx, top - 6 * s, cx, top + ph + 6 * s, pal["accent"], 3 * s, 0.8))
        for f in (0.24, 0.42, 0.6):
            shapes.append(ln(cx - pw + 18 * s, top + ph * f, cx - 18 * s, top + ph * f, pal["ink"], 3 * s, 0.3))
            shapes.append(ln(cx + 18 * s, top + ph * f, cx + pw - 18 * s, top + ph * f, pal["ink"], 3 * s, 0.3))
    elif slug == "glossary":
        for i in range(3):
            ry, rw = by + bh * (0.16 + i * 0.24), bw * 0.84
            shapes.append(rc(cx - rw / 2, ry, rw, bh * 0.18, pal["surfaceBg"], pal["surfaceBorder"], 1.5, 10, 0.94))
            shapes.append(rc(cx + rw / 2 - 46 * s, ry + 6 * s, 38 * s, bh * 0.18 - 12 * s, pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold), "none", 0, 6, 0.88))
            shapes.append(ln(cx - rw / 2 + 18 * s, ry + bh * 0.09, cx + rw * 0.16, ry + bh * 0.09, pal["ink"], 4 * s, 0.35))
    elif slug == "faq":
        cw, ch = bw * 0.58, bh * 0.46
        shapes.append(rc(bx + bw * 0.06, by + bh * 0.1, cw, ch, pal["accent"], "none", 0, 18, 0.92))
        shapes.append(gl("?", bx + bw * 0.06 + cw * 0.5, by + bh * 0.1 + ch * 0.7, ch * 0.68, "#FFFFFF", 0.96))
        shapes.append(rc(bx + bw * 0.36, by + bh * 0.46, cw, ch, pal["surfaceBg"], pal["secondary"], 2.5, 18, 0.96))
        shapes.append(ln(bx + bw * 0.44, by + bh * 0.65, bx + bw * 0.84, by + bh * 0.65, pal["secondary"], 5 * s, 0.8))
        shapes.append(ln(bx + bw * 0.44, by + bh * 0.76, bx + bw * 0.72, by + bh * 0.76, pal["ink"], 4 * s, 0.35))
    elif slug == "cheat-sheet":
        shapes.append(f'<rect x="{bx + 12*s:.1f}" y="{by + 12*s:.1f}" width="{bw - 24*s:.1f}" height="{bh - 24*s:.1f}" rx="16" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.9" stroke="{_e(pal["accent"])}" stroke-width="2.2" stroke-dasharray="10 6"/>')
        cw, ch = (bw - 64 * s) * 0.5, (bh - 64 * s) * 0.5
        for i in range(4):
            qx, qy = bx + 26 * s + (i % 2) * (cw + 12 * s), by + 26 * s + (i // 2) * (ch + 12 * s)
            shapes.append(rc(qx, qy, cw, ch, pal["accent"] if i == 0 else pal.get("canvasBgAlt", pal["surfaceBg"]), pal["surfaceBorder"], 1.4, 10, 0.86 if i == 0 else 0.9))
    elif slug == "data":
        base_y, left_x = by + bh * 0.84, bx + bw * 0.12
        b_w = (bw * 0.72) / 5.4
        gap_x = b_w * 0.42
        shapes.append(ln(left_x, by + bh * 0.16, left_x, base_y, pal["ink"], 3 * s, 0.45))
        shapes.append(ln(left_x, base_y, bx + bw * 0.88, base_y, pal["ink"], 3 * s, 0.45))
        for idx, hf in enumerate((0.36, 0.62, 0.88, 0.54)):
            bar_h = bh * 0.62 * hf
            rx = left_x + 20 * s + idx * (b_w + gap_x)
            shapes.append(rc(rx, base_y - bar_h, b_w, bar_h, pal["accent"] if idx == 2 else pal["secondary"], "none", 0, 8, 0.94 if idx == 2 else 0.65))
    elif slug == "statistics":
        cols, rows = 5, 3
        cell = min((bw * 0.78) / cols, (bh * 0.78) / rows) * 0.74
        gap = cell * 0.35
        gx0, gy0 = cx - (cols * cell + (cols - 1) * gap) * 0.5, cy - (rows * cell + (rows - 1) * gap) * 0.5
        k = 0
        for r in range(rows):
            for c in range(cols):
                hit = k < 9
                shapes.append(rc(gx0 + c * (cell + gap), gy0 + r * (cell + gap), cell, cell, (pal["accent"] if k < 5 else pal["secondary"]) if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.4, 8, 0.9 if hit else 0.85))
                k += 1
    elif slug == "analytical":
        shapes.append(ln(cx, by + 12 * s, cx, by + bh - 12 * s, pal["accent"], 2 * s, 0.35, "6 6"))
        shapes.append(ln(bx + 16 * s, cy, bx + bw - 16 * s, cy, pal["accent"], 2 * s, 0.35, "6 6"))
        lx, rx = bx + bw * 0.18, bx + bw * 0.82
        for idx, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx, cy, rx, ty, pal["accent"] if idx == 0 else pal["secondary"], 3.5 * s, 0.75))
            shapes.append(cr(rx, ty, 11 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 0.92))
        shapes.append(cr(lx, cy, 18 * s, pal["accent"], pal["surfaceBg"], 3 * s, 1))
    elif slug == "facts":
        shapes.append(cr(cx, cy, u * 0.42, pal["secondary"], "none", 0, 0.14))
        shapes.append(cr(cx, cy, u * 0.33, pal["surfaceBg"], pal["secondary"], 3.5 * s, 0.96))
        shapes.append(f'<polyline points="{cx - u*0.14:.1f},{cy + u*0.01:.1f} {cx - u*0.03:.1f},{cy + u*0.13:.1f} {cx + u*0.16:.1f},{cy - u*0.12:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{7.5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "myth-vs-fact":
        cw, ch = (bw - 28 * s) * 0.48, bh * 0.68
        ty, lx, rx = cy - ch * 0.5, cx - cw - 12 * s, cx + 12 * s
        shapes.append(rc(lx, ty, cw, ch, "#DC2626", "none", 0, 16, 0.16))
        shapes.append(ln(lx + cw * 0.32, ty + ch * 0.32, lx + cw * 0.68, ty + ch * 0.68, "#DC2626", 6 * s, 0.85))
        shapes.append(ln(lx + cw * 0.68, ty + ch * 0.32, lx + cw * 0.32, ty + ch * 0.68, "#DC2626", 6 * s, 0.85))
        shapes.append(rc(rx, ty, cw, ch, "#059669", "none", 0, 16, 0.22))
        shapes.append(f'<polyline points="{rx + cw*0.28:.1f},{cy + 2*s:.1f} {rx + cw*0.44:.1f},{cy + 18*s:.1f} {rx + cw*0.74:.1f},{cy - 18*s:.1f}" fill="none" stroke="#059669" stroke-width="{6.5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "fact-check":
        shapes.append(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.72, 44 * s, pal["surfaceBg"], pal["surfaceBorder"], 2, 12, 0.92))
        shapes.append(cr(cx - bw * 0.06, cy, u * 0.3, pal["accent"], "none", 0, 0.14))
        shapes.append(cr(cx - bw * 0.06, cy, u * 0.3, "none", pal["accent"], 5 * s, 0.95))
        shapes.append(ln(cx - bw * 0.06 + u * 0.21, cy + u * 0.21, cx + u * 0.34, cy + u * 0.42, pal["accent"], 9 * s, 0.95))
    elif slug == "one-number-decoded":
        px, d = cx - bw * 0.06, u * 0.32
        shapes.append(ln(bx + 14 * s, cy, px - d * 0.5, cy, pal["accent"], 6 * s, 0.9))
        shapes.append(f'<polygon points="{px:.1f},{cy - d:.1f} {px + d*0.85:.1f},{cy + d*0.65:.1f} {px - d*0.85:.1f},{cy + d*0.65:.1f}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.92" stroke="{_e(pal["accent"])}" stroke-width="{3*s:.1f}"/>')
        for idx, dy in enumerate((-0.28, 0.0, 0.28)):
            shapes.append(ln(px + d * 0.45, cy + dy * d * 0.4, bx + bw - 16 * s, cy + dy * bh * 0.88, pal["accent"] if idx == 0 else (pal["secondary"] if idx == 1 else gold), 4.5 * s, 0.9))
    elif slug == "paradox":
        aw, ah, y_top, y_bot = bw * 0.64, 28 * s, cy - bh * 0.2, cy + bh * 0.2
        shapes.append(ln(cx - aw * 0.45, y_top, cx + aw * 0.45, y_top, pal["accent"], ah * 0.45, 0.9))
        shapes.append(f'<polygon points="{cx - aw*0.55:.1f},{y_top:.1f} {cx - aw*0.32:.1f},{y_top - 22*s:.1f} {cx - aw*0.32:.1f},{y_top + 22*s:.1f}" fill="{_e(pal["accent"])}"/>')
        shapes.append(ln(cx - aw * 0.45, y_bot, cx + aw * 0.45, y_bot, pal["secondary"], ah * 0.45, 0.9))
        shapes.append(f'<polygon points="{cx + aw*0.55:.1f},{y_bot:.1f} {cx + aw*0.32:.1f},{y_bot - 22*s:.1f} {cx + aw*0.32:.1f},{y_bot + 22*s:.1f}" fill="{_e(pal["secondary"])}"/>')
        shapes.append(ln(cx, by + bh * 0.14, cx, by + bh * 0.86, pal["hairline"], 2 * s, 0.65, "6 6"))
    elif slug == "ranking-top-n":
        pw, gap = bw * 0.24, bw * 0.04
        sx, base_y = cx - (pw * 3 + gap * 2) * 0.5, by + bh * 0.86
        for i, (hf, col, op) in enumerate(((0.52, pal["secondary"], 0.72), (0.78, pal["accent"], 0.96), (0.38, pal["surfaceBg"], 0.94))):
            ph, px = bh * hf, sx + i * (pw + gap)
            shapes.append(rc(px, base_y - ph, pw, ph, col, pal["surfaceBorder"], 1.8, 12, op))
            if i == 1:
                shapes.append(cr(px + pw * 0.5, base_y - ph - 22 * s, 11 * s, gold, "none", 0, 0.96))
    elif slug == "comparison":
        cw, ch, top = bw * 0.36, bh * 0.68, by + bh * 0.22
        shapes.append(rc(cx - cw - 16 * s, top, cw, ch, pal["surfaceBg"], pal["accent"], 2.5, 14, 0.95))
        shapes.append(rc(cx + 16 * s, top, cw, ch, pal["surfaceBg"], pal["secondary"], 2.5, 14, 0.95))
        shapes.append(ln(cx - cw * 0.7, top - 16 * s, cx + cw * 0.7, top - 16 * s, pal["inkStrong"], 4 * s, 0.75))
        shapes.append(cr(cx, top - 16 * s, 8 * s, gold, "none", 0, 1))
        shapes.append(rc(cx - cw - 2 * s, top + 20 * s, cw - 28 * s, 10 * s, pal["accent"], "none", 0, 5, 0.85))
        shapes.append(rc(cx + 30 * s, top + 20 * s, cw - 28 * s, 10 * s, pal["secondary"], "none", 0, 5, 0.85))
    elif slug == "timeline":
        x1, x2 = bx + bw * 0.14, bx + bw * 0.86
        shapes.append(ln(x1, cy, x2, cy, pal["accent"], 4 * s, 0.85))
        for idx, f in enumerate((0.0, 0.33, 0.66, 1.0)):
            mx = x1 + (x2 - x1) * f
            up = idx % 2 == 0
            ty = cy - 42 * s if up else cy + 42 * s
            shapes.append(ln(mx, cy, mx, ty, pal["secondary"], 2.5 * s, 0.6))
            shapes.append(rc(mx - 28 * s, ty - 18 * s if up else ty + 4 * s, 56 * s, 14 * s, pal["accent"] if idx == 3 else pal["surfaceBg"], pal["surfaceBorder"], 1.4, 7, 0.92))
            shapes.append(cr(mx, cy, 13 * s if idx == 3 else 9 * s, pal["accent"] if idx == 3 else pal["secondary"], pal["surfaceBg"], 2.5 * s, 1))
    elif slug == "before-after":
        cw, ch, ty = bw * 0.32, bh * 0.62, cy - (bh * 0.62) * 0.5
        shapes.append(f'<rect x="{bx + bw*0.08:.1f}" y="{ty:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="none" stroke="{_e(pal["muted"])}" stroke-width="2.5" stroke-dasharray="9 6"/>')
        shapes.append(ln(cx - 24 * s, cy, cx + 22 * s, cy, pal["accent"], 5 * s, 0.95))
        shapes.append(f'<polyline points="{cx + 10*s:.1f},{cy - 12*s:.1f} {cx + 24*s:.1f},{cy:.1f} {cx + 10*s:.1f},{cy + 12*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        shapes.append(rc(bx + bw * 0.6, ty, cw, ch, pal["accent"], "none", 0, 14, 0.9))
    elif slug == "then-vs-now":
        base_y, lx, rx, cw = by + bh * 0.84, bx + bw * 0.18, bx + bw * 0.62, bw * 0.22
        shapes.append(rc(lx, base_y - bh * 0.26, cw, bh * 0.26, pal["surfaceBg"], pal["surfaceBorder"], 2, 10, 0.88))
        shapes.append(rc(rx, base_y - bh * 0.72, cw, bh * 0.72, pal["accent"], "none", 0, 10, 0.92))
        shapes.append(ln(lx + cw * 0.5, base_y - bh * 0.34, rx + cw * 0.5, base_y - bh * 0.78, gold, 4.5 * s, 0.95))
        shapes.append(cr(rx + cw * 0.5, base_y - bh * 0.78, 9 * s, gold, "none", 0, 1))
    elif slug == "roadmap":
        x1, y1, x2, y2 = bx + bw * 0.12, by + bh * 0.78, bx + bw * 0.88, by + bh * 0.22
        shapes.append(f'<path d="M{x1:.1f} {y1:.1f} C{bx + bw*0.44:.1f} {y1:.1f} {bx + bw*0.56:.1f} {y2:.1f} {x2:.1f} {y2:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{5.5*s:.1f}" stroke-linecap="round"/>')
        for px, py, r, col in ((x1, y1, 10 * s, pal["secondary"]), (cx, cy, 14 * s, pal["accent"]), (x2, y2, 16 * s, gold)):
            shapes.append(cr(px, py, r * 1.6, col, "none", 0, 0.2))
            shapes.append(cr(px, py, r, col, "none", 0, 1))
    elif slug == "state-of-play":
        for idx, f in enumerate((0.44, 0.3, 0.16)):
            shapes.append(cr(cx, cy, u * f, "none", pal["secondary"] if idx == 0 else pal["accent"], 2 * s, 0.28 + idx * 0.2))
        shapes.append(ln(cx, cy, cx + u * 0.32, cy - u * 0.26, pal["secondary"], 4 * s, 0.9))
        shapes.append(cr(cx, cy, 10 * s, pal["accent"], "#FFFFFF", 2 * s, 1))
    elif slug == "insights":
        for i in range(3):
            ox, hh = bx + bw * (0.2 + i * 0.22), bh * 0.28
            shapes.append(f'<polyline points="{ox:.1f},{cy - hh:.1f} {ox + bw*0.16:.1f},{cy:.1f} {ox:.1f},{cy + hh:.1f}" fill="none" stroke="{_e(pal["accent"] if i == 2 else pal["secondary"])}" stroke-width="{6*s:.1f}" stroke-opacity="{0.4 + i*0.28:.2f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "why-it-matters":
        for i, f in enumerate((0.42, 0.28, 0.16)):
            shapes.append(cr(cx, cy, u * f, pal["accent"] if i == 2 else "none", pal["accent"], 2.5 * s, 0.95 if i == 2 else 0.25 + i * 0.22))
    elif slug == "winners-losers":
        uw, uh, lx, rx = bw * 0.28, bh * 0.56, cx - bw * 0.24, cx + bw * 0.24
        shapes.append(f'<polygon points="{lx:.1f},{cy - uh*0.55:.1f} {lx + uw*0.5:.1f},{cy + uh*0.35:.1f} {lx - uw*0.5:.1f},{cy + uh*0.35:.1f}" fill="#059669" fill-opacity="0.88"/>')
        shapes.append(f'<polygon points="{rx - uw*0.5:.1f},{cy - uh*0.35:.1f} {rx + uw*0.5:.1f},{cy - uh*0.35:.1f} {rx:.1f},{cy + uh*0.55:.1f}" fill="#DC2626" fill-opacity="0.72"/>')
        shapes.append(ln(cx - bw * 0.4, cy + 4 * s, cx + bw * 0.4, cy - 4 * s, pal["inkStrong"], 3.5 * s, 0.55))
    elif slug == "case-study":
        fw, fh = bw * 0.82, bh * 0.72
        fx, fy = cx - fw * 0.5, cy - fh * 0.5 + 10 * s
        shapes.append(f'<path d="M{fx:.1f} {fy + 16*s:.1f} L{fx:.1f} {fy - 14*s:.1f} L{fx + fw*0.32:.1f} {fy - 14*s:.1f} L{fx + fw*0.4:.1f} {fy:.1f} L{fx + fw:.1f} {fy:.1f} L{fx + fw:.1f} {fy + fh:.1f} L{fx:.1f} {fy + fh:.1f} Z" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.95" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
        shapes.append(rc(fx + 22 * s, fy + 24 * s, fw * 0.35, 10 * s, pal["accent"], "none", 0, 5, 0.9))
        shapes.append(ln(fx + 22 * s, fy + 56 * s, fx + fw * 0.76, fy + 56 * s, pal["ink"], 4 * s, 0.3))
        shapes.append(ln(fx + 22 * s, fy + 78 * s, fx + fw * 0.58, fy + 78 * s, pal["ink"], 4 * s, 0.22))
    elif slug == "profile":
        pw, ph = bw * 0.58, bh * 0.84
        shapes.append(rc(cx - pw * 0.5, cy - ph * 0.5, pw, ph, pal["surfaceBg"], pal["accent"], 2.5, 16, 0.95))
        shapes.append(cr(cx, cy - ph * 0.14, u * 0.15, pal["accent"], "none", 0, 0.88))
        shapes.append(f'<path d="M{cx - pw*0.28:.1f} {cy + ph*0.28:.1f} A{pw*0.28:.1f} {ph*0.22:.1f} 0 0 1 {cx + pw*0.28:.1f} {cy + ph*0.28:.1f} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.72"/>')
    elif slug == "quote":
        shapes.append(gl("“", cx - bw * 0.16, cy + u * 0.18, u * 0.82, pal["accent"], 0.85, True))
        shapes.append(ln(cx - bw * 0.1, cy + u * 0.28, cx + bw * 0.32, cy + u * 0.28, pal["inkStrong"], 5 * s, 0.65))
        shapes.append(ln(cx - bw * 0.1, cy + u * 0.38, cx + bw * 0.18, cy + u * 0.38, gold, 4 * s, 0.85))
    elif slug == "counterpoint":
        for i, f in enumerate((0.24, 0.42, 0.6, 0.78)):
            shapes.append(rc(bx + bw * 0.12, by + bh * f - 7 * s, bw * 0.76, 14 * s, pal["surfaceBg"] if i % 2 == 0 else pal["secondary"], pal["surfaceBorder"], 1.2, 7, 0.82))
        shapes.append(ln(cx + bw * 0.22, by + bh * 0.1, cx - bw * 0.22, by + bh * 0.9, pal["accent"], 10 * s, 0.96))
    elif slug == "deep-dive":
        for i, f in enumerate((0.18, 0.38, 0.58, 0.78)):
            shapes.append(rc(bx + bw * (0.06 + i * 0.05), by + bh * f - 14 * s, bw * (0.88 - i * 0.1), 28 * s, pal["accent"], "none", 0, 12, 0.24 + i * 0.22))
    elif slug == "policy-primer":
        cw, fx, top, base = bw * 0.78, cx - (bw * 0.78) * 0.5, by + bh * 0.12, by + bh * 0.84
        shapes.append(f'<polygon points="{cx:.1f},{top:.1f} {fx + cw:.1f},{top + bh*0.22:.1f} {fx:.1f},{top + bh*0.22:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.85"/>')
        for xf in (0.16, 0.45, 0.74):
            shapes.append(rc(fx + cw * xf, top + bh * 0.24, cw * 0.1, bh * 0.44, pal["surfaceBg"], pal["accent"], 2, 4, 0.94))
        shapes.append(rc(fx, base - 14 * s, cw, 18 * s, pal["secondary"], "none", 0, 6, 0.88))
    elif slug == "budget-breakdown":
        gap = 8 * s
        left_w, right_w = bw * 0.5 - gap, bw * 0.5
        shapes.append(rc(bx, by + 10 * s, left_w, bh - 20 * s, pal["accent"], "none", 0, 12, 0.88))
        shapes.append(rc(bx + left_w + gap, by + 10 * s, right_w, (bh - 20 * s) * 0.48 - gap, pal["secondary"], "none", 0, 12, 0.82))
        y_low, h_low = by + 10 * s + (bh - 20 * s) * 0.48, (bh - 20 * s) * 0.52
        shapes.append(rc(bx + left_w + gap, y_low, right_w * 0.55 - gap, h_low, gold, "none", 0, 12, 0.88))
        shapes.append(rc(bx + left_w + gap + right_w * 0.55, y_low, right_w * 0.45, h_low, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 12, 0.95))
    elif slug == "cost-of-x":
        tw, th = bw * 0.56, bh * 0.82
        tx, ty, chm = cx - tw * 0.5, cy - th * 0.5, 28 * s
        shapes.append(f'<polygon points="{tx + chm:.1f},{ty:.1f} {tx + tw - chm:.1f},{ty:.1f} {tx + tw:.1f},{ty + chm:.1f} {tx + tw:.1f},{ty + th:.1f} {tx:.1f},{ty + th:.1f} {tx:.1f},{ty + chm:.1f}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.96" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
        shapes.append(cr(cx, ty + 28 * s, 9 * s, pal["canvasBg"], pal["accent"], 2.5 * s, 1))
        for i, f in enumerate((0.44, 0.62, 0.78)):
            shapes.append(rc(tx + 22 * s, ty + th * f, tw - 44 * s, 12 * s, pal["accent"] if i == 2 else pal["secondary"], "none", 0, 6, 0.9 if i == 2 else 0.45))
    elif slug == "checklist":
        cw, ch = bw * 0.64, bh * 0.84
        fx, fy = cx - cw * 0.5, cy - ch * 0.5 + 8 * s
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["surfaceBorder"], 2, 16, 0.95))
        shapes.append(rc(cx - cw * 0.24, fy - 12 * s, cw * 0.48, 22 * s, pal["accent"], "none", 0, 10, 0.95))
        for idx, f in enumerate((0.26, 0.5, 0.74)):
            ry = fy + ch * f
            shapes.append(rc(fx + 20 * s, ry - 11 * s, 22 * s, 22 * s, pal["secondary"] if idx < 2 else "none", pal["secondary"], 2.2, 6, 0.92 if idx < 2 else 1.0))
            shapes.append(ln(fx + 54 * s, ry, fx + cw - 22 * s, ry, pal["ink"], 4 * s, 0.42 if idx < 2 else 0.22))
    elif slug == "map":
        mw, mh = bw * 0.8, bh * 0.76
        mx, my = cx - mw * 0.5, cy - mh * 0.5
        shapes.append(rc(mx, my, mw, mh, pal["surfaceBg"], pal["secondary"], 2.2, 18, 0.94))
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{mw*0.38:.1f}" ry="{mh*0.22:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        p1x, p1y, p2x, p2y, p3x, p3y = mx + mw * 0.22, my + mh * 0.66, cx, my + mh * 0.34, mx + mw * 0.78, my + mh * 0.54
        shapes.append(f'<path d="M{p1x:.1f} {p1y:.1f} Q{cx:.1f} {my:.1f} {p3x:.1f} {p3y:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="3" stroke-dasharray="6 5"/>')
        for px0, py0, col in ((p1x, p1y, pal["secondary"]), (p2x, p2y, pal["accent"]), (p3x, p3y, gold)):
            shapes.append(cr(px0, py0, 14 * s, col, "none", 0, 0.22))
            shapes.append(cr(px0, py0, 8 * s, col, "#FFFFFF", 2, 1))
    elif slug == "quiz":
        gw, gh = bw * 0.72, bh * 0.76
        gx, gy = cx - gw * 0.5, cy - gh * 0.5
        cw, ch = (gw - 14 * s) * 0.5, (gh - 14 * s) * 0.5
        for i in range(4):
            qx, qy = gx + (i % 2) * (cw + 14 * s), gy + (i // 2) * (ch + 14 * s)
            hit = i == 1
            shapes.append(rc(qx, qy, cw, ch, pal["accent"] if hit else pal["surfaceBg"], pal["accent"] if hit else pal["surfaceBorder"], 2, 14, 0.95 if hit else 0.92))
            if hit:
                shapes.append(gl("?", qx + cw * 0.5, qy + ch * 0.68, ch * 0.56, "#FFFFFF", 0.96))
            else:
                shapes.append(cr(qx + cw * 0.5, qy + ch * 0.5, 9 * s, pal["hairline"], "none", 0, 0.85))
    else:
        shapes.append(cr(cx + u * 0.16, cy - u * 0.14, u * 0.24, pal["secondary"], "none", 0, 0.35))
        shapes.append(rc(cx - u * 0.32, cy - u * 0.24, u * 0.56, u * 0.68, pal["accent"], "none", 0, int(u * 0.28), 0.76))
        shapes.append(rc(cx - u * 0.12, cy + u * 0.04, u * 0.44, u * 0.38, pal["surfaceBg"], pal["surfaceBorder"], 2, int(u * 0.18), 0.88))
        shapes.append(cr(cx + u * 0.1, cy + u * 0.23, 14 * s, gold, "none", 0, 1))

    inner = "".join(shapes)
    return f'<g opacity="{opacity:.2f}">{inner}</g>' if opacity < 1.0 else inner


