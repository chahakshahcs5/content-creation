"""Curated theme presets, background styling, and adaptive luminance token builder."""

from __future__ import annotations

import base64
import io
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np
from PIL import Image


from .color import _hex_luma, measure_image_luma
from .presets import BUILTIN_THEMES

def get_theme_preset(brand_key: Optional[str]) -> Dict[str, Any]:
    """Return matching built-in theme preset or fall back to warm-parchment."""
    if not brand_key:
        return BUILTIN_THEMES[0]
    key = brand_key.strip().lower()
    for t in BUILTIN_THEMES:
        if t["brand_key"] == key:
            return t
    return BUILTIN_THEMES[0]


def _mix_hex_py(hex_a: str, hex_b: str, t: float) -> str:
    def _p(h: str) -> Optional[tuple[int, int, int]]:
        c = str(h or "").strip().lstrip("#")
        if len(c) == 3:
            c = "".join(ch * 2 for ch in c)
        if len(c) != 6:
            return None
        try:
            return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
        except ValueError:
            return None
    a, b = _p(hex_a), _p(hex_b)
    if not a or not b:
        return hex_a
    r = max(0, min(255, round(a[0] + (b[0] - a[0]) * t)))
    g = max(0, min(255, round(a[1] + (b[1] - a[1]) * t)))
    bl = max(0, min(255, round(a[2] + (b[2] - a[2]) * t)))
    return f"#{r:02x}{g:02x}{bl:02x}"


def resolve_theme_tokens(
    *,
    theme_key: Optional[str] = None,
    bg_bytes: Optional[bytes] = None,
    bg_color: Optional[str] = None,
    polarity: str = "auto",
    accent_override: Optional[str] = None,
    secondary_override: Optional[str] = None,
    gold_override: Optional[str] = None,
    ink_override: Optional[str] = None,
    background_enabled: bool = True,
) -> Dict[str, Any]:
    """Build final contrast-safe color & surface tokens from preset, uploaded BG, or overrides."""
    preset = get_theme_preset(theme_key)
    pal = dict(preset["palette"])
    cfg = dict(preset.get("theme_config") or {})
    has_bg_color = bool(bg_color and bg_color.startswith("#"))

    luma = 240.0 if preset["polarity"] == "light" else 30.0
    if bg_bytes:
        luma = measure_image_luma(bg_bytes)
    elif has_bg_color and bg_color:
        luma = _hex_luma(bg_color)
        pal["canvasBg"] = bg_color
        pal["canvasBgAlt"] = _mix_hex_py(bg_color, "#FFFFFF" if luma < 140.0 else "#000000", 0.06)

    if polarity == "light":
        is_dark = False
    elif polarity == "dark":
        is_dark = True
    elif bg_bytes or has_bg_color:
        is_dark = luma < 140.0
    else:
        is_dark = preset["polarity"] == "dark"

    # When an image or custom base color overrides polarity vs the preset, adapt ink/surface cleanly
    if (bg_bytes or has_bg_color or polarity != "auto") and is_dark != (preset["polarity"] == "dark"):
        if is_dark:
            pal.update({
                "surfaceBg": _mix_hex_py(bg_color, "#FFFFFF", 0.09) if has_bg_color and bg_color else "#111827",
                "surfaceBorder": _mix_hex_py(bg_color, "#FFFFFF", 0.22) if has_bg_color and bg_color else "#334155",
                "ink": "#FFFFFF",
                "inkStrong": "#FFFFFF",
                "body": "#E2E8F0",
                "muted": "#94A3B8",
                "accent": pal.get("accent") if _hex_luma(pal.get("accent", "#FF8547")) > 110 else "#FF8547",
                "secondary": pal.get("secondary") if _hex_luma(pal.get("secondary", "#34D399")) > 110 else "#34D399",
                "hairline": "#334155",
                "footerBg": "#070E1A",
                "footerInk": "#F8FAFC",
            })
        else:
            pal.update({
                "surfaceBg": "#FFFFFF",
                "surfaceBorder": "#CBD5E1",
                "ink": "#0F2342",
                "inkStrong": "#09172E",
                "body": "#243247",
                "muted": "#526277",
                "accent": pal.get("accent") if _hex_luma(pal.get("accent", "#D9480F")) < 160 else "#D9480F",
                "secondary": pal.get("secondary") if _hex_luma(pal.get("secondary", "#116924")) < 160 else "#116924",
                "hairline": "#CBD5E1",
                "footerBg": "#0F2342",
                "footerInk": "#FAF5EB",
            })
    elif has_bg_color and bg_color and is_dark and not bg_bytes:
        pal["surfaceBg"] = _mix_hex_py(bg_color, "#FFFFFF", 0.08)
        pal["surfaceBorder"] = _mix_hex_py(bg_color, "#FFFFFF", 0.2)
    elif has_bg_color and bg_color and not is_dark and not bg_bytes:
        pal["surfaceBg"] = _mix_hex_py(bg_color, "#FFFFFF", 0.65)
        pal["surfaceBorder"] = _mix_hex_py(bg_color, "#0F172A", 0.16)
        pal["hairline"] = _mix_hex_py(bg_color, "#0F172A", 0.14)

    if not background_enabled:
        pal["canvasBg"] = "#FFFFFF" if not is_dark else "#0B1120"
        pal["canvasBgAlt"] = pal["canvasBg"]
        cfg["pattern"] = "none"

    if accent_override and accent_override.startswith("#"):
        pal["accent"] = accent_override
    if secondary_override and secondary_override.startswith("#"):
        pal["secondary"] = secondary_override
    if gold_override and gold_override.startswith("#"):
        pal["gold"] = gold_override
    has_ink_override = bool(ink_override and ink_override.startswith("#"))
    if has_ink_override and ink_override:
        pal["ink"] = ink_override
        pal["inkStrong"] = ink_override
        pal["body"] = _mix_hex_py(ink_override, pal["canvasBg"], 0.14)
        pal["muted"] = _mix_hex_py(ink_override, pal["canvasBg"], 0.36)

    return {
        "brand_key": preset["brand_key"],
        "is_dark": is_dark,
        "has_ink_override": has_ink_override,
        "palette": pal,
        "pattern": cfg.get("pattern", "radial-swoosh"),
        "pattern_seed": _stable_seed(str(preset.get("brand_key", ""))),
        "chrome_style": cfg.get("chromeStyle", "classic"),
        "card_style": cfg.get("cardStyle", "rounded"),
        "font_style": cfg.get("fontStyle", "modern-sans"),
        "scrimOpacity": float(cfg.get("scrimOpacity", 0.2)),
    }


def _stable_seed(text: str) -> int:
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return h
