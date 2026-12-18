"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


from .vibe import get_keyword_vibe
from .shared import _e

def render_cover_decor(slug: str, w: int, h: int, pal: Dict[str, str], s: float) -> str:
    decor = get_keyword_vibe(slug)["decor"]
    parts: List[str] = []

    if decor == "chapters":
        chapter_cols = [pal["accent"], pal["secondary"], pal.get("gold", pal["accent"]), pal["surfaceBorder"]]
        for i in range(4):
            ty = h * (0.24 + i * 0.12)
            parts.append(f'<rect x="{w - 20*s:.1f}" y="{ty:.1f}" width="{20*s:.1f}" height="{42*s:.1f}" rx="4" fill="{_e(chapter_cols[i])}" fill-opacity="{0.88 if i < 3 else 0.65:.2f}"/>')
    elif decor == "lexicon":
        m = 24 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="8" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        parts.append(f'<text x="{w - 40*s:.1f}" y="{h*0.24:.1f}" font-size="{64*s:.1f}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.13" text-anchor="end">[def.]</text>')
    elif decor == "blueprint":
        step = max(36, int(48 * s))
        gl = [f'<line x1="{gx}" y1="0" x2="{gx}" y2="{h}"/>' for gx in range(step, w, step)]
        gl.extend(f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(step, h, step))
        parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.09" stroke-width="1">{"".join(gl)}</g>')
    elif decor == "clouds":
        parts.append(f'<circle cx="{w*0.88:.1f}" cy="{h*0.2:.1f}" r="{120*s:.1f}" fill="{_e(pal["secondary"])}" fill-opacity="0.11"/>')
        parts.append(f'<circle cx="{w*0.14:.1f}" cy="{h*0.72:.1f}" r="{95*s:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.09"/>')
    elif decor == "broadsheet":
        m = 28 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" fill="none" stroke="{_e(pal["ink"])}" stroke-opacity="0.22" stroke-width="2"/>')
        parts.append(f'<rect x="{m + 6*s:.1f}" y="{m + 6*s:.1f}" width="{w - 2*(m + 6*s):.1f}" height="{h - 2*(m + 6*s):.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')
    elif decor == "az-index":
        for idx, ch in enumerate(["A", "B", "C", "D", "E", "F", "Z"]):
            parts.append(f'<text x="{w - 26*s:.1f}" y="{h*(0.2 + idx*0.085):.1f}" font-size="{16*s:.1f}" font-weight="900" fill="{_e(pal["accent"] if idx == 0 else pal["muted"])}" fill-opacity="0.18" text-anchor="middle" font-family="Segoe UI, sans-serif">{ch}</text>')
    elif decor == "watermark-q":
        parts.append(f'<text x="{w*0.88:.1f}" y="{h*0.36:.1f}" font-size="{270*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.11" text-anchor="end" font-family="Segoe UI, sans-serif">?</text>')
    elif decor == "perforated":
        m = 24 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="12" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="10 8"/>')
    elif decor == "chart-grid":
        for i in range(1, 6):
            gy = h * (0.16 + i * 0.13)
            parts.append(f'<line x1="0" y1="{gy:.1f}" x2="{w}" y2="{gy:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1" stroke-dasharray="4 6"/>')
    elif decor == "waffle-ticks":
        for r in range(3):
            for c in range(6):
                parts.append(f'<circle cx="{w - (36 + c*16)*s:.1f}" cy="{(36 + r*16)*s:.1f}" r="{2.6*s:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.22"/>')
    elif decor == "crosshair":
        cx0, cy0 = w * 0.82, h * 0.24
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{58*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="1.5"/>')
        parts.append(f'<line x1="{cx0 - 76*s:.1f}" y1="{cy0:.1f}" x2="{cx0 + 76*s:.1f}" y2="{cy0:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.2" stroke-width="1.5"/>')
        parts.append(f'<line x1="{cx0:.1f}" y1="{cy0 - 76*s:.1f}" x2="{cx0:.1f}" y2="{cy0 + 76*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.2" stroke-width="1.5"/>')
    elif decor == "wire-seal":
        parts.append(f'<circle cx="{w*0.84:.1f}" cy="{h*0.21:.1f}" r="{48*s:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.25" stroke-width="3" stroke-dasharray="6 4"/>')
        parts.append(f'<text x="{w*0.84:.1f}" y="{h*0.22:.1f}" font-size="{30*s:.1f}" font-weight="900" fill="{_e(pal["secondary"])}" fill-opacity="0.28" text-anchor="middle">✓</text>')
    elif decor == "myth-split":
        parts.append(f'<polygon points="0,0 {w},0 {w},{h*0.48:.1f} 0,{h*0.56:.1f}" fill="#DC2626" fill-opacity="0.06"/>')
        parts.append(f'<polygon points="0,{h*0.56:.1f} {w},{h*0.48:.1f} {w},{h} 0,{h}" fill="#059669" fill-opacity="0.07"/>')
    elif decor == "audit-reticle":
        cx0, cy0 = w * 0.84, h * 0.2
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{44*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.28" stroke-width="4"/>')
        parts.append(f'<line x1="{cx0 + 30*s:.1f}" y1="{cy0 + 30*s:.1f}" x2="{cx0 + 68*s:.1f}" y2="{cy0 + 68*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.28" stroke-width="7" stroke-linecap="round"/>')
    elif decor == "caliper":
        parts.append(f'<text x="{w*0.9:.1f}" y="{h*0.35:.1f}" font-size="{200*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.08" text-anchor="end" font-family="Segoe UI, sans-serif">#1</text>')
    elif decor == "tension-slash":
        parts.append(f'<polygon points="{w*0.55:.1f},0 {w},0 {w},{h*0.42:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.14"/>')
        parts.append(f'<polygon points="0,{h*0.58:.1f} {w*0.45:.1f},{h} 0,{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
    elif decor == "podium-lines":
        parts.append(f'<rect x="0" y="0" width="{w}" height="{12*s:.1f}" fill="{_e(pal.get("gold", pal["accent"]))}"/>')
    elif decor == "versus-split":
        parts.append(f'<rect x="{w*0.5:.1f}" y="0" width="{w*0.5:.1f}" height="{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.045"/>')
    elif decor == "ruler-spine":
        rx = 20 * s
        parts.append(f'<line x1="{rx:.1f}" y1="{60*s:.1f}" x2="{rx:.1f}" y2="{h - 90*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="2.5"/>')
        for i in range(8):
            ty = 90 * s + i * ((h - 200 * s) / 7)
            parts.append(f'<line x1="{rx - 7*s:.1f}" y1="{ty:.1f}" x2="{rx + 7*s:.1f}" y2="{ty:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="2"/>')
    elif decor == "curtain-shift":
        parts.append(f'<rect x="0" y="0" width="{w*0.5:.1f}" height="{h}" fill="{_e(pal["ink"])}" fill-opacity="0.04"/>')
        parts.append(f'<line x1="{w*0.5:.1f}" y1="0" x2="{w*0.5:.1f}" y2="{h}" stroke="{_e(pal["accent"])}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="8 8"/>')
    elif decor == "slope-frame":
        parts.append(f'<line x1="0" y1="{h*0.8:.1f}" x2="{w}" y2="{h*0.25:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.12" stroke-width="{36*s:.1f}"/>')
    elif decor == "horizon-rays":
        parts.append(f'<line x1="{w*0.1:.1f}" y1="{h*0.88:.1f}" x2="{w*0.96:.1f}" y2="{h*0.16:.1f}" stroke="{_e(pal["secondary"])}" stroke-opacity="0.16" stroke-width="3" stroke-dasharray="10 8"/>')
    elif decor == "radar-corner":
        cx0, cy0 = w * 0.85, h * 0.2
        for r in (48, 86, 126):
            parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.18" stroke-width="1.5"/>')
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{7*s:.1f}" fill="{_e(pal["secondary"])}" fill-opacity="0.6"/>')
    elif decor == "ripple-corner":
        for r in (70, 120, 175):
            parts.append(f'<circle cx="{w*0.14:.1f}" cy="{h*0.16:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.16" stroke-width="1.8"/>')
    elif decor == "target-halo":
        for r in (180, 120):
            parts.append(f'<circle cx="{w*0.5:.1f}" cy="{h*0.62:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.11" stroke-width="2"/>')
    elif decor == "ticker-wedges":
        parts.append(f'<polygon points="0,0 {w*0.38:.1f},0 0,{h*0.24:.1f}" fill="#059669" fill-opacity="0.14"/>')
        parts.append(f'<polygon points="{w},{h} {w*0.62:.1f},{h} {w},{h*0.76:.1f}" fill="#DC2626" fill-opacity="0.14"/>')
    elif decor == "folder-tab":
        parts.append(f'<path d="M{28*s:.1f} {28*s:.1f} L{210*s:.1f} {28*s:.1f} L{238*s:.1f} {52*s:.1f} L{w - 28*s:.1f} {52*s:.1f} L{w - 28*s:.1f} {h - 28*s:.1f} L{28*s:.1f} {h - 28*s:.1f} Z" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.34" stroke-width="2.5"/>')
    elif decor == "portrait-frame":
        m = 22 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{6*s:.1f}"/>')
        parts.append(f'<rect x="{m + 9*s:.1f}" y="{m + 9*s:.1f}" width="{w - 2*(m + 9*s):.1f}" height="{h - 2*(m + 9*s):.1f}" fill="none" stroke="{_e(pal.get("gold", pal["ink"]))}" stroke-opacity="0.4" stroke-width="1.2"/>')
    elif decor == "quote-marks":
        parts.append(f'<text x="{44*s:.1f}" y="{h*0.34:.1f}" font-size="{250*s:.1f}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.14">“</text>')
    elif decor == "rebuttal-stripes":
        for i in range(4):
            ox = w - (110 - i * 24) * s
            parts.append(f'<line x1="{ox:.1f}" y1="0" x2="{ox + 60*s:.1f}" y2="{95*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.22" stroke-width="{8*s:.1f}"/>')
    elif decor == "depth-strata":
        for i in range(4):
            sy = h * (0.58 + i * 0.1)
            parts.append(f'<path d="M0 {sy:.1f} Q{w*0.35:.1f} {sy - 20*s:.1f} {w} {sy + 8*s:.1f} L{w} {h} L0 {h} Z" fill="{_e(pal["accent"])}" fill-opacity="0.045"/>')
    elif decor == "gazette-pediment":
        parts.append(f'<polygon points="{w*0.5:.1f},{16*s:.1f} {w - 40*s:.1f},{44*s:.1f} {40*s:.1f},{44*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="2"/>')
    elif decor == "ledger-rules":
        for i in range(1, 7):
            ry = h * (0.2 + i * 0.11)
            parts.append(f'<line x1="{32*s:.1f}" y1="{ry:.1f}" x2="{w - 32*s:.1f}" y2="{ry:.1f}" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.16" stroke-width="1"/>')
    elif decor == "receipt-edges":
        teeth = 18
        step = w / teeth
        pts = ["0,0"]
        for i in range(teeth):
            pts.append(f"{(i + 0.5)*step:.1f},{12*s:.1f}")
            pts.append(f"{(i + 1)*step:.1f},0")
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="2.5"/>')
    elif decor == "clipboard-ring":
        cx0 = w * 0.5
        parts.append(f'<rect x="{cx0 - 56*s:.1f}" y="{10*s:.1f}" width="{112*s:.1f}" height="{22*s:.1f}" rx="10" fill="{_e(pal["accent"])}" fill-opacity="0.32"/>')
        parts.append(f'<line x1="{34*s:.1f}" y1="0" x2="{34*s:.1f}" y2="{h}" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="2"/>')
    elif decor == "meridians":
        cx0, cy0 = w * 0.5, h * 0.54
        parts.append(f'<ellipse cx="{cx0:.1f}" cy="{cy0:.1f}" rx="{w*0.44:.1f}" ry="{h*0.24:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.14" stroke-width="1.5"/>')
        parts.append(f'<ellipse cx="{cx0:.1f}" cy="{cy0:.1f}" rx="{w*0.22:.1f}" ry="{h*0.42:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.12" stroke-width="1.5"/>')
    elif decor == "arcade-quiz":
        m = 22 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="24" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.32" stroke-width="3" stroke-dasharray="14 8"/>')
        parts.append(f'<text x="{w - 38*s:.1f}" y="{h*0.25:.1f}" font-size="{86*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.14" text-anchor="end" font-family="Segoe UI, sans-serif">Q1</text>')

    return "".join(parts)


