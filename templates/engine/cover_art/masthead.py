"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


from .shared import _e

def _render_masthead_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        pw, gap, ph = bw * 0.25, bw * 0.04, bh * 0.68
        for i in range(3):
            px = bx + bw * 0.1 + i * (pw + gap)
            py = by + bh * (0.14 + (0.08 if i % 2 == 1 else 0.0))
            shapes.append(rc(px, py, pw, ph, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 0 if i == 1 else 2, 12, 0.94))
            shapes.append(rc(px + 12 * s, py + 18 * s, pw - 24 * s, 9 * s, "#FFFFFF" if i == 1 else pal["accent"], "none", 0, 4, 0.85))
            shapes.append(rc(px + 12 * s, py + 38 * s, (pw - 24 * s) * 0.72, 7 * s, "#FFFFFF" if i == 1 else pal["hairline"], "none", 0, 3, 0.7))
        shapes.append(ln(bx + bw * 0.16, by + bh * 0.88, bx + bw * 0.84, by + bh * 0.88, pal["secondary"], 4 * s, 0.85))
    elif slug == "what-is-this":
        shapes.append(rc(bx + bw * 0.08, by + bh * 0.14, bw * 0.84, bh * 0.72, pal["surfaceBg"], pal["accent"], 2.4, 14, 0.95))
        shapes.append(rc(bx + bw * 0.15, by + bh * 0.26, bw * 0.28, 16 * s, pal["accent"], "none", 0, 8, 0.92))
        shapes.append(ln(bx + bw * 0.48, by + bh * 0.29, bx + bw * 0.82, by + bh * 0.29, pal["secondary"], 4 * s, 0.75, "6 5"))
        shapes.append(ln(bx + bw * 0.15, by + bh * 0.48, bx + bw * 0.85, by + bh * 0.48, pal["hairline"], 1.8, 0.9))
        shapes.append(cr(bx + bw * 0.22, by + bh * 0.66, 12 * s, gold, "none", 0, 0.95))
        shapes.append(rc(bx + bw * 0.32, by + bh * 0.62, bw * 0.5, 10 * s, pal["inkStrong"], "none", 0, 5, 0.75))
    elif slug == "how-it-works":
        r = u * 0.24
        shapes.append(rc(bx + bw * 0.06, cy - 22 * s, bw * 0.2, 44 * s, pal["surfaceBg"], pal["secondary"], 2.4, 10, 0.95))
        shapes.append(ln(bx + bw * 0.26, cy, cx - r, cy, pal["secondary"], 4 * s, 0.85))
        shapes.append(cr(cx, cy, r * 1.18, pal["secondary"], "none", 0, 0.14))
        shapes.append(cr(cx, cy, r * 0.84, pal["accent"], "none", 0, 0.95))
        shapes.append(cr(cx, cy, r * 0.34, "#FFFFFF", "none", 0, 0.96))
        shapes.append(ln(cx + r, cy, bx + bw * 0.88, cy, pal["accent"], 5 * s, 0.95))
        shapes.append(pl([(bx + bw * 0.81, cy - 14 * s), (bx + bw * 0.9, cy), (bx + bw * 0.81, cy + 14 * s)], pal["accent"], 5 * s, 0.95))
    elif slug == "simplified":
        shapes.append(pl([(bx + bw * 0.08, cy + 20 * s), (bx + bw * 0.18, cy - 28 * s), (bx + bw * 0.28, cy + 28 * s), (bx + bw * 0.38, cy - 22 * s), (bx + bw * 0.48, cy)], pal["muted"], 4.5 * s, 0.65))
        shapes.append(ln(bx + bw * 0.52, cy, bx + bw * 0.9, cy, pal["accent"], 7 * s, 0.96))
        shapes.append(pl([(bx + bw * 0.8, cy - 16 * s), (bx + bw * 0.92, cy), (bx + bw * 0.8, cy + 16 * s)], pal["accent"], 7 * s, 0.96))
    elif slug == "knowledge":
        sy = by + bh * 0.82
        shapes.append(f'<path d="M{cx - bw*0.28:.1f} {sy - 56*s:.1f} A{bw*0.28:.1f} {bh*0.38:.1f} 0 0 1 {cx + bw*0.28:.1f} {sy - 56*s:.1f} Z" fill="{_e(gold)}" fill-opacity="0.26"/>')
        for i in range(3):
            w0, ry = bw * (0.76 - i * 0.1), sy - (i + 1) * 24 * s
            shapes.append(rc(cx - w0 * 0.5, ry, w0, 18 * s, pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["surfaceBorder"], 1.5, 6, 0.94))
    elif slug == "glossary":
        for idx, ltr in enumerate(("A", "B", "C")):
            w0, h0, px, py = bw * 0.64, bh * 0.54, bx + bw * 0.1 + idx * bw * 0.1, by + bh * 0.12 + idx * bh * 0.11
            front = idx == 2
            shapes.append(rc(px, py, w0, h0, pal["surfaceBg"] if front else pal.get("canvasBgAlt", pal["surfaceBg"]), pal["accent"] if front else pal["surfaceBorder"], 2.5 if front else 1.5, 12, 0.96 if front else 0.8))
            shapes.append(gl(ltr, px + 28 * s, py + 34 * s, 24 * s, pal["accent"] if front else pal["secondary"], 0.95))
            shapes.append(ln(px + 54 * s, py + 26 * s, px + w0 - 20 * s, py + 26 * s, pal["ink"], 4 * s, 0.35))
    elif slug == "faq":
        specs = [
            (bx + bw * 0.06, bw * 0.64, pal["accent"], pal["surfaceBg"], "?"),
            (bx + bw * 0.28, bw * 0.66, pal["secondary"], pal["accent"], "✓"),
            (bx + bw * 0.08, bw * 0.58, gold, pal["surfaceBg"], "?"),
        ]
        for idx, (rx, rw0, col, fill, tag) in enumerate(specs):
            py, mid = by + bh * (0.1 + idx * 0.29), idx == 1
            shapes.append(rc(rx, py, rw0, bh * 0.22, fill, col, 2.2, 14, 0.95))
            shapes.append(cr(rx + 24 * s, py + bh * 0.11, 13 * s, "#FFFFFF" if mid else col, "none", 0, 0.92))
            shapes.append(gl(tag, rx + 24 * s, py + bh * 0.11 + 6 * s, 16 * s, pal["accent"] if mid else "#FFFFFF", 0.98))
            shapes.append(ln(rx + 48 * s, py + bh * 0.11, rx + rw0 - 20 * s, py + bh * 0.11, "#FFFFFF" if mid else pal["ink"], 5 * s, 0.85 if mid else 0.35))
    elif slug == "cheat-sheet":
        cw, ch = bw * 0.72, bh * 0.78
        fx, fy, fold = cx - cw * 0.5, cy - ch * 0.5, 34 * s
        shapes.append(pg([(fx, fy), (fx + cw - fold, fy), (fx + cw, fy + fold), (fx + cw, fy + ch), (fx, fy + ch)], pal["surfaceBg"], pal["accent"], 2.4, 0.95))
        shapes.append(pg([(fx + cw - fold, fy), (fx + cw - fold, fy + fold), (fx + cw, fy + fold)], pal["accent"], "none", 0, 0.35))
        for idx, f in enumerate((0.28, 0.48, 0.68)):
            shapes.append(rc(fx + 20 * s, fy + ch * f, cw * (0.45 if idx == 0 else 0.7), 10 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 5, 0.9 if idx == 0 else 0.38))
    elif slug == "data":
        base, x0, x3 = by + bh * 0.82, bx + bw * 0.1, bx + bw * 0.9
        p1y, p2y, p3y = by + bh * 0.62, by + bh * 0.44, by + bh * 0.22
        midy = by + bh * 0.52
        shapes.append(pg([(x0, base), (x0, p1y), (cx - bw * 0.12, p2y), (cx + bw * 0.14, midy), (x3, p3y), (x3, base)], pal["accent"], "none", 0, 0.18))
        shapes.append(pl([(x0, p1y), (cx - bw * 0.12, p2y), (cx + bw * 0.14, midy), (x3, p3y)], pal["accent"], 5 * s, 0.95))
        shapes.append(cr(x3, p3y, 10 * s, gold, pal["surfaceBg"], 3 * s, 1))
        shapes.append(ln(x0, base, x3, base, pal["ink"], 2.5 * s, 0.45))
    elif slug == "statistics":
        rad = u * 0.36
        circ, sw = 2 * math.pi * rad, rad * 0.34
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{sw:.1f}"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.46:.1f} {circ:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.28:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.49:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(cr(cx, cy, rad * 0.36, gold, "none", 0, 0.85))
    elif slug == "analytical":
        w0, gap, sx = bw * 0.16, bw * 0.05, bx + bw * 0.1
        blocks = [(by + bh * 0.46, bh * 0.36, pal["secondary"]), (by + bh * 0.26, bh * 0.2, "#059669"), (by + bh * 0.26, bh * 0.12, "#DC2626"), (by + bh * 0.38, bh * 0.44, pal["accent"])]
        for i, (ry, rh, col) in enumerate(blocks):
            rx = sx + i * (w0 + gap)
            shapes.append(rc(rx, ry, w0, rh, col, "none", 0, 8, 0.92))
            if i < 3:
                shapes.append(ln(rx + w0, ry, rx + w0 + gap, ry, pal["hairline"], 2, 0.8, "4 4"))
    elif slug == "facts":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.12, bw * 0.8, bh * 0.76, pal["surfaceBg"], pal["secondary"], 2.2, 14, 0.95))
        for f in (0.32, 0.52, 0.72):
            ry = by + bh * f
            shapes.append(cr(bx + bw * 0.22, ry, 11 * s, "#059669", "none", 0, 0.95))
            shapes.append(ln(bx + bw * 0.32, ry, bx + bw * 0.8, ry, pal["inkStrong"], 5 * s, 0.55))
    elif slug == "myth-vs-fact":
        cw, ch = bw * 0.38, bh * 0.6
        ty = cy - ch * 0.5
        shapes.append(rc(bx + bw * 0.08, ty, cw, ch, "#DC2626", "none", 0, 12, 0.18))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.42, cy, "#DC2626", 6 * s, 0.88))
        shapes.append(ln(cx - 10 * s, by + bh * 0.82, cx + 14 * s, by + bh * 0.18, pal["inkStrong"], 5 * s, 0.75))
        shapes.append(rc(bx + bw * 0.54, ty, cw, ch, "#059669", "none", 0, 12, 0.92))
        shapes.append(pl([(bx + bw * 0.64, cy), (bx + bw * 0.71, cy + 12 * s), (bx + bw * 0.83, cy - 14 * s)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "fact-check":
        r, vy = min(bw * 0.36, bh * 0.56), by + bh * 0.76
        shapes.append(f'<path d="M{cx - r:.1f} {vy:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {vy:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{18*s:.1f}" stroke-linecap="round"/>')
        shapes.append(f'<path d="M{cx + r*0.28:.1f} {vy - r*0.95:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {vy:.1f}" fill="none" stroke="#059669" stroke-width="{18*s:.1f}" stroke-linecap="round"/>')
        shapes.append(ln(cx, vy, cx + r * 0.66, vy - r * 0.62, pal["accent"], 6 * s, 0.96))
        shapes.append(cr(cx, vy, 12 * s, pal["inkStrong"], pal["surfaceBg"], 3 * s, 1))
    elif slug == "one-number-decoded":
        rx = bx + bw * 0.28
        shapes.append(cr(rx, cy, u * 0.32, pal["accent"], "none", 0, 0.16))
        shapes.append(cr(rx, cy, u * 0.18, pal["accent"], "none", 0, 0.95))
        shapes.append(pl([(rx + u * 0.18, cy), (cx + bw * 0.04, cy - bh * 0.2), (bx + bw * 0.88, cy - bh * 0.2)], "#059669", 4.5 * s, 0.85))
        shapes.append(pl([(rx + u * 0.18, cy), (cx + bw * 0.04, cy + bh * 0.2), (bx + bw * 0.88, cy + bh * 0.2)], "#DC2626", 4.5 * s, 0.85))
        shapes.append(rc(cx + bw * 0.14, cy - bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal["surfaceBg"], "#059669", 2, 8, 0.95))
        shapes.append(rc(cx + bw * 0.14, cy + bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal["surfaceBg"], "#DC2626", 2, 8, 0.95))
    elif slug == "paradox":
        dx, dy = bw * 0.34, bh * 0.28
        shapes.append(pg([(cx, cy), (cx - dx, cy - dy), (cx - dx, cy + dy)], pal["accent"], "none", 0, 0.85))
        shapes.append(pg([(cx, cy), (cx + dx, cy - dy), (cx + dx, cy + dy)], pal["secondary"], "none", 0, 0.85))
        shapes.append(cr(cx, cy, 12 * s, pal["surfaceBg"], pal["inkStrong"], 3 * s, 1))
    elif slug == "ranking-top-n":
        for idx, wf in enumerate((0.82, 0.66, 0.5, 0.34)):
            py, rw = by + bh * (0.14 + idx * 0.2), bw * 0.74 * wf
            shapes.append(rc(bx + bw * 0.18, py, rw, 18 * s, pal["accent"] if idx == 0 else (pal["secondary"] if idx == 1 else pal["surfaceBorder"]), "none", 0, 9, 0.96 if idx == 0 else 0.82))
            shapes.append(cr(bx + bw * 0.11, py + 9 * s, 8 * s, gold if idx == 0 else pal["muted"], "none", 0, 1.0 if idx == 0 else 0.5))
    elif slug == "comparison":
        cw, gap = bw * 0.24, bw * 0.05
        sx = cx - (cw * 3 + gap * 2) * 0.5
        for i in range(3):
            px, win = sx + i * (cw + gap), i == 1
            shapes.append(rc(px, by + bh * 0.14, cw, bh * 0.72, pal["accent"] if win else pal["surfaceBg"], pal["accent"] if win else pal["surfaceBorder"], 2, 12, 0.95))
            shapes.append(rc(px + 12 * s, by + bh * 0.24, cw - 24 * s, 10 * s, "#FFFFFF" if win else pal["secondary"], "none", 0, 5, 0.85))
            shapes.append(rc(px + 12 * s, by + bh * 0.44, cw - 24 * s, 8 * s, "#FFFFFF" if win else pal["hairline"], "none", 0, 4, 0.7))
    elif slug == "timeline":
        shapes.append(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal["accent"], 4 * s, 0.85))
        for idx, yf in enumerate((0.2, 0.45, 0.7)):
            ny, left, rw = by + bh * yf, idx % 2 == 0, bw * 0.34
            rx = cx - rw - 16 * s if left else cx + 16 * s
            shapes.append(ln(cx, ny, cx - 16 * s if left else cx + 16 * s, ny, pal["secondary"], 2.5 * s, 0.7))
            shapes.append(rc(rx, ny - 14 * s, rw, 28 * s, pal["accent"] if idx == 2 else pal["surfaceBg"], pal["surfaceBorder"], 1.5, 8, 0.95))
            shapes.append(cr(cx, ny, 9 * s, gold if idx == 2 else pal["accent"], pal["surfaceBg"], 2.5 * s, 1))
    elif slug == "before-after":
        cw = bw * 0.34
        for i in range(3):
            shapes.append(rc(bx + bw * 0.08, by + bh * (0.18 + i * 0.22), cw * (0.7 + (i % 2) * 0.25), 18 * s, "none", pal["muted"], 2, 6, 0.8))
        shapes.append(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal["inkStrong"], 3 * s, 0.45, "6 6"))
        shapes.append(rc(bx + bw * 0.58, by + bh * 0.18, cw, bh * 0.64, pal["accent"], "none", 0, 14, 0.94))
    elif slug == "then-vs-now":
        x1, x2 = bx + bw * 0.16, bx + bw * 0.84
        shapes.append(ln(x1, by + bh * 0.16, x1, by + bh * 0.84, pal["hairline"], 2.5, 0.9))
        shapes.append(ln(x2, by + bh * 0.16, x2, by + bh * 0.84, pal["accent"], 3, 0.85))
        shapes.append(ln(x1, by + bh * 0.7, x2, by + bh * 0.26, pal["accent"], 5.5 * s, 0.96))
        shapes.append(ln(x1, by + bh * 0.32, x2, by + bh * 0.66, pal["secondary"], 4 * s, 0.7, "7 5"))
        shapes.append(cr(x2, by + bh * 0.26, 10 * s, gold, "#FFFFFF", 2, 1))
    elif slug == "roadmap":
        finish_x = bx + bw * 0.84
        shapes.append(ln(finish_x, by + bh * 0.12, finish_x, by + bh * 0.88, gold, 3 * s, 0.9, "5 5"))
        for i, (xf, wf, col) in enumerate(((0.1, 0.32, pal["secondary"]), (0.28, 0.36, pal["accent"]), (0.46, 0.38, gold))):
            shapes.append(rc(bx + bw * xf, by + bh * (0.2 + i * 0.24), bw * wf, 22 * s, col, "none", 0, 11, 0.92))
    elif slug == "state-of-play":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.14, bw * 0.8, bh * 0.72, pal["surfaceBg"], pal["secondary"], 2.2, 14, 0.95))
        shapes.append(cr(bx + bw * 0.2, by + bh * 0.28, 9 * s, "#059669", "none", 0, 1))
        shapes.append(rc(bx + bw * 0.28, by + bh * 0.23, bw * 0.26, 10 * s, pal["accent"], "none", 0, 5, 0.9))
        for idx, f in enumerate((0.46, 0.62, 0.76)):
            fw = bw * (0.58 - idx * 0.14)
            shapes.append(rc(bx + bw * 0.18, by + bh * f, bw * 0.62, 10 * s, pal["surfaceBorder"], "none", 0, 5, 0.8))
            shapes.append(rc(bx + bw * 0.18, by + bh * f, fw, 10 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 5, 0.92))
    elif slug == "insights":
        water_y = by + bh * 0.38
        shapes.append(ln(bx + bw * 0.08, water_y, bx + bw * 0.92, water_y, pal["secondary"], 2.5 * s, 0.65, "7 5"))
        shapes.append(pg([(cx, by + bh * 0.14), (cx + bw * 0.12, water_y), (cx - bw * 0.12, water_y)], pal["secondary"], "none", 0, 0.88))
        shapes.append(pg([(cx - bw * 0.16, water_y + 6 * s), (cx + bw * 0.16, water_y + 6 * s), (cx + bw * 0.3, by + bh * 0.86), (cx - bw * 0.3, by + bh * 0.86)], pal["accent"], "none", 0, 0.9))
    elif slug == "why-it-matters":
        lx = bx + bw * 0.2
        shapes.append(rc(lx - 20 * s, cy - 20 * s, 40 * s, 40 * s, pal["accent"], "none", 0, 10, 0.95))
        for idx, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx + 24 * s, cy, bx + bw * 0.76, ty, pal["secondary"], 3.5 * s, 0.7))
            shapes.append(cr(bx + bw * 0.8, ty, 13 * s, gold if idx == 1 else pal["secondary"], pal["surfaceBg"], 2, 0.96))
    elif slug == "winners-losers":
        yl, yr = cy - 24 * s, cy + 24 * s
        shapes.append(pg([(cx, cy + 4 * s), (cx - 22 * s, cy + 40 * s), (cx + 22 * s, cy + 40 * s)], pal["inkStrong"], "none", 0, 0.65))
        shapes.append(ln(bx + bw * 0.14, yl, bx + bw * 0.86, yr, pal["inkStrong"], 5 * s, 0.85))
        shapes.append(rc(bx + bw * 0.14, yl - 44 * s, bw * 0.2, 34 * s, "#059669", "none", 0, 8, 0.94))
        shapes.append(rc(bx + bw * 0.66, yr - 36 * s, bw * 0.2, 26 * s, "#DC2626", "none", 0, 8, 0.82))
    elif slug == "case-study":
        fx, fy, fw, fh = cx - bw * 0.34, cy - bh * 0.38, bw * 0.68, bh * 0.76
        shapes.append(rc(fx, fy, fw, fh, pal["surfaceBg"], pal["accent"], 2.5, 14, 0.95))
        shapes.append(rc(fx + fw - 38 * s, fy - 6 * s, 22 * s, 44 * s, pal["accent"], "none", 0, 5, 0.95))
        for f in (0.3, 0.5, 0.7):
            shapes.append(cr(fx - 4 * s, fy + fh * f, 7 * s, pal["surfaceBg"], pal["accent"], 2.5, 1))
        shapes.append(ln(fx + 26 * s, fy + fh * 0.36, fx + fw * 0.76, fy + fh * 0.36, pal["inkStrong"], 5 * s, 0.7))
        shapes.append(ln(fx + 26 * s, fy + fh * 0.58, fx + fw * 0.62, fy + fh * 0.58, pal["ink"], 4 * s, 0.35))
    elif slug == "profile":
        lw, lh, px = bw * 0.32, bh * 0.72, bx + bw * 0.1
        py = cy - lh * 0.5
        shapes.append(rc(px, py, lw, lh, pal["accent"], "none", 0, 14, 0.92))
        shapes.append(cr(px + lw * 0.5, py + lh * 0.36, u * 0.12, "#FFFFFF", "none", 0, 0.95))
        shapes.append(f'<path d="M{px + lw*0.22:.1f} {py + lh*0.78:.1f} A{lw*0.28:.1f} {lh*0.22:.1f} 0 0 1 {px + lw*0.78:.1f} {py + lh*0.78:.1f} Z" fill="#FFFFFF" fill-opacity="0.88"/>')
        for i, f in enumerate((0.34, 0.5, 0.66)):
            shapes.append(ln(bx + bw * 0.48, by + bh * f, bx + bw * (0.88 if i == 0 else 0.76), by + bh * f, pal["inkStrong"] if i == 0 else pal["hairline"], 6 * s if i == 0 else 4 * s, 0.8 if i == 0 else 0.9))
    elif slug == "quote":
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.16, 10 * s, bh * 0.68, pal["accent"], "none", 0, 5, 0.95))
        for idx, f in enumerate((0.32, 0.48, 0.64)):
            shapes.append(ln(bx + bw * 0.2, by + bh * f, bx + bw * (0.86 - idx * 0.14), by + bh * f, gold if idx == 2 else pal["inkStrong"], 4 * s if idx == 2 else 6 * s, 0.9 if idx == 2 else 0.72))
        shapes.append(gl("”", bx + bw * 0.84, by + bh * 0.84, u * 0.44, pal["accent"], 0.75, True))
    elif slug == "counterpoint":
        for f in (0.2, 0.4, 0.76):
            shapes.append(rc(bx + bw * 0.1, by + bh * f, bw * 0.68, 16 * s, pal["surfaceBg"], pal["surfaceBorder"], 1.5, 8, 0.8))
        shapes.append(rc(bx + bw * 0.22, by + bh * 0.52, bw * 0.7, 26 * s, pal["accent"], "none", 0, 12, 0.96))
    elif slug == "deep-dive":
        gx = bx + bw * 0.16
        shapes.append(ln(gx, by + bh * 0.12, gx, by + bh * 0.88, pal["accent"], 3 * s, 0.85))
        for i, f in enumerate((0.18, 0.38, 0.58, 0.78)):
            y0 = by + bh * f
            shapes.append(ln(gx - 8 * s, y0, gx + 8 * s, y0, pal["accent"], 2.5 * s, 0.9))
            shapes.append(rc(gx + 22 * s, y0 - 11 * s, bw * (0.64 - i * 0.08), 22 * s, pal["accent"], "none", 0, 8, 0.24 + i * 0.24))
    elif slug == "policy-primer":
        cw, ch = bw * 0.66, bh * 0.78
        fx, fy = cx - cw * 0.5, cy - ch * 0.5
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["accent"], 2.2, 12, 0.96))
        for f in (0.28, 0.44):
            shapes.append(ln(fx + 22 * s, fy + ch * f, fx + cw - 22 * s, fy + ch * f, pal["inkStrong"], 4 * s, 0.55))
        shapes.append(cr(fx + cw * 0.72, fy + ch * 0.72, 22 * s, gold, pal["surfaceBg"], 2.5, 0.95))
        shapes.append(ln(fx + 22 * s, fy + ch * 0.74, fx + cw * 0.48, fy + ch * 0.74, pal["secondary"], 4 * s, 0.8))
    elif slug == "budget-breakdown":
        rx, rw = bx + bw * 0.08, bw * 0.84
        cur = rx
        for f, col in zip((0.42, 0.26, 0.18, 0.14), (pal["accent"], pal["secondary"], gold, pal["muted"])):
            seg = max(8.0, rw * f - 4 * s)
            shapes.append(rc(cur, by + bh * 0.24, seg, 34 * s, col, "none", 0, 8, 0.94))
            cur += rw * f
        for f in (0.58, 0.74):
            shapes.append(ln(rx, by + bh * f, rx + rw, by + bh * f, pal["hairline"], 2, 0.9))
    elif slug == "cost-of-x":
        cw, ch = bw * 0.56, bh * 0.78
        fx, fy = cx - cw * 0.5, cy - ch * 0.5
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.96))
        for f in (0.26, 0.44):
            shapes.append(ln(fx + 18 * s, fy + ch * f, fx + cw * 0.56, fy + ch * f, pal["ink"], 3.5 * s, 0.4))
            shapes.append(ln(fx + cw * 0.68, fy + ch * f, fx + cw - 18 * s, fy + ch * f, pal["secondary"], 4 * s, 0.7))
        shapes.append(ln(fx + 18 * s, fy + ch * 0.62, fx + cw - 18 * s, fy + ch * 0.62, pal["hairline"], 1.5, 0.9, "5 4"))
        shapes.append(rc(fx + 18 * s, fy + ch * 0.72, cw - 36 * s, 16 * s, pal["accent"], "none", 0, 6, 0.94))
    elif slug == "checklist":
        for idx, f in enumerate((0.18, 0.44, 0.7)):
            py = by + bh * f
            shapes.append(rc(bx + bw * 0.12, py, bw * 0.76, bh * 0.18, pal["surfaceBg"], pal["secondary"] if idx < 2 else pal["surfaceBorder"], 2, 10, 0.95))
            shapes.append(cr(bx + bw * 0.2, py + bh * 0.09, 10 * s, pal["secondary"] if idx < 2 else "none", pal["secondary"], 2, 0.95 if idx < 2 else 1.0))
            shapes.append(ln(bx + bw * 0.28, py + bh * 0.09, bx + bw * 0.8, py + bh * 0.09, pal["inkStrong"], 4 * s, 0.65 if idx < 2 else 0.28))
    elif slug == "map":
        gr = u * 0.36
        shapes.append(cr(cx, cy, gr, pal["surfaceBg"], pal["secondary"], 2.5, 0.95))
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{gr*0.48:.1f}" ry="{gr:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{gr:.1f}" ry="{gr*0.42:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        shapes.append(cr(cx + gr * 0.32, cy - gr * 0.22, 14 * s, pal["accent"], "none", 0, 0.22))
        shapes.append(cr(cx + gr * 0.32, cy - gr * 0.22, 8 * s, pal["accent"], "#FFFFFF", 2, 1))
    elif slug == "quiz":
        shapes.append(rc(bx + bw * 0.2, by + bh * 0.14, bw * 0.64, bh * 0.66, pal["secondary"], "none", 0, 14, 0.28))
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.2, bw * 0.64, bh * 0.66, pal["accent"], "none", 0, 14, 0.96))
        shapes.append(gl("?", bx + bw * 0.46, cy + 28 * s, u * 0.46, "#FFFFFF", 0.96))
    else:
        shapes.append(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal["surfaceBg"], pal["accent"], 2.4, 14, 0.94))
        shapes.append(cr(cx, cy, u * 0.2, pal["accent"], "none", 0, 0.88))
    return shapes


