"""Curated theme presets, background styling, and adaptive luminance token builder."""

from __future__ import annotations

import base64
import io
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np
from PIL import Image


def _hex_luma(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return 240.0
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def encode_image_data_uri(image_bytes: bytes, ext: str = "png") -> str:
    b64 = base64.b64encode(image_bytes).decode("ascii")
    clean_ext = ext.lower().lstrip(".") or "png"
    mime = "image/jpeg" if clean_ext in {"jpg", "jpeg"} else ("image/svg+xml" if clean_ext == "svg" else f"image/{clean_ext}")
    return f"data:{mime};base64,{b64}"


def measure_image_luma(image_bytes: bytes) -> float:
    """Estimate median canvas luminance (0..255) from raster image bytes."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as im:
            rgb = im.convert("RGB").resize((120, 150), Image.Resampling.BILINEAR)
            arr = np.asarray(rgb, dtype=np.float32)
            luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
            return float(np.median(luma))
    except Exception:
        return 240.0


