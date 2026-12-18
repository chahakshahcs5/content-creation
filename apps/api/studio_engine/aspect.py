"""Flexible aspect ratio and canvas geometry resolver for PPTs, infographics, and covers."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Dict, Literal, Optional

Orientation = Literal["portrait", "square", "landscape"]


@dataclass(frozen=True)
class AspectSpec:
    key: str
    label: str
    width: int
    height: int
    pptx_width_in: float
    pptx_height_in: float
    orientation: Orientation
    ratio_text: str


ASPECT_PRESETS: Dict[str, Dict[str, object]] = {
    "4:5": {"label": "Instagram Portrait (4:5)", "width": 1080, "height": 1350, "ratio_text": "4:5"},
    "1:1": {"label": "Square Social (1:1)", "width": 1080, "height": 1080, "ratio_text": "1:1"},
    "9:16": {"label": "Vertical Story / Reel (9:16)", "width": 1080, "height": 1920, "ratio_text": "9:16"},
    "16:9": {"label": "Widescreen Deck (16:9)", "width": 1920, "height": 1080, "ratio_text": "16:9"},
    "4:3": {"label": "Classic Presentation (4:3)", "width": 1440, "height": 1080, "ratio_text": "4:3"},
    "a4": {"label": "A4 Editorial Poster", "width": 1240, "height": 1754, "ratio_text": "1:1.414"},
}


def _classify_orientation(w: int, h: int) -> Orientation:
    ratio = w / max(1, h)
    if ratio > 1.12:
        return "landscape"
    if ratio < 0.90:
        return "portrait"
    return "square"


def _gcd(a: int, b: int) -> int:
    while b:
        a, b = b, a % b
    return max(1, a)


def _clamp_dim(val: int, lo: int = 480, hi: int = 3840) -> int:
    return max(lo, min(hi, val))


def resolve_aspect(
    aspect: Optional[str] = None,
    width: Optional[int] = None,
    height: Optional[int] = None,
) -> AspectSpec:
    """Resolve preset key ('4:5', '16:9', 'a4'), 'W:H' ratio, or 'WxH' pixel dimensions."""
    if width and height:
        w = _clamp_dim(int(width))
        h = _clamp_dim(int(height))
        g = _gcd(w, h)
        ratio_text = f"{w // g}:{h // g}" if (w // g) <= 30 and (h // g) <= 30 else f"{w}x{h}"
        return AspectSpec(
            key="custom",
            label=f"Custom ({w}x{h})",
            width=w,
            height=h,
            pptx_width_in=round(10.0, 4) if w >= h else round(10.0 * (w / h), 4),
            pptx_height_in=round(10.0 * (h / w), 4) if w >= h else round(10.0, 4),
            orientation=_classify_orientation(w, h),
            ratio_text=ratio_text,
        )

    raw = (aspect or "4:5").strip().lower()
    if raw in ASPECT_PRESETS:
        p = ASPECT_PRESETS[raw]
        w = int(p["width"])
        h = int(p["height"])
        # Preserve canonical 10in x 12.5in for 4:5 Instagram workflow
        if raw == "4:5":
            pw, ph = 10.0, 12.5
        elif w >= h:
            pw, ph = 13.3333 if raw == "16:9" else 10.0, round((13.3333 if raw == "16:9" else 10.0) * (h / w), 4)
        else:
            pw, ph = round(10.0 * (w / h), 4), 10.0
        return AspectSpec(
            key=raw,
            label=str(p["label"]),
            width=w,
            height=h,
            pptx_width_in=pw,
            pptx_height_in=ph,
            orientation=_classify_orientation(w, h),
            ratio_text=str(p["ratio_text"]),
        )

    # Parse WxH (e.g., 1200x1500)
    m_px = re.fullmatch(r"(\d{3,4})\s*[x×]\s*(\d{3,4})", raw)
    if m_px:
        return resolve_aspect(width=int(m_px.group(1)), height=int(m_px.group(2)))

    # Parse W:H ratio (e.g., 3:4, 21:9, 2:3)
    m_ratio = re.fullmatch(r"(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)", raw)
    if m_ratio:
        rw = float(m_ratio.group(1))
        rh = float(m_ratio.group(2))
        if rw <= 0 or rh <= 0:
            raise ValueError(f"Invalid aspect ratio: {aspect}")
        base = 1080.0
        if rw >= rh:
            h = _clamp_dim(int(round(base)))
            w = _clamp_dim(int(round(base * (rw / rh))))
        else:
            w = _clamp_dim(int(round(base)))
            h = _clamp_dim(int(round(base * (rh / rw))))
        return AspectSpec(
            key="custom",
            label=f"Custom ({m_ratio.group(1)}:{m_ratio.group(2)})",
            width=w,
            height=h,
            pptx_width_in=round(10.0, 4) if w >= h else round(10.0 * (w / h), 4),
            pptx_height_in=round(10.0 * (h / w), 4) if w >= h else round(10.0, 4),
            orientation=_classify_orientation(w, h),
            ratio_text=f"{m_ratio.group(1)}:{m_ratio.group(2)}",
        )

    raise ValueError(f"Unsupported aspect ratio format: {aspect}")
