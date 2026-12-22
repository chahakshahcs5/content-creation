"""Theme backdrop inversion and per-block look-variant palette resolution."""

from __future__ import annotations

from typing import Any, Dict, Optional

from ..svg_renderer.primitives import _hex_luma_255, _mix_hex


def _auto_ink(bg_hex: str, light: str = "#FFFFFF", dark: str = "#0B1324") -> str:
    return dark if _hex_luma_255(bg_hex) > 142 else light


def _resolve_slide_tokens(base_tokens: Dict[str, Any], backdrop: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    if not backdrop or backdrop.get("mode", "inherit") == "inherit":
        return base_tokens
    mode = backdrop.get("mode")
    pal = dict(base_tokens["palette"])
    out = dict(base_tokens)

    if mode == "inverted":
        next_dark = not bool(base_tokens.get("isDark"))
        if next_dark:
            pal.update(
                canvasBg="#0D1526",
                canvasBgAlt="#13203A",
                surfaceBg="#16233D",
                surfaceBorder="#2B3E62",
                ink="#F8FAFC",
                inkStrong="#FFFFFF",
                body="#D8E2F0",
                muted="#94A3B8",
                hairline="#2B3E62",
                footerBg="#070C17",
                footerInk="#F8FAFC",
            )
        else:
            pal.update(
                canvasBg="#FAF6EE",
                canvasBgAlt="#F2EBDD",
                surfaceBg="#FFFFFF",
                surfaceBorder="#D5CCBC",
                ink="#0F2342",
                inkStrong="#081529",
                body="#253349",
                muted="#5B6779",
                hairline="#D5CCBC",
                footerBg="#0F2342",
                footerInk="#FAF6EE",
            )
        out["isDark"] = next_dark
        out["palette"] = pal
        return out

    if mode in ("accent-flood", "secondary-flood", "custom-color"):
        bg = (
            pal["accent"]
            if mode == "accent-flood"
            else pal["secondary"]
            if mode == "secondary-flood"
            else str(backdrop.get("color") or pal["canvasBg"])
        )
        is_dark = _hex_luma_255(bg) < 145
        ink = _auto_ink(bg)
        pal.update(
            canvasBg=bg,
            canvasBgAlt=_mix_hex(bg, "#FFFFFF" if is_dark else "#000000", 0.08),
            surfaceBg=_mix_hex(bg, "#FFFFFF", 0.14 if is_dark else 0.72),
            surfaceBorder=_mix_hex(bg, ink, 0.25),
            ink=ink,
            inkStrong=ink,
            body=_mix_hex(ink, bg, 0.14),
            muted=_mix_hex(ink, bg, 0.34),
            hairline=_mix_hex(ink, bg, 0.65),
            accent=pal.get("gold", "#FDE68A") if is_dark else _mix_hex(bg, "#0B1324", 0.55),
            secondary=_mix_hex(ink, bg, 0.22),
            footerBg=_mix_hex(bg, "#000000", 0.3 if is_dark else 0.78),
            footerInk="#FFFFFF",
        )
        out["isDark"] = is_dark
        out["palette"] = pal
        out["pattern"] = backdrop.get("patternOverride") or "soft-arcs"
        return out

    return base_tokens


def _resolve_block_palette(
    look: str,
    tokens: Dict[str, Any],
    style: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    style = style or {}
    pal = tokens["palette"]
    accent = style.get("accentOverride") or pal["accent"]
    secondary = style.get("secondaryOverride") or pal["secondary"]
    gold = pal.get("gold") or "#D97706"
    is_dark_theme = bool(tokens.get("isDark"))

    bg: Optional[str] = pal["surfaceBg"]
    bg_alt: Optional[str] = None
    fg = pal["inkStrong"]
    body = pal["body"]
    muted = pal["muted"]
    border: Optional[str] = pal["surfaceBorder"]
    border_w = 1.6
    fill_op = 1.0
    shadow_off = 0.0
    shadow_col = pal["inkStrong"]
    use_grad = False
    use_theme_card = False

    if look == "editorial-open":
        bg = None
        border = None
        border_w = 0.0
    elif look == "accent-punch":
        bg = accent
        border = None
        fg = _auto_ink(accent)
        body = _mix_hex(fg, accent, 0.14)
        muted = _mix_hex(fg, accent, 0.28)
        accent = fg
    elif look == "secondary-punch":
        bg = secondary
        border = None
        fg = _auto_ink(secondary)
        body = _mix_hex(fg, secondary, 0.14)
        muted = _mix_hex(fg, secondary, 0.28)
        accent = fg
    elif look == "dark-invert":
        bg = "#F8F5EE" if is_dark_theme else "#0F1B33"
        border = "#E2DDD1" if is_dark_theme else "#243656"
        fg = _auto_ink(bg)
        body = _mix_hex(fg, bg, 0.15)
        muted = _mix_hex(fg, bg, 0.36)
    elif look == "soft-tint":
        bg = _mix_hex(pal["canvasBg"], accent, 0.22 if is_dark_theme else 0.11)
        border = _mix_hex(pal["canvasBg"], accent, 0.32)
    elif look == "gradient-vivid":
        bg = accent
        bg_alt = secondary
        use_grad = True
        border = None
        mid = _mix_hex(accent, secondary, 0.5)
        fg = _auto_ink(mid)
        body = _mix_hex(fg, mid, 0.12)
        muted = _mix_hex(fg, mid, 0.26)
        accent = fg
    elif look == "brutalist-pop":
        bg = pal["surfaceBg"]
        border = accent if is_dark_theme else pal["inkStrong"]
        border_w = 2.6
        shadow_off = 7.0
        shadow_col = border
    elif look == "glass-frost":
        bg = "#1E293B" if is_dark_theme else "#FFFFFF"
        fill_op = 0.62 if is_dark_theme else 0.74
    elif look == "outline-wire":
        bg = None
        border = accent
        border_w = 2.0
    elif look == "gold-luxe":
        bg = _mix_hex(pal["surfaceBg"] if is_dark_theme else "#FFFFFF", gold, 0.1)
        border = gold
        border_w = 2.0
    else:
        use_theme_card = True

    if style.get("bgOverride"):
        bg = str(style["bgOverride"])
        use_grad = False
        use_theme_card = False
        if style.get("autoContrast", True) and not style.get("fgOverride"):
            fg = _auto_ink(bg)
            body = _mix_hex(fg, bg, 0.14)
            muted = _mix_hex(fg, bg, 0.34)
    if style.get("fgOverride"):
        fg = str(style["fgOverride"])
        body = _mix_hex(fg, bg or pal["canvasBg"], 0.14)
        muted = _mix_hex(fg, bg or pal["canvasBg"], 0.34)

    ref_bg = bg or pal["canvasBg"]
    dark_surf = _hex_luma_255(ref_bg) < 140
    series = [
        accent if bg not in (accent, None) or look not in ("accent-punch", "secondary-punch") else pal["accent"],
        secondary,
        gold,
        _mix_hex(pal["accent"], pal["secondary"], 0.5),
        _mix_hex(pal["accent"], "#FFFFFF" if dark_surf else "#0F172A", 0.3),
        _mix_hex(pal["secondary"], "#FFFFFF" if dark_surf else "#0F172A", 0.3),
    ]
    return {
        "bg": bg,
        "bgAlt": bg_alt,
        "fg": fg,
        "body": body,
        "muted": muted,
        "accent": accent,
        "secondary": secondary,
        "gold": gold,
        "border": border,
        "borderW": border_w,
        "fillOp": fill_op,
        "shadowOff": shadow_off,
        "shadowCol": shadow_col,
        "useGrad": use_grad,
        "useThemeCard": use_theme_card,
        "isDark": dark_surf,
        "series": series,
        "track": _mix_hex(ref_bg, "#FFFFFF" if dark_surf else "#0F172A", 0.14),
    }
