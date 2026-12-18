"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


from .shared import _e

def _render_monograph_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        for i, f in enumerate((0.86, 0.58, 0.32)):
            w0, h0 = bw * f, bh * f
            shapes.append(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, pal["accent"] if i == 2 else "none", pal["secondary"] if i == 0 else pal["accent"], 2.5, 16 - i * 4, 0.95 if i == 2 else 0.45 + i * 0.22))
    elif slug == "what-is-this":
        d = u * 0.24
        shapes.append(cr(cx, cy, u * 0.38, "none", pal["secondary"], 2, 0.5))
        shapes.append(ln(cx - u * 0.45, cy, cx + u * 0.45, cy, pal["secondary"], 1.5, 0.55))
        shapes.append(ln(cx, cy - u * 0.45, cx, cy + u * 0.45, pal["secondary"], 1.5, 0.55))
        shapes.append(pg([(cx, cy - d), (cx + d, cy), (cx, cy + d), (cx - d, cy)], pal["accent"], "#FFFFFF", 2, 0.96))
    elif slug == "how-it-works":
        r1, r2 = u * 0.24, u * 0.18
        shapes.append(cr(cx - r1 * 0.72, cy, r1, "none", pal["accent"], 8 * s, 0.92))
        shapes.append(cr(cx - r1 * 0.72, cy, r1 * 0.32, pal["accent"], "none", 0, 0.95))
        shapes.append(cr(cx + r1 * 0.86, cy + 8 * s, r2, "none", gold, 7 * s, 0.9))
        shapes.append(cr(cx + r1 * 0.86, cy + 8 * s, r2 * 0.32, gold, "none", 0, 0.95))
    elif slug == "simplified":
        r = u * 0.38
        pts = [(cx + math.cos((math.pi / 3) * i) * r, cy + math.sin((math.pi / 3) * i) * r) for i in range(6)]
        shapes.append(pg(pts, "none", pal["secondary"], 2.5, 0.55))
        shapes.append(cr(cx, cy, u * 0.16, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        shapes.append(cr(cx, cy - u * 0.1, u * 0.24, pal["accent"], gold, 3, 0.92))
        for i in range(3):
            shapes.append(rc(cx - bw * 0.24 + i * bw * 0.19, cy + u * 0.18, bw * 0.1, 28 * s, gold if i == 1 else pal["secondary"], "none", 0, 4, 0.9))
    elif slug == "glossary":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.14, bw * 0.38, bh * 0.72, pal["accent"], "none", 0, 12, 0.95))
        shapes.append(gl("Aa", bx + bw * 0.33, cy + 14 * s, u * 0.34, "#FFFFFF", 0.98, True))
        for i in range(3):
            shapes.append(rc(bx + bw * 0.58, by + bh * (0.18 + i * 0.24), bw * 0.28, 16 * s, gold if i == 0 else pal["secondary"], "none", 0, 6, 0.85))
    elif slug == "faq":
        s0 = u * 0.48
        shapes.append(rc(cx - s0 - 12 * s, cy - s0 * 0.5, s0, s0, "none", pal["secondary"], 3, 14, 0.88))
        shapes.append(gl("?", cx - s0 * 0.5 - 12 * s, cy + s0 * 0.22, s0 * 0.62, gold, 0.98))
        shapes.append(rc(cx + 12 * s, cy - s0 * 0.5, s0, s0, pal["accent"], "none", 0, 14, 0.95))
        shapes.append(pl([(cx + s0 * 0.32, cy), (cx + s0 * 0.52, cy + 14 * s), (cx + s0 * 0.82, cy - 16 * s)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "cheat-sheet":
        g, w0, h0 = 8 * s, bw * 0.76, bh * 0.76
        sx, sy = cx - w0 * 0.5, cy - h0 * 0.5
        shapes.append(rc(sx, sy, w0 * 0.56 - g, h0 * 0.52 - g, pal["accent"], "none", 0, 10, 0.95))
        shapes.append(rc(sx + w0 * 0.56, sy, w0 * 0.44, h0 * 0.52 - g, gold, "none", 0, 10, 0.88))
        shapes.append(rc(sx, sy + h0 * 0.52, w0 * 0.36 - g, h0 * 0.48, pal["secondary"], "none", 0, 10, 0.88))
        shapes.append(rc(sx + w0 * 0.36, sy + h0 * 0.52, w0 * 0.64, h0 * 0.48, pal["surfaceBg"], pal["surfaceBorder"], 2, 10, 0.92))
    elif slug == "data":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal["hairline"], 2, 0.8))
        for idx, f in enumerate((0.24, 0.44, 0.64, 0.82)):
            py, lw, rw = by + bh * f - 8 * s, bw * (0.28 + (idx % 2) * 0.1), bw * (0.36 - idx * 0.05)
            shapes.append(rc(cx - lw - 6 * s, py, lw, 14 * s, pal["secondary"], "none", 0, 7, 0.86))
            shapes.append(rc(cx + 6 * s, py, rw, 14 * s, pal["accent"], "none", 0, 7, 0.94))
    elif slug == "statistics":
        yb = by + bh * 0.78
        shapes.append(f'<path d="M{bx + bw*0.1:.1f} {yb:.1f} C{bx + bw*0.3:.1f} {yb:.1f} {cx - bw*0.14:.1f} {by + bh*0.18:.1f} {cx:.1f} {by + bh*0.18:.1f} C{cx + bw*0.14:.1f} {by + bh*0.18:.1f} {bx + bw*0.7:.1f} {yb:.1f} {bx + bw*0.9:.1f} {yb:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.28" stroke="{_e(pal["accent"])}" stroke-width="4"/>')
        shapes.append(ln(cx, by + bh * 0.14, cx, yb, gold, 3 * s, 0.95, "6 5"))
        shapes.append(ln(bx + bw * 0.08, yb, bx + bw * 0.92, yb, pal["secondary"], 2.5 * s, 0.8))
    elif slug == "analytical":
        cell = u * 0.23
        g = cell * 0.22
        sx, sy = cx - (cell * 3 + g * 2) * 0.5, cy - (cell * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                diag = r == c0
                shapes.append(rc(sx + c0 * (cell + g), sy + r * (cell + g), cell, cell, pal["accent"] if diag else pal["secondary"], "none", 0, 8, 0.96 if diag else 0.28))
    elif slug == "facts":
        r = u * 0.34
        pts = [(cx + math.cos((math.pi / 3) * i - math.pi / 6) * r, cy + math.sin((math.pi / 3) * i - math.pi / 6) * r) for i in range(6)]
        shapes.append(ln(bx + bw * 0.06, cy, cx - r * 1.15, cy, gold, 3, 0.7))
        shapes.append(ln(cx + r * 1.15, cy, bx + bw * 0.94, cy, gold, 3, 0.7))
        shapes.append(pg(pts, pal["secondary"], "#FFFFFF", 2.5, 0.95))
        shapes.append(pl([(cx - r * 0.36, cy), (cx - r * 0.06, cy + r * 0.28), (cx + r * 0.4, cy - r * 0.28)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "myth-vs-fact":
        shapes.append(rc(cx - bw * 0.34, by + bh * 0.16, bw * 0.68, bh * 0.24, "#DC2626", "none", 0, 10, 0.32))
        shapes.append(ln(cx - bw * 0.28, by + bh * 0.28, cx + bw * 0.28, by + bh * 0.28, "#DC2626", 6 * s, 0.9))
        shapes.append(rc(cx - bw * 0.38, by + bh * 0.52, bw * 0.76, bh * 0.32, "#059669", "none", 0, 12, 0.95))
        shapes.append(pl([(cx - 22 * s, by + bh * 0.68), (cx - 4 * s, by + bh * 0.76), (cx + 26 * s, by + bh * 0.6)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "fact-check":
        shapes.append(pg([(cx - bw * 0.08, by + bh * 0.14), (cx + bw * 0.08, by + bh * 0.14), (cx + bw * 0.36, by + bh * 0.78), (cx - bw * 0.36, by + bh * 0.78)], gold, "none", 0, 0.22))
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.64, bw * 0.72, 24 * s, pal["accent"], "none", 0, 12, 0.95))
        shapes.append(cr(cx, by + bh * 0.16, 12 * s, gold, "none", 0, 1))
    elif slug == "one-number-decoded":
        for i in range(3):
            w0, py = bw * 0.58, by + bh * (0.16 + i * 0.24)
            shapes.append(rc(cx - w0 * 0.5 + (i - 1) * 14 * s, py, w0, bh * 0.18, pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold), "none", 0, 10, 0.94))
    elif slug == "paradox":
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.18, bx + bw * 0.82, by + bh * 0.82, pal["accent"], 8 * s, 0.92))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.82, bx + bw * 0.82, by + bh * 0.18, pal["secondary"], 8 * s, 0.92))
        d = 18 * s
        shapes.append(pg([(cx, cy - d), (cx + d, cy), (cx, cy + d), (cx - d, cy)], gold, "#FFFFFF", 2.5, 1))
    elif slug == "ranking-top-n":
        for idx, f in enumerate((0.24, 0.44, 0.64, 0.84)):
            rx, ry = bx + bw * (0.1 + idx * 0.19), by + bh * (0.86 - f * 0.72)
            shapes.append(rc(rx, ry, bw * 0.16, by + bh * 0.86 - ry, pal["accent"] if idx == 3 else pal["secondary"], "none", 0, 8, 0.98 if idx == 3 else 0.45 + idx * 0.15))
        shapes.append(cr(bx + bw * 0.75, by + bh * 0.16, 11 * s, gold, "none", 0, 1))
    elif slug == "comparison":
        for i, f in enumerate((0.24, 0.5, 0.76)):
            py = by + bh * f
            shapes.append(rc(bx + bw * 0.12, py - 14 * s, bw * (0.68 - i * 0.14), 11 * s, pal["accent"], "none", 0, 5, 0.94))
            shapes.append(rc(bx + bw * 0.12, py + 2 * s, bw * (0.42 + i * 0.14), 11 * s, pal["secondary"], "none", 0, 5, 0.88))
    elif slug == "timeline":
        for i in range(4):
            px, py = bx + bw * (0.1 + i * 0.21), by + bh * (0.14 + i * 0.18)
            shapes.append(rc(px, py, bw * 0.22, 24 * s, gold if i == 3 else (pal["secondary"] if i == 0 else pal["accent"]), "none", 0, 8, 0.95))
            if i < 3:
                shapes.append(ln(px + bw * 0.11, py + 24 * s, px + bw * 0.11, py + bh * 0.18 + 12 * s, pal["hairline"], 2.5, 0.85))
    elif slug == "before-after":
        y_top, y_bot = by + bh * 0.26, by + bh * 0.62
        for i in range(3):
            shapes.append(rc(bx + bw * (0.12 + i * 0.27), y_top, bw * 0.21, 24 * s, "none", pal["secondary"], 2.5, 8, 0.78))
        shapes.append(rc(bx + bw * 0.12, y_bot, bw * 0.76, 30 * s, pal["accent"], "none", 0, 12, 0.96))
    elif slug == "then-vs-now":
        shapes.append(rc(cx - u * 0.4, cy - u * 0.4, u * 0.8, u * 0.8, "none", pal["accent"], 4, 18, 0.92))
        shapes.append(rc(cx - u * 0.26, cy - u * 0.26, u * 0.52, u * 0.52, "none", pal["secondary"], 3, 12, 0.68))
        shapes.append(rc(cx - u * 0.12, cy - u * 0.12, u * 0.24, u * 0.24, gold, "none", 0, 8, 0.96))
    elif slug == "roadmap":
        for i in range(3):
            px, py = bx + bw * (0.2 + i * 0.22), by + bh * (0.68 - i * 0.2)
            shapes.append(pl([(px - 18 * s, py - 14 * s), (px + 12 * s, py), (px - 18 * s, py + 14 * s)], gold if i == 2 else pal["accent"], 6 * s, 0.55 + i * 0.2))
        shapes.append(cr(bx + bw * 0.82, by + bh * 0.22, 16 * s, gold, "#FFFFFF", 2.5, 1))
    elif slug == "state-of-play":
        shapes.append(ln(bx + bw * 0.08, cy, bx + bw * 0.92, cy, pal["secondary"], 4 * s, 0.55))
        shapes.append(rc(bx + bw * 0.12, cy - 12 * s, bw * 0.36, 24 * s, pal["accent"], "none", 0, 8, 0.94))
        shapes.append(ln(cx + bw * 0.06, by + bh * 0.14, cx + bw * 0.06, by + bh * 0.86, gold, 5 * s, 0.96))
        shapes.append(cr(cx + bw * 0.06, cy, 14 * s, gold, "#FFFFFF", 3 * s, 1))
    elif slug == "insights":
        lx = cx - bw * 0.06
        for yf in (0.22, 0.5, 0.78):
            shapes.append(ln(bx + bw * 0.1, by + bh * yf, lx, cy, pal["secondary"], 3.5 * s, 0.7))
        shapes.append(cr(lx, cy, u * 0.2, pal["accent"], gold, 3, 0.92))
        shapes.append(ln(lx + u * 0.2, cy, bx + bw * 0.9, cy, gold, 6 * s, 0.98))
    elif slug == "why-it-matters":
        for idx, f in enumerate((0.82, 0.54)):
            shapes.append(rc(cx - u * f * 0.45, cy - u * f * 0.45, u * f * 0.9, u * f * 0.9, "none", pal["secondary"] if idx == 0 else pal["accent"], 3, 14, 0.55 + idx * 0.3))
        shapes.append(cr(cx, cy, u * 0.16, gold, "none", 0, 0.98))
    elif slug == "winners-losers":
        shapes.append(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal["hairline"], 2.5, 0.85))
        for i, xf in enumerate((0.22, 0.38)):
            h0 = bh * (0.36 - i * 0.1)
            shapes.append(rc(bx + bw * xf, cy - h0, bw * 0.11, h0, "#059669", "none", 0, 6, 0.94))
        for i, xf in enumerate((0.54, 0.7)):
            h0 = bh * (0.24 + i * 0.12)
            shapes.append(rc(bx + bw * xf, cy, bw * 0.11, h0, "#DC2626", "none", 0, 6, 0.88))
    elif slug == "case-study":
        cell = u * 0.24
        g = cell * 0.24
        sx, sy = cx - (cell * 3 + g * 2) * 0.5, cy - (cell * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                hit = r == 1 and c0 == 1
                shapes.append(rc(sx + c0 * (cell + g), sy + r * (cell + g), cell, cell, gold if hit else pal["surfaceBg"], gold if hit else pal["secondary"], 2, 8, 1.0 if hit else 0.35))
    elif slug == "profile":
        r = u * 0.34
        shapes.append(f'<path d="M{cx - r:.1f} {cy - r*0.8:.1f} L{cx + r:.1f} {cy - r*0.8:.1f} L{cx + r:.1f} {cy + r*0.12:.1f} Q{cx:.1f} {cy + r*1.05:.1f} {cx - r:.1f} {cy + r*0.12:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.92" stroke="{_e(gold)}" stroke-width="2.5"/>')
        shapes.append(cr(cx, cy - r * 0.12, r * 0.32, gold, "none", 0, 0.96))
    elif slug == "quote":
        w0, h0 = bw * 0.72, bh * 0.72
        shapes.append(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, "none", gold, 2.5, 10, 0.78))
        shapes.append(gl("“", cx - w0 * 0.28, cy + u * 0.08, u * 0.6, gold, 0.96, True))
        shapes.append(ln(cx - w0 * 0.1, cy - 8 * s, cx + w0 * 0.32, cy - 8 * s, "#FFFFFF", 5 * s, 0.85))
        shapes.append(ln(cx - w0 * 0.1, cy + 16 * s, cx + w0 * 0.22, cy + 16 * s, pal["accent"], 5 * s, 0.95))
    elif slug == "counterpoint":
        shapes.append(rc(bx + bw * 0.12, cy - bh * 0.26, bw * 0.36, bh * 0.52, pal["secondary"], "none", 0, 12, 0.45))
        shapes.append(pg([(bx + bw * 0.86, cy - bh * 0.3), (bx + bw * 0.86, cy + bh * 0.3), (bx + bw * 0.36, cy)], pal["accent"], gold, 2.5, 0.96))
    elif slug == "deep-dive":
        for i in range(4):
            w0, h0 = bw * (0.8 - i * 0.16), bh * 0.16
            shapes.append(rc(cx - w0 * 0.5, by + bh * (0.14 + i * 0.2), w0, h0, pal["accent"], "none", 0, 10, 0.32 + i * 0.22))
    elif slug == "policy-primer":
        cw = bw * 0.72
        fx = cx - cw * 0.5
        shapes.append(f'<path d="M{fx:.1f} {by + bh*0.38:.1f} A{cw*0.5:.1f} {bh*0.28:.1f} 0 0 1 {fx + cw:.1f} {by + bh*0.38:.1f} Z" fill="{_e(gold)}" fill-opacity="0.88"/>')
        for xf in (0.1, 0.34, 0.58, 0.82):
            shapes.append(rc(fx + cw * xf, by + bh * 0.42, cw * 0.09, bh * 0.36, pal["accent"], "none", 0, 4, 0.92))
        shapes.append(rc(fx, by + bh * 0.8, cw, 14 * s, pal["secondary"], "none", 0, 5, 0.9))
    elif slug == "budget-breakdown":
        r = u * 0.36
        circ = 2 * math.pi * r
        sw = r * 0.42
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.44:.1f} {circ:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.28:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.45:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(gold)}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.24:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.74:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
    elif slug == "cost-of-x":
        w_line = by + bh * 0.42
        shapes.append(rc(cx - bw * 0.16, by + bh * 0.14, bw * 0.32, bh * 0.22, gold, "none", 0, 8, 0.96))
        shapes.append(ln(bx + bw * 0.1, w_line, bx + bw * 0.9, w_line, pal["secondary"], 2.5 * s, 0.75, "7 5"))
        for i, yf in enumerate((0.48, 0.68)):
            w0 = bw * (0.56 + i * 0.14)
            shapes.append(rc(cx - w0 * 0.5, by + bh * yf, w0, bh * 0.15, pal["accent"], "none", 0, 8, 0.72 + i * 0.2))
    elif slug == "checklist":
        sz, g = u * 0.34, 14 * s
        sx, sy = cx - (sz * 2 + g) * 0.5, cy - (sz * 2 + g) * 0.5
        for i in range(4):
            px, py, done = sx + (i % 2) * (sz + g), sy + (i // 2) * (sz + g), i < 3
            shapes.append(rc(px, py, sz, sz, pal["accent"] if done else "none", pal["accent"] if done else pal["secondary"], 3, 12, 0.94 if done else 0.85))
            if done:
                shapes.append(pl([(px + sz * 0.28, py + sz * 0.52), (px + sz * 0.44, py + sz * 0.68), (px + sz * 0.74, py + sz * 0.32)], "#FFFFFF", 4.5 * s, 0.98))
    elif slug == "map":
        gr = u * 0.15
        for idx, (hx, hy) in enumerate(((cx - gr * 1.8, cy), (cx, cy - gr * 1.05), (cx, cy + gr * 1.05), (cx + gr * 1.8, cy))):
            pts = [(hx + math.cos((math.pi / 3) * i) * gr, hy + math.sin((math.pi / 3) * i) * gr) for i in range(6)]
            shapes.append(pg(pts, pal["accent"] if idx == 1 else (gold if idx == 3 else pal["secondary"]), "#FFFFFF", 2, 0.98 if idx == 1 else 0.42))
    elif slug == "quiz":
        r = u * 0.38
        circ = 2 * math.pi * r
        for i in range(4):
            col = gold if i == 0 else (pal["accent"] if i % 2 == 1 else pal["secondary"])
            shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(col)}" stroke-width="{16*s:.1f}" stroke-dasharray="{circ*0.21:.1f} {circ:.1f}" stroke-dashoffset="{-circ*i*0.25:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(cr(cx, cy, r * 0.46, pal["accent"], "none", 0, 0.95))
        shapes.append(gl("?", cx, cy + r * 0.18, r * 0.56, "#FFFFFF", 0.98))
    else:
        shapes.append(cr(cx, cy, u * 0.34, "none", gold, 3, 0.8))
        shapes.append(cr(cx, cy, u * 0.18, pal["accent"], "none", 0, 0.95))
    return shapes


