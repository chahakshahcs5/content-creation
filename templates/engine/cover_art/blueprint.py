"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


from .shared import _e

def _render_blueprint_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        for i in range(3):
            rx, ry = bx + bw * (0.08 + i * 0.3), by + bh * (0.2 if i == 1 else 0.48)
            shapes.append(rc(rx, ry, bw * 0.24, bh * 0.32, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 2.2, 10, 0.95))
            if i < 2:
                shapes.append(ln(rx + bw * 0.24, ry + bh * 0.16, rx + bw * 0.3, by + bh * (0.36 if i == 0 else 0.64), pal["secondary"], 3 * s, 0.85))
    elif slug == "what-is-this":
        r = u * 0.32
        shapes.append(cr(cx - r * 0.48, cy, r, pal["accent"], pal["accent"], 2.5, 0.22))
        shapes.append(cr(cx - r * 0.48, cy, r * 0.52, pal["accent"], "none", 0, 0.92))
        shapes.append(f'<circle cx="{cx + r*0.52:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="2.5" stroke-dasharray="8 6"/>')
    elif slug == "how-it-works":
        cw, ch = bw * 0.24, bh * 0.26
        pts = [(bx + bw * 0.14, by + bh * 0.18), (bx + bw * 0.62, by + bh * 0.18), (bx + bw * 0.62, by + bh * 0.56), (bx + bw * 0.14, by + bh * 0.56)]
        shapes.append(pl([(pts[0][0] + cw, pts[0][1] + ch * 0.5), (pts[1][0], pts[1][1] + ch * 0.5), (pts[1][0] + cw * 0.5, pts[1][1] + ch), (pts[2][0] + cw * 0.5, pts[2][1]), (pts[3][0] + cw, pts[3][1] + ch * 0.5)], pal["accent"], 3.5 * s, 0.85))
        for i, (px, py) in enumerate(pts):
            shapes.append(rc(px, py, cw, ch, pal["accent"] if i == 2 else pal["surfaceBg"], pal["secondary"], 2, 8, 0.96))
    elif slug == "simplified":
        shapes.append(rc(bx + bw * 0.08, cy - 26 * s, bw * 0.26, 52 * s, pal["surfaceBg"], pal["muted"], 2, 8, 0.9))
        shapes.append(f'<path d="M{bx + bw*0.34:.1f} {cy:.1f} Q{cx:.1f} {by + bh*0.14:.1f} {bx + bw*0.78:.1f} {cy:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{4.5*s:.1f}"/>')
        shapes.append(cr(bx + bw * 0.82, cy, 22 * s, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, 24 * s, gold, "none", 0, 8, 0.92))
        for i, xf in enumerate((0.18, 0.44, 0.7)):
            shapes.append(rc(bx + bw * xf, by + bh * 0.34, bw * 0.12, bh * 0.44, pal["accent"] if i == 1 else pal["surfaceBg"], pal["secondary"], 2, 6, 0.95))
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.8, bw * 0.76, 12 * s, pal["secondary"], "none", 0, 4, 0.88))
    elif slug == "glossary":
        lx = bx + bw * 0.14
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx + 42 * s, cy, bx + bw * 0.54, ty, pal["secondary"], 2.5 * s, 0.75))
            shapes.append(rc(bx + bw * 0.54, ty - 14 * s, bw * 0.34, 28 * s, pal["surfaceBg"], pal["accent"] if i == 0 else pal["surfaceBorder"], 2, 8, 0.95))
        shapes.append(rc(lx - 14 * s, cy - 22 * s, 68 * s, 44 * s, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "faq":
        lx = bx + bw * 0.2
        for yf in (0.24, 0.5, 0.76):
            ty = by + bh * yf
            shapes.append(ln(lx + 24 * s, cy, bx + bw * 0.54, ty, pal["accent"], 2.5 * s, 0.7))
            shapes.append(rc(bx + bw * 0.54, ty - 12 * s, bw * 0.34, 24 * s, pal["surfaceBg"], pal["secondary"], 2, 10, 0.95))
        shapes.append(cr(lx, cy, 24 * s, pal["accent"], "none", 0, 0.96))
        shapes.append(gl("?", lx, cy + 10 * s, 26 * s, "#FFFFFF", 0.98))
    elif slug == "cheat-sheet":
        cols, rows = 3, 2
        cw, ch = (bw * 0.8 - 20 * s) / cols, (bh * 0.72 - 12 * s) / rows
        sx, sy = bx + bw * 0.1, by + bh * 0.18
        for r in range(rows):
            for c0 in range(cols):
                hit = r == 0 and c0 == 0
                shapes.append(rc(sx + c0 * (cw + 10 * s), sy + r * (ch + 12 * s), cw, ch, pal["accent"] if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.8, 10, 0.95))
    elif slug == "data":
        ax_x, ax_y = bx + bw * 0.16, by + bh * 0.82
        shapes.append(ln(ax_x, by + bh * 0.14, ax_x, ax_y, pal["inkStrong"], 2.5, 0.6))
        shapes.append(ln(ax_x, ax_y, bx + bw * 0.88, ax_y, pal["inkStrong"], 2.5, 0.6))
        for xf, yf, rad, col in ((0.32, 0.64, 12, pal["secondary"]), (0.48, 0.44, 16, pal["accent"]), (0.64, 0.56, 10, gold), (0.78, 0.28, 22, pal["accent"])):
            shapes.append(cr(bx + bw * xf, by + bh * yf, rad * s, col, pal["surfaceBg"], 2, 0.9))
    elif slug == "statistics":
        for r, yf in enumerate((0.24, 0.42, 0.6, 0.78)):
            py, active = by + bh * yf, 5 - (r % 3)
            shapes.append(ln(bx + bw * 0.12, py, bx + bw * 0.88, py, pal["hairline"], 2, 0.7))
            for i in range(6):
                shapes.append(cr(bx + bw * (0.22 + i * 0.11), py, 8 * s, (pal["accent"] if r == 0 else pal["secondary"]) if i < active else pal["surfaceBorder"], "none", 0, 0.94))
    elif slug == "analytical":
        sx1, sx2 = bx + bw * 0.1, bx + bw * 0.74
        shapes.append(ln(sx1, cy, sx2, cy, pal["accent"], 4 * s, 0.9))
        for xf in (0.26, 0.5):
            sx = bx + bw * xf
            shapes.append(ln(sx - 28 * s, by + bh * 0.2, sx, cy, pal["secondary"], 3 * s, 0.85))
            shapes.append(ln(sx - 28 * s, by + bh * 0.8, sx, cy, gold, 3 * s, 0.85))
        shapes.append(rc(sx2, cy - 22 * s, 44 * s, 44 * s, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "facts":
        for yf in (0.24, 0.5, 0.76):
            py = by + bh * yf
            shapes.append(rc(bx + bw * 0.1, py - 14 * s, bw * 0.8, 28 * s, pal["surfaceBg"], pal["secondary"], 1.8, 8, 0.95))
            shapes.append(cr(bx + bw * 0.18, py, 8 * s, "#059669", "none", 0, 1))
            shapes.append(ln(bx + bw * 0.26, py, bx + bw * 0.82, py, pal["ink"], 4 * s, 0.45))
    elif slug == "myth-vs-fact":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.36, pal["inkStrong"], 4 * s, 0.7))
        shapes.append(ln(cx, by + bh * 0.64, cx, by + bh * 0.88, pal["inkStrong"], 4 * s, 0.7))
        shapes.append(cr(bx + bw * 0.24, by + bh * 0.26, 12 * s, "#DC2626", "none", 0, 0.85))
        shapes.append(ln(bx + bw * 0.18, cy, bx + bw * 0.82, cy, "#059669", 6 * s, 0.96))
        shapes.append(pl([(bx + bw * 0.74, cy - 12 * s), (bx + bw * 0.84, cy), (bx + bw * 0.74, cy + 12 * s)], "#059669", 6 * s, 0.96))
    elif slug == "fact-check":
        shapes.append(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.34, 44 * s, pal["accent"], "none", 0, 10, 0.96))
        for yf in (0.24, 0.5, 0.76):
            py = by + bh * yf
            shapes.append(ln(bx + bw * 0.42, cy, bx + bw * 0.68, py, pal["secondary"], 2.5 * s, 0.75, "5 4"))
            shapes.append(rc(bx + bw * 0.68, py - 12 * s, bw * 0.2, 24 * s, pal["surfaceBg"], "#059669", 2, 6, 0.95))
    elif slug == "one-number-decoded":
        shapes.append(rc(bx + bw * 0.22, by + bh * 0.18, bw * 0.56, 30 * s, pal["accent"], "none", 0, 10, 0.96))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal["inkStrong"], 4 * s, 0.85))
        shapes.append(rc(bx + bw * 0.18, cy + bh * 0.16, bw * 0.3, 24 * s, "#059669", "none", 0, 8, 0.88))
        shapes.append(rc(bx + bw * 0.52, cy + bh * 0.16, bw * 0.3, 24 * s, pal["secondary"], "none", 0, 8, 0.88))
    elif slug == "paradox":
        shapes.append(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal["inkStrong"], 3, 0.75))
        shapes.append(pg([(bx + bw * 0.2, cy), (bx + bw * 0.36, by + bh * 0.16), (bx + bw * 0.52, cy)], pal["accent"], "none", 0, 0.92))
        shapes.append(pg([(bx + bw * 0.48, cy), (bx + bw * 0.64, by + bh * 0.84), (bx + bw * 0.8, cy)], pal["secondary"], "none", 0, 0.92))
    elif slug == "ranking-top-n":
        for i, wf in enumerate((0.24, 0.44, 0.64, 0.84)):
            py, rw = by + bh * (0.14 + i * 0.19), bw * 0.78 * wf
            shapes.append(rc(cx - rw * 0.5, py, rw, 20 * s, gold if i == 0 else (pal["accent"] if i == 1 else pal["secondary"]), "none", 0, 8, 0.96 if i < 2 else 0.72 - i * 0.1))
    elif slug == "comparison":
        cw, g = bw * 0.22, 10 * s
        sx = cx - (cw * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                py, hit = by + bh * (0.18 + r * 0.24), (r + c0) % 2 == 0
                shapes.append(rc(sx + c0 * (cw + g), py, cw, 20 * s, (pal["accent"] if c0 == 0 else pal["secondary"]) if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.5, 6, 0.94))
    elif slug == "timeline":
        yr = by + bh * 0.66
        shapes.append(ln(bx + bw * 0.1, yr, bx + bw * 0.9, yr, pal["inkStrong"], 3 * s, 0.85))
        for idx, xf in enumerate((0.2, 0.4, 0.62, 0.84)):
            tx, h0 = bx + bw * xf, bh * (0.18 + (0.26 if idx % 2 == 1 else 0.12) + (0.14 if idx == 3 else 0.0))
            shapes.append(ln(tx, yr, tx, yr - h0, pal["accent"] if idx == 3 else pal["secondary"], 4 * s, 0.92))
            shapes.append(cr(tx, yr - h0, 11 * s if idx == 3 else 7 * s, gold if idx == 3 else pal["accent"], pal["surfaceBg"], 2, 1))
    elif slug == "before-after":
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.16, bw * 0.76, bh * 0.68, pal["surfaceBg"], pal["surfaceBorder"], 2, 14, 0.92))
        shapes.append(pg([(bx + bw * 0.12, by + bh * 0.84), (bx + bw * 0.88, by + bh * 0.16), (bx + bw * 0.88, by + bh * 0.84)], pal["accent"], "none", 0, 0.9))
    elif slug == "then-vs-now":
        lx, rx = bx + bw * 0.2, bx + bw * 0.8
        shapes.append(ln(lx, by + bh * 0.14, lx, by + bh * 0.86, pal["hairline"], 2.5, 0.9))
        shapes.append(ln(rx, by + bh * 0.14, rx, by + bh * 0.86, pal["accent"], 3, 0.9))
        for y1f, y2f, col in ((0.68, 0.22, pal["accent"]), (0.44, 0.42, gold), (0.26, 0.72, pal["secondary"])):
            shapes.append(ln(lx, by + bh * y1f, rx, by + bh * y2f, col, 4.5 * s, 0.9))
            shapes.append(cr(lx, by + bh * y1f, 6 * s, col, "none", 0, 1))
            shapes.append(cr(rx, by + bh * y2f, 8 * s, col, "#FFFFFF", 2, 1))
    elif slug == "roadmap":
        for row, yf in enumerate((0.34, 0.66)):
            py = by + bh * yf
            shapes.append(ln(bx + bw * 0.12, py, bx + bw * 0.86, py, pal["accent"] if row == 0 else pal["secondary"], 3.5 * s, 0.85))
            for idx, xf in enumerate((0.24, 0.52, 0.8)):
                shapes.append(cr(bx + bw * xf, py, 11 * s if idx == 2 else 8 * s, gold if idx == 2 else pal["surfaceBg"], pal["accent"] if row == 0 else pal["secondary"], 3, 1))
    elif slug == "state-of-play":
        r = u * 0.36
        shapes.append(cr(cx, cy, r, pal["surfaceBg"], pal["surfaceBorder"], 2.2, 0.95))
        shapes.append(f'<path d="M{cx:.1f} {cy:.1f} L{cx:.1f} {cy - r:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {cy:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.92"/>')
        shapes.append(ln(cx - r, cy, cx + r, cy, pal["hairline"], 1.8, 0.9))
        shapes.append(ln(cx, cy - r, cx, cy + r, pal["hairline"], 1.8, 0.9))
    elif slug == "insights":
        for i in range(3):
            rx = bx + bw * (0.14 + i * 0.28)
            shapes.append(rc(rx, by + bh * (0.28 - i * 0.06), bw * 0.16, bh * (0.48 + i * 0.08), pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["accent"], 2, 10, 0.95))
    elif slug == "why-it-matters":
        shapes.append(pg([(bx + bw * 0.14, cy), (bx + bw * 0.84, by + bh * 0.18), (bx + bw * 0.84, by + bh * 0.82)], pal["accent"], "none", 0, 0.18))
        shapes.append(cr(bx + bw * 0.14, cy, 16 * s, pal["accent"], "none", 0, 0.96))
        for yf in (0.24, 0.5, 0.76):
            shapes.append(cr(bx + bw * 0.84, by + bh * yf, 9 * s, gold, "none", 0, 0.95))
    elif slug == "winners-losers":
        shapes.append(pg([(cx - bw * 0.22, by + bh * 0.18), (cx - bw * 0.04, by + bh * 0.74), (cx - bw * 0.4, by + bh * 0.74)], "#059669", "none", 0, 0.9))
        shapes.append(pg([(cx + bw * 0.04, by + bh * 0.26), (cx + bw * 0.4, by + bh * 0.26), (cx + bw * 0.22, by + bh * 0.82)], "#DC2626", "none", 0, 0.82))
    elif slug == "case-study":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, bh * 0.68, pal["surfaceBg"], pal["surfaceBorder"], 2, 12, 0.9))
        sw, sh = bw * 0.36, bh * 0.34
        shapes.append(rc(cx - sw * 0.5, cy - sh * 0.5, sw, sh, pal["accent"], "none", 0, 10, 0.96))
        shapes.append(rc(cx - sw * 0.5 + 12 * s, cy - 4 * s, sw - 24 * s, 8 * s, "#FFFFFF", "none", 0, 4, 0.9))
    elif slug == "profile":
        shapes.append(rc(cx - bw * 0.14, by + bh * 0.14, bw * 0.28, 28 * s, pal["accent"], "none", 0, 8, 0.96))
        for i, xf in enumerate((0.2, 0.5, 0.8)):
            px = bx + bw * xf
            shapes.append(ln(cx, by + bh * 0.28, px, by + bh * 0.6, pal["secondary"], 2.5 * s, 0.8))
            shapes.append(rc(px - bw * 0.11, by + bh * 0.6, bw * 0.22, bh * 0.24, pal["surfaceBg"], pal["accent"] if i == 1 else pal["secondary"], 2, 8, 0.95))
    elif slug == "quote":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.16, bw * 0.8, bh * 0.44, pal["surfaceBg"], pal["accent"], 2.2, 12, 0.96))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.32, bx + bw * 0.82, by + bh * 0.32, pal["inkStrong"], 5 * s, 0.7))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.46, bx + bw * 0.64, by + bh * 0.46, pal["ink"], 4 * s, 0.35))
        shapes.append(cr(bx + bw * 0.2, by + bh * 0.76, 16 * s, gold, "none", 0, 0.95))
        shapes.append(ln(bx + bw * 0.28, by + bh * 0.76, bx + bw * 0.68, by + bh * 0.76, pal["accent"], 4 * s, 0.85))
    elif slug == "counterpoint":
        shapes.append(ln(bx + bw * 0.1, by + bh * 0.72, bx + bw * 0.88, by + bh * 0.72, pal["muted"], 4 * s, 0.65, "8 6"))
        shapes.append(pl([(bx + bw * 0.1, by + bh * 0.72), (cx, by + bh * 0.72), (bx + bw * 0.86, by + bh * 0.2)], pal["accent"], 6 * s, 0.96))
        shapes.append(cr(bx + bw * 0.86, by + bh * 0.2, 10 * s, gold, "none", 0, 1))
    elif slug == "deep-dive":
        for i, yf in enumerate((0.18, 0.4, 0.62)):
            shapes.append(rc(bx + bw * 0.12, by + bh * yf, bw * 0.76, 20 * s, pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["surfaceBorder"], 1.5, 6, 0.9))
        shapes.append(ln(bx + bw * 0.36, by + bh * 0.12, bx + bw * 0.64, by + bh * 0.88, gold, 4.5 * s, 0.95))
    elif slug == "policy-primer":
        for i in range(3):
            rx = bx + bw * (0.1 + i * 0.28)
            shapes.append(rc(rx, by + bh * 0.24, bw * 0.24, bh * 0.58, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 2, 10, 0.95))
            shapes.append(rc(rx + 12 * s, by + bh * 0.34, bw * 0.24 - 24 * s, 10 * s, "#FFFFFF" if i == 1 else gold, "none", 0, 5, 0.9))
        shapes.append(ln(bx + bw * 0.1, by + bh * 0.14, bx + bw * 0.9, by + bh * 0.14, pal["inkStrong"], 4 * s, 0.7))
    elif slug == "budget-breakdown":
        shapes.append(rc(bx + bw * 0.08, by + bh * 0.28, bw * 0.2, bh * 0.44, pal["accent"], "none", 0, 10, 0.95))
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            col = pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold)
            shapes.append(ln(bx + bw * 0.28, cy, bx + bw * 0.58, ty, col, (6 - i) * s, 0.88))
            shapes.append(rc(bx + bw * 0.58, ty - 14 * s, bw * (0.3 - i * 0.04), 28 * s, col, "none", 0, 8, 0.94))
    elif slug == "cost-of-x":
        for i, yf in enumerate((0.54, 0.36, 0.18)):
            shapes.append(rc(bx + bw * 0.16, by + bh * yf, bw * 0.34, 22 * s, (pal["secondary"], gold, pal["accent"])[i], "none", 0, 6, 0.92))
        shapes.append(ln(bx + bw * 0.54, cy, bx + bw * 0.62, cy, pal["inkStrong"], 4 * s, 0.8))
        shapes.append(rc(bx + bw * 0.66, by + bh * 0.18, bw * 0.22, bh * 0.64, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "checklist":
        vx = bx + bw * 0.2
        shapes.append(ln(vx, by + bh * 0.16, vx, by + bh * 0.84, pal["secondary"], 3.5 * s, 0.85))
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            py = by + bh * yf
            shapes.append(cr(vx, py, 11 * s, "#059669" if i < 2 else pal["surfaceBg"], pal["secondary"], 2.5, 1))
            shapes.append(rc(vx + 22 * s, py - 12 * s, bw * (0.64 - i * 0.1), 24 * s, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 8, 0.95))
    elif slug == "map":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal["hairline"], 2, 0.85))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal["hairline"], 2, 0.85))
        p1, p2, p3 = (bx + bw * 0.28, by + bh * 0.34), (bx + bw * 0.66, by + bh * 0.28), (bx + bw * 0.62, by + bh * 0.68)
        shapes.append(pl([p1, p2, p3], pal["accent"], 3 * s, 0.85, "6 4"))
        for i, (px, py) in enumerate((p1, p2, p3)):
            shapes.append(cr(px, py, 14 * s, pal["accent"] if i == 1 else pal["secondary"], "none", 0, 0.22))
            shapes.append(cr(px, py, 8 * s, pal["accent"] if i == 1 else pal["secondary"], "#FFFFFF", 2, 1))
    elif slug == "quiz":
        for r, yf in enumerate((0.24, 0.42, 0.6, 0.78)):
            py, pick = by + bh * yf, (r + 1) % 4
            for c0 in range(4):
                hit = c0 == pick
                shapes.append(cr(bx + bw * (0.24 + c0 * 0.17), py, 11 * s, pal["accent"] if hit else pal["surfaceBg"], pal["accent"] if hit else pal["surfaceBorder"], 2.2, 0.96))
    else:
        shapes.append(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal["surfaceBg"], pal["accent"], 2, 12, 0.95))
        shapes.append(cr(cx, cy, u * 0.16, pal["accent"], "none", 0, 0.95))
    return shapes


