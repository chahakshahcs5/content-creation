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


def render_structure_block(ctx: Dict[str, Any]) -> Tuple[List[str], str]:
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

    if btype == "numbered_banner":
        num_s, title_s, sub_s = _str(d.get("number"), "03"), _str(d.get("title"), "Deep Dive"), _str(d.get("subtitle"), "Swipe →")
        if v == "split-index":
            box_w = min(110.0 * s, iw * 0.24)
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{box_w:.1f}" height="{ih:.1f}" rx="12" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{ix+box_w/2:.1f}" y="{iy+ih/2:.1f}" font-size="{max(26.0,min(48*s,ih*0.56)):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(num_s)}</text>')
            parts.append(f'<text x="{ix+box_w+20*s:.1f}" y="{iy+ih*0.42:.1f}" font-size="{max(18.0,min(28*s,ih*0.34)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{t_font}">{_e(title_s)}</text>')
            parts.append(f'<text x="{ix+box_w+20*s:.1f}" y="{iy+ih*0.74:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(sub_s)}</text>')
        else:
            parts.append(f'<text x="{ix:.1f}" y="{iy+ih*0.52:.1f}" font-size="{max(36.0,min(72*s,ih*0.78)):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" fill-opacity="0.28" dominant-baseline="middle" font-family="{t_font}">{_e(num_s)}</text>')
            parts.append(f'<text x="{ix+58*s:.1f}" y="{iy+ih*0.44:.1f}" font-size="{max(20.0,min(32*s,ih*0.36)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{t_font}">{_e(title_s)}</text>')
            parts.append(f'<text x="{ix+58*s:.1f}" y="{iy+ih*0.78:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(sub_s)}</text>')

    elif btype == "motif_art":
        parts.append(_motif_diagram(_str(d.get("motif"), "flow"), ix, iy, iw, ih, {**tokens["palette"], "accent": bpal["accent"], "secondary": bpal["secondary"]}))

    elif btype == "divider_rule":
        mid_y = iy + ih / 2
        parts.append(f'<line x1="{ix:.1f}" y1="{mid_y:.1f}" x2="{ix+iw:.1f}" y2="{mid_y:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="2.4"/>')

    elif btype == "spacer":
        pass

    else:
        title = _str(d.get("heading") or d.get("title") or d.get("question") or btype.replace("_", " ").upper())
        parts.append(f'<text x="{ix:.1f}" y="{iy+24*s:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" font-family="{l_font}">{_e(title)}</text>')
        items = _as_items(d.get("items"))[:4]
        if items:
            rh = max(24.0, (ih - 34 * s) / len(items))
            for i, it in enumerate(items):
                ry = iy + 36 * s + i * rh
                parts.append(f'<text x="{ix:.1f}" y="{ry+rh*0.42:.1f}" font-size="{max(13.0,17*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["code"])} · {_e(it["title"])}</text>')
                if it["body"]:
                    parts.append(f'<text x="{ix:.1f}" y="{ry+rh*0.76:.1f}" font-size="{max(11.0,14*s):.1f}" fill="{_e(bpal["body"])}">{_e(it["body"][:58])}</text>')

    return parts, defs
