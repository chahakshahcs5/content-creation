"""Layout span normalization, data coercion, and SVG primitive helpers for blocks."""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Tuple

from ..svg_renderer.primitives import _e, _font_family, _tspans, _wrap
from .palette import _auto_ink


def _normalize_spans(blocks: List[Dict[str, Any]]) -> List[int]:
    if not blocks:
        return []
    raw = [max(1, min(12, int(b.get("span") or 12))) for b in blocks]
    total = sum(raw)
    if total == 12:
        return raw
    scaled = [max(1, round((v / max(1, total)) * 12)) for v in raw]
    diff = 12 - sum(scaled)
    i = len(scaled) - 1
    guard = 0
    while diff != 0 and guard < 48:
        if diff > 0:
            scaled[i] += 1
            diff -= 1
        elif scaled[i] > 1:
            scaled[i] -= 1
            diff += 1
        i = (i - 1) % len(scaled)
        guard += 1
    return scaled


def _arc_path(cx: float, cy: float, r: float, start_deg: float, end_deg: float) -> str:
    def _rad(deg: float) -> float:
        return ((deg - 90.0) * math.pi) / 180.0

    x1, y1 = cx + r * math.cos(_rad(start_deg)), cy + r * math.sin(_rad(start_deg))
    x2, y2 = cx + r * math.cos(_rad(end_deg)), cy + r * math.sin(_rad(end_deg))
    large = 1 if abs(end_deg - start_deg) > 180.0 else 0
    return f"M {x1:.2f} {y1:.2f} A {r:.2f} {r:.2f} 0 {large} 1 {x2:.2f} {y2:.2f}"


def _str(val: Any, fallback: str = "") -> str:
    if val is None:
        return fallback
    return str(val)


def _num(val: Any, fallback: float = 0.0) -> float:
    try:
        return float(val)
    except (TypeError, ValueError):
        return fallback


def _as_strings(val: Any, fallback: Optional[List[str]] = None) -> List[str]:
    if isinstance(val, list) and val:
        return [str(x) for x in val]
    return list(fallback or [])


def _as_items(val: Any) -> List[Dict[str, str]]:
    if not isinstance(val, list):
        return []
    out: List[Dict[str, str]] = []
    for i, raw in enumerate(val):
        if isinstance(raw, dict):
            out.append(
                {
                    "code": str(raw.get("code") or f"{i + 1:02d}"),
                    "title": str(raw.get("title") or ""),
                    "body": str(raw.get("body") or ""),
                }
            )
    return out


def _as_bars(val: Any) -> List[Dict[str, Any]]:
    if not isinstance(val, list):
        return []
    out: List[Dict[str, Any]] = []
    for raw in val:
        if isinstance(raw, dict):
            pct = max(0.0, min(100.0, _num(raw.get("pct"), 50.0)))
            out.append(
                {
                    "label": str(raw.get("label") or ""),
                    "display": str(raw.get("display") or f"{round(pct)}%"),
                    "pct": pct,
                }
            )
    return out


def _as_col(val: Any, default_heading: str) -> Dict[str, Any]:
    if isinstance(val, dict):
        pts = val.get("points")
        return {
            "heading": str(val.get("heading") or default_heading),
            "points": [str(p) for p in pts] if isinstance(pts, list) else [],
        }
    return {"heading": default_heading, "points": []}


def _render_block_heading(
    heading: str,
    ix: float,
    iy: float,
    iw: float,
    tokens: Dict[str, Any],
    bpal: Dict[str, Any],
    s: float,
    subtitle: str = "",
) -> Tuple[str, float]:
    if not heading and not subtitle:
        return "", iy
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)
    parts: List[str] = []
    cy = iy
    if heading:
        hz = max(19.0, min(28.0 * s, iw * 0.068))
        cy += hz * 0.88
        lines = _wrap(heading, max(14, int(iw / (hz * 0.55))), 1)
        parts.append(_tspans(lines, ix, cy, hz * 1.15, hz, bpal["fg"], weight=800, extra_attrs=f'font-family="{t_font}"'))
        cy += hz * 0.36
    if subtitle:
        sz = max(14.0, min(20.0 * s, iw * 0.048))
        cy += sz * 0.92
        lines = _wrap(subtitle, max(18, int(iw / (sz * 0.52))), 1)
        parts.append(_tspans(lines, ix, cy, sz * 1.2, sz, bpal["muted"], weight=500, extra_attrs=f'font-family="{l_font}"'))
        cy += sz * 0.45
    return "".join(parts), cy + max(8.0, 14.0 * s)


def _render_image_or_placeholder(
    url: str,
    x: float,
    y: float,
    w: float,
    h: float,
    rx: float,
    fit: str,
    clip_id: str,
    bpal: Dict[str, Any],
    s: float,
    badge: str = "",
) -> str:
    pres = "xMidYMid meet" if fit == "contain" else "xMidYMid slice"
    if url:
        inner = (
            f'<image href="{_e(url)}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" '
            f'preserveAspectRatio="{pres}"/>'
        )
    else:
        inner = (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{_e(bpal["track"])}"/>'
            f'<circle cx="{x+w/2:.1f}" cy="{y+h*0.44:.1f}" r="{min(w,h)*0.14:.1f}" fill="{_e(bpal["accent"])}" fill-opacity="0.24"/>'
            f'<polygon points="{x+w*0.24:.1f},{y+h*0.72:.1f} {x+w*0.44:.1f},{y+h*0.48:.1f} {x+w*0.62:.1f},{y+h*0.66:.1f} {x+w*0.72:.1f},{y+h*0.56:.1f} {x+w*0.82:.1f},{y+h*0.72:.1f}" fill="{_e(bpal["accent"])}" fill-opacity="0.34"/>'
            f'<text x="{x+w/2:.1f}" y="{y+h*0.84:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="800" fill="{_e(bpal["muted"])}" text-anchor="middle" letter-spacing="1.2">UPLOAD IMAGE</text>'
        )
    pill = ""
    if badge:
        pw = min(w - 24 * s, len(badge) * 8.5 * s + 20 * s)
        pill = (
            f'<rect x="{x+12*s:.1f}" y="{y+12*s:.1f}" width="{pw:.1f}" height="{24*s:.1f}" rx="12" fill="{_e(bpal["accent"])}"/>'
            f'<text x="{x+12*s+pw/2:.1f}" y="{y+24*s:.1f}" font-size="{max(9.5,11*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle">{_e(badge.upper())}</text>'
        )
    return (
        f'<defs><clipPath id="{clip_id}"><rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}"/></clipPath></defs>'
        f'<g clip-path="url(#{clip_id})">{inner}</g>{pill}'
    )
