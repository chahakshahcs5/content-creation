"""Pure blocks-v2 Python renderer & layout engine mirroring apps/next/src/lib/studio/blocks/.

Canonical source lives in templates/engine/blocks/ and is synced to apps/api/studio_engine/
via `python templates/sync_engine.py`.
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Tuple

from ..aspect import AspectSpec
from ..svg_renderer.cover import render_cover_svg
from ..svg_renderer.primitives import (
    _contrast_text_on,
    _e,
    _font_family,
    _hex_luma_255,
    _mix_hex,
    _motif_diagram,
    _render_backdrop,
    _render_chrome,
    _render_styled_card,
    _sanitize_svg_for_raster,
    _short_svg_id,
    _tspans,
    _wrap,
)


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
    l_font = _font_family("label", tokens)
    parts: List[str] = []
    cy = iy
    if heading:
        hz = max(13.0, 18.0 * s)
        cy += hz * 0.9
        parts.append(
            f'<text x="{ix:.1f}" y="{cy:.1f}" font-size="{hz:.1f}" font-weight="900" '
            f'fill="{_e(bpal["accent"])}" letter-spacing="1.4" font-family="{l_font}">{_e(heading.upper())}</text>'
        )
        cy += 10.0 * s
    if subtitle:
        sz = max(11.0, 14.0 * s)
        lines = _wrap(subtitle, max(18, int(iw / (sz * 0.54))), 1)
        parts.append(_tspans(lines, ix, cy + sz * 0.85, sz * 1.25, sz, bpal["muted"], weight=600))
        cy += sz * 1.25 + 6.0 * s
    return "".join(parts), cy + 6.0 * s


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


def _render_block_svg(
    block: Dict[str, Any],
    x: float,
    y: float,
    w: float,
    h: float,
    tokens: Dict[str, Any],
    s: float,
    seed: str,
) -> str:
    bpal = _resolve_block_palette(str(block.get("lookVariant") or "theme-default"), tokens, block.get("style"))
    bid = str(block.get("id") or "")
    clip_id = f"pybc-{_short_svg_id(f'{seed}-{bid}-{x:.0f}-{y:.0f}')}"
    rx = min(20.0 * s, min(w, h) * 0.42)
    pad = max(2.0, 6.0 * s) if (bpal["bg"] is None and bpal["border"] is None) else max(10.0, min(26.0, 20.0 * s))
    defs = f'<clipPath id="{clip_id}"><rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}"/></clipPath>'
    shell = ""
    if bpal["useThemeCard"] and bpal["bg"] is not None:
        shell = _render_styled_card(
            x=x, y=y, w=w, h=h, rx=max(6.0, rx),
            stroke_color=bpal["border"] or tokens["palette"]["surfaceBorder"],
            stroke_width=bpal["borderW"],
            accent_bar_color=bpal["accent"],
            top_bar=False,
            pal={**tokens["palette"], "surfaceBg": bpal["bg"]},
            tokens=tokens, s=s,
        )
    elif bpal["bg"] is not None or bpal["border"] is not None:
        if bpal["shadowOff"] > 0:
            off = bpal["shadowOff"] * s
            shell += f'<rect x="{x+off:.1f}" y="{y+off:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{_e(bpal["shadowCol"])}"/>'
        fill = "none"
        if bpal["bg"] is not None:
            if bpal["useGrad"] and bpal["bgAlt"]:
                gid = f"{clip_id}-g"
                defs += f'<linearGradient id="{gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="{_e(bpal["bg"])}"/><stop offset="100%" stop-color="{_e(bpal["bgAlt"])}"/></linearGradient>'
                fill = f"url(#{gid})"
            else:
                fill = _e(bpal["bg"])
        st = f' stroke="{_e(bpal["border"])}" stroke-width="{bpal["borderW"]*max(0.7,s):.1f}"' if bpal["border"] else ""
        op = f' fill-opacity="{bpal["fillOp"]:.2f}"' if bpal["fillOp"] < 1 else ""
        shell += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{fill}"{op}{st}/>'

    ix, iy, iw, ih = x + pad, y + pad, max(24.0, w - 2 * pad), max(24.0, h - 2 * pad)
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)
    ref_bg = bpal["bg"] or tokens["palette"]["canvasBg"]
    btype = str(block.get("type") or "headline")
    v = str(block.get("variant") or "")
    d = block.get("data") or {}
    parts: List[str] = []

    if btype == "headline":
        eye = _str(d.get("eyebrow"))
        title = _str(d.get("title"), "Headline Goes Here")
        sub = _str(d.get("subtitle"))
        is_center = v == "centered-poster"
        anc = "middle" if is_center else "start"
        tx = ix + iw / 2 if is_center else ix
        cy = iy
        if eye:
            ez = max(13.0, min(20.0 * s, iw * 0.032))
            if v == "badge-kicker":
                bw = min(iw * 0.85, max(100.0 * s, len(eye) * ez * 0.72 + 28.0 * s))
                bx = ix + (iw - bw) / 2 if is_center else ix
                bh = ez * 1.65
                parts.append(f'<rect x="{bx:.1f}" y="{cy:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["accent"])}"/>')
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{cy+bh*0.68:.1f}" font-size="{ez:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" letter-spacing="1.4" font-family="{l_font}">{_e(eye.upper())}</text>')
                cy += bh + 12 * s
            else:
                cy += ez * 0.9
                parts.append(f'<text x="{tx:.1f}" y="{cy:.1f}" font-size="{ez:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="{anc}" letter-spacing="1.8" font-family="{l_font}">{_e(eye.upper())}</text>')
                cy += 10 * s
                if v == "split-rule":
                    parts.append(f'<line x1="{ix:.1f}" y1="{cy:.1f}" x2="{ix+iw:.1f}" y2="{cy:.1f}" stroke="{_e(bpal["fg"])}" stroke-width="2.4"/>')
                    parts.append(f'<line x1="{ix:.1f}" y1="{cy+5*s:.1f}" x2="{ix+iw:.1f}" y2="{cy+5*s:.1f}" stroke="{_e(bpal["gold"])}" stroke-width="1.2"/>')
                    cy += 14 * s
        rem_h = max(40.0, iy + ih - cy - (ih * 0.28 if sub else 0.0))
        tsz = max(22.0, min(54.0 * s, iw * 0.088, rem_h * 0.65))
        lines = _wrap(title, max(12, int(iw / (tsz * 0.56))), max_lines=3 if ih > 150 * s else 2)
        lh = tsz * 1.1
        if v == "highlight-marker":
            bw = min(10.0 * s, 8.0)
            parts.append(f'<rect x="{ix:.1f}" y="{cy+4*s:.1f}" width="{bw:.1f}" height="{len(lines)*lh:.1f}" rx="3" fill="{_e(bpal["accent"])}"/>')
            parts.append(_tspans(lines, ix + bw + 16 * s, cy + tsz * 0.9, lh, tsz, bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        else:
            parts.append(_tspans(lines, tx, cy + tsz * 0.9, lh, tsz, bpal["fg"], weight=900, anchor=anc, extra_attrs=f'font-family="{t_font}"'))
        sy = cy + tsz * 0.9 + max(0, len(lines) - 1) * lh + max(10.0, 14.0 * s)
        if sub and sy < iy + ih - 12 * s:
            ssz = max(14.0, min(23.0 * s, iw * 0.04))
            parts.append(_tspans(_wrap(sub, max(18, int(iw / (ssz * 0.52))), 2), tx, sy + ssz * 0.72, ssz * 1.28, ssz, bpal["body"], weight=500, anchor=anc))

    elif btype == "hero_stat":
        val = _str(d.get("value"), "0")
        lbl = _str(d.get("label"))
        eye = _str(d.get("eyebrow"))
        delta = _str(d.get("delta"))
        cx = ix + iw / 2
        vsz = max(30.0, min(82.0 * s, ih * 0.36, iw * 0.24))
        if v == "ribbon-banner":
            lw = iw * 0.48
            parts.append(f'<text x="{ix:.1f}" y="{iy+ih*0.52:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<line x1="{ix+lw:.1f}" y1="{iy+ih*0.16:.1f}" x2="{ix+lw:.1f}" y2="{iy+ih*0.84:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.22" stroke-width="2"/>')
            rx_x = ix + lw + 18 * s
            rw = max(40.0, iw - lw - 18 * s)
            if eye:
                parts.append(f'<text x="{rx_x:.1f}" y="{iy+ih*0.32:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" letter-spacing="1.4" font-family="{l_font}">{_e(eye.upper())}</text>')
            parts.append(_tspans(_wrap(lbl, max(12, int(rw / (17 * s * 0.53))), 3), rx_x, iy + ih * 0.55, 22 * s, max(13.0, 18 * s), bpal["body"], weight=600))
        else:
            if v == "badge-pill" and (delta or eye):
                tag = (delta or eye).upper()
                pw = min(iw * 0.8, len(tag) * 8.5 * s + 28 * s)
                parts.append(f'<rect x="{cx-pw/2:.1f}" y="{iy+6*s:.1f}" width="{pw:.1f}" height="{26*s:.1f}" rx="13" fill="{_e(bpal["gold"])}"/>')
                parts.append(f'<text x="{cx:.1f}" y="{iy+20*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["gold"]))}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(tag)}</text>')
            elif eye:
                parts.append(f'<text x="{cx:.1f}" y="{iy+18*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" text-anchor="middle" letter-spacing="1.6" font-family="{l_font}">{_e(eye.upper())}</text>')
            if v == "oversized-watermark":
                parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.46:.1f}" font-size="{vsz*1.48:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" fill-opacity="0.1" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.48:.1f}" font-size="{vsz:.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(val)}</text>')
            parts.append(f'<rect x="{cx-34*s:.1f}" y="{iy+ih*0.66:.1f}" width="{68*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(bpal["gold"])}"/>')
            parts.append(_tspans(_wrap(lbl, max(14, int(iw / (16 * s * 0.54))), 2), cx, iy + ih * 0.8, 21 * s, max(12.0, 17.0 * s), bpal["body"], weight=600, anchor="middle"))

    elif btype == "kpi_strip":
        items = _as_items(d.get("items"))[:4]
        n = max(1, len(items))
        gap = max(10.0, 14.0 * s)
        cw = (iw - gap * (n - 1)) / n
        for i, it in enumerate(items):
            cx = ix + i * (cw + gap)
            col = bpal["series"][i % len(bpal["series"])]
            if v == "accent-blocks":
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{ih:.1f}" rx="{14*s:.1f}" fill="{_e(col)}"/>')
                ink = _auto_ink(col)
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*0.42:.1f}" font-size="{max(20.0,min(34*s,cw*0.22)):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.58))), 2), cx + cw / 2, iy + ih * 0.72, 18 * s, max(11.0, 14 * s), ink, weight=600, anchor="middle"))
            elif v in ("open-ruled", "inline-divider"):
                if i > 0:
                    parts.append(f'<line x1="{cx-gap/2:.1f}" y1="{iy+ih*0.14:.1f}" x2="{cx-gap/2:.1f}" y2="{iy+ih*0.86:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.5"/>')
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*0.42:.1f}" font-size="{max(20.0,min(36*s,cw*0.24)):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.56))), 2), cx + cw / 2, iy + ih * 0.74, 18 * s, max(11.0, 14 * s), bpal["muted"], weight=700, anchor="middle"))
            else:
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{ih:.1f}" rx="{12*s:.1f}" fill="{_e(bpal["track"])}" fill-opacity="0.55" stroke="{_e(bpal["border"] or tokens["palette"]["surfaceBorder"])}" stroke-width="1.2"/>')
                parts.append(f'<rect x="{cx:.1f}" y="{iy:.1f}" width="{cw:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(col)}"/>')
                if v == "numbered-badges":
                    parts.append(f'<circle cx="{cx+cw/2:.1f}" cy="{iy+24*s:.1f}" r="{12*s:.1f}" fill="{_e(col)}"/>')
                    parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+24*s:.1f}" font-size="{11*s:.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{cx+cw/2:.1f}" y="{iy+ih*(0.56 if v=="numbered-badges" else 0.44):.1f}" font-size="{max(19.0,min(34*s,cw*0.22)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(10, int(cw / (13 * s * 0.56))), 2), cx + cw / 2, iy + ih * 0.78, 17 * s, max(11.0, 14 * s), bpal["muted"], weight=700, anchor="middle"))

    elif btype == "donut_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(60.0, iy + ih - next_y)
        is_side = v == "ring-legend-split" or iw > rem_h * 1.25
        r_outer = min(iw * 0.25 if is_side else iw * 0.34, rem_h * (0.56 if v == "half-arc" else 0.41 if is_side else 0.34))
        sw = max(14.0, r_outer * 0.38)
        cx = ix + r_outer + sw * 0.6 if is_side else ix + iw / 2
        cy = next_y + r_outer + 14 * s if v == "half-arc" else (next_y + rem_h / 2 if is_side else next_y + r_outer + sw * 0.55)
        if v == "nested-concentric":
            for i, b in enumerate(bars[:4]):
                rr = r_outer - i * (sw * 0.54)
                if rr < 14:
                    continue
                sw_i = max(8.0, sw * 0.4)
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rr:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw_i:.1f}"/>')
                parts.append(f'<path d="{_arc_path(cx, cy, rr, 0.0, max(12.0, min(358.0, (b["pct"]/100.0)*358.0)))}" fill="none" stroke="{_e(col)}" stroke-width="{sw_i:.1f}" stroke-linecap="round"/>')
        elif v == "half-arc":
            cur = -90.0
            for i, b in enumerate(bars):
                span = (b["pct"] / total) * 180.0
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<path d="{_arc_path(cx, cy, r_outer, cur + 1.5, cur + span - 1.5)}" fill="none" stroke="{_e(col)}" stroke-width="{sw:.1f}"/>')
                cur += span
            parts.append(f'<text x="{cx:.1f}" y="{cy-r_outer*0.16:.1f}" font-size="{max(18.0,r_outer*0.42):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(_str(d.get("centerValue"), "100%"))}</text>')
        else:
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_outer:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}"/>')
            cur = 0.0
            for i, b in enumerate(bars):
                span = (b["pct"] / total) * 360.0
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<path d="{_arc_path(cx, cy, r_outer, cur + 1.2, min(cur + span - 1.2, cur + 358.8))}" fill="none" stroke="{_e(col)}" stroke-width="{sw:.1f}"/>')
                cur += span
            parts.append(f'<text x="{cx:.1f}" y="{cy-4*s:.1f}" font-size="{max(16.0,r_outer*0.42):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(_str(d.get("centerValue"), "100%"))}</text>')
            parts.append(f'<text x="{cx:.1f}" y="{cy+r_outer*0.28:.1f}" font-size="{max(9.0,11*s):.1f}" font-weight="800" fill="{_e(bpal["muted"])}" text-anchor="middle" letter-spacing="1.2" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "TOTAL").upper())}</text>')
        lx = cx + r_outer + sw * 0.9 + 12 * s if is_side else ix
        ly_start = next_y + max(8.0, (rem_h - len(bars) * 32 * s) / 2) if is_side else cy + (22 * s if v == "half-arc" else r_outer + sw * 0.72)
        l_row_h = max(22.0, min(34.0 * s, (iy + ih - ly_start) / max(1, len(bars))))
        for i, b in enumerate(bars):
            ly = ly_start + i * l_row_h
            if ly > iy + ih - 8:
                continue
            col = bpal["series"][i % len(bpal["series"])]
            lbl_txt = f"{b['label'][:15]}…" if (len(b["label"]) > 16 and not is_side) else b["label"]
            parts.append(f'<rect x="{lx:.1f}" y="{ly+l_row_h*0.25:.1f}" width="{12*s:.1f}" height="{12*s:.1f}" rx="3" fill="{_e(col)}"/>')
            parts.append(f'<text x="{lx+19*s:.1f}" y="{ly+l_row_h*0.46:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["body"])}" dominant-baseline="middle" font-family="{l_font}">{_e(lbl_txt)}</text>')
            parts.append(f'<text x="{ix+iw:.1f}" y="{ly+l_row_h*0.46:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')

    elif btype == "bar_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:6]
        rem_h = max(40.0, iy + ih - next_y)
        n = max(1, len(bars))
        if v == "vertical-columns":
            chart_h = rem_h - 34 * s
            base_y = next_y + chart_h
            slot_w = iw / n
            bw = min(68.0 * s, slot_w * 0.62)
            parts.append(f'<line x1="{ix:.1f}" y1="{base_y:.1f}" x2="{ix+iw:.1f}" y2="{base_y:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.3" stroke-width="1.6"/>')
            for i, b in enumerate(bars):
                bh = max(8.0, (b["pct"] / 100.0) * (chart_h - 26 * s))
                bx = ix + i * slot_w + (slot_w - bw) / 2
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<rect x="{bx:.1f}" y="{base_y-bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="6" fill="{_e(col)}"/>')
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y-bh-8*s:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(b["display"])}</text>')
                lbl = f"{b['label'][:11]}…" if len(b["label"]) > 12 else b["label"]
                parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y+20*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(lbl)}</text>')
        elif v == "lollipop-stems":
            row_h = rem_h / n
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
                sy = ry + row_h * 0.7
                end_x = ix + (b["pct"] / 100.0) * (iw - 10 * s)
                parts.append(f'<line x1="{ix:.1f}" y1="{sy:.1f}" x2="{ix+iw:.1f}" y2="{sy:.1f}" stroke="{_e(bpal["track"])}" stroke-width="3" stroke-linecap="round"/>')
                parts.append(f'<line x1="{ix:.1f}" y1="{sy:.1f}" x2="{end_x:.1f}" y2="{sy:.1f}" stroke="{_e(col)}" stroke-width="5" stroke-linecap="round"/>')
                parts.append(f'<circle cx="{end_x:.1f}" cy="{sy:.1f}" r="{max(7.0,10*s):.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="2.5"/>')
        elif v == "segmented-meter":
            row_h = rem_h / n
            segs = 12
            sg = 4 * s
            seg_w = (iw - sg * (segs - 1)) / segs
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                filled = round((b["pct"] / 100.0) * segs)
                parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
                sy = ry + row_h * 0.48
                sh = max(10.0, min(20.0 * s, row_h * 0.34))
                for k in range(segs):
                    parts.append(f'<rect x="{ix+k*(seg_w+sg):.1f}" y="{sy:.1f}" width="{seg_w:.1f}" height="{sh:.1f}" rx="3" fill="{_e(col if k < filled else bpal["track"])}"/>')
        elif v == "ranked-pills":
            row_h = rem_h / n
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                bh = max(24.0, min(40.0 * s, row_h * 0.68))
                bw = max(iw * 0.28, (b["pct"] / 100.0) * iw)
                parts.append(f'<rect x="{ix:.1f}" y="{ry+(row_h-bh)/2:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+(row_h-bh)/2:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+16*s:.1f}" y="{ry+row_h/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(_auto_ink(col))}" dominant-baseline="middle" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw-14*s:.1f}" y="{ry+row_h/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col) if b["pct"] > 82 else bpal["fg"])}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
        else:
            row_h = max(22.0, rem_h / n)
            for i, b in enumerate(bars):
                ry = next_y + i * row_h
                col = bpal["series"][i % len(bpal["series"])]
                bh = max(10.0, min(20.0 * s, row_h * 0.3))
                parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,19*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
                parts.append(f'<text x="{ix+iw:.1f}" y="{ry+row_h*0.34:.1f}" font-size="{max(13.0,19*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+row_h*0.5:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+row_h*0.5:.1f}" width="{max(bh, iw*(b["pct"]/100.0)):.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(col)}"/>')

    elif btype == "stacked_bar":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(40.0, iy + ih - next_y)
        bar_h = max(28.0, min(54.0 * s, rem_h * 0.38))
        cur_x = ix
        for i, b in enumerate(bars):
            seg_w = max(12.0, (b["pct"] / total) * iw)
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{cur_x:.1f}" y="{next_y:.1f}" width="{max(4.0,seg_w-3*s):.1f}" height="{bar_h:.1f}" rx="5" fill="{_e(col)}"/>')
            if seg_w > 54 * s:
                parts.append(f'<text x="{cur_x+seg_w/2:.1f}" y="{next_y+bar_h/2:.1f}" font-size="{max(11.0,15*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
            cur_x += seg_w
        ly = next_y + bar_h + 18 * s
        cw = iw / max(1, 2 if len(bars) > 2 else len(bars))
        for i, b in enumerate(bars):
            gy = ly + (i // 2) * max(28.0, 34.0 * s)
            if gy > iy + ih - 8:
                continue
            gx = ix + (i % 2) * cw
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{gx:.1f}" y="{gy-7*s:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{gx+22*s:.1f}" y="{gy:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{l_font}">{_e(b["display"])} — {_e(b["label"])}</text>')

    elif btype == "gauge_dial":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        pct = max(0.0, min(100.0, _num(d.get("value"), 74.0)))
        display = _str(d.get("display"), f"{round(pct)}%")
        target_lbl = _str(d.get("targetLabel"))
        rem_h = max(50.0, iy + ih - next_y)
        cx = ix + iw / 2
        if v == "linear-threshold":
            bh = max(22.0, min(34.0 * s, rem_h * 0.34))
            by = next_y + rem_h * 0.36
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{max(bh, (pct/100.0)*iw):.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["accent"])}"/>')
            mx = ix + 0.85 * iw
            parts.append(f'<line x1="{mx:.1f}" y1="{by-10*s:.1f}" x2="{mx:.1f}" y2="{by+bh+10*s:.1f}" stroke="{_e(bpal["gold"])}" stroke-width="3"/>')
            parts.append(f'<text x="{ix:.1f}" y="{by-14*s:.1f}" font-size="{max(20.0,32*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(display)}</text>')
            if target_lbl:
                parts.append(f'<text x="{ix:.1f}" y="{by+bh+28*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(target_lbl)}</text>')
        elif v == "ring-progress":
            r = min(iw * 0.3, rem_h * 0.36)
            cy = next_y + rem_h * 0.48
            sw = max(12.0, r * 0.28)
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}"/>')
            parts.append(f'<path d="{_arc_path(cx, cy, r, 0.0, min(358.0, (pct/100.0)*360.0))}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
            parts.append(f'<text x="{cx:.1f}" y="{cy:.1f}" font-size="{max(22.0,r*0.56):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(display)}</text>')
        else:
            r = min(iw * 0.38, rem_h * 0.62)
            cy = next_y + r + 18 * s
            sw = max(14.0, r * 0.24)
            if v == "tick-speedometer":
                ticks = 20
                for i in range(ticks + 1):
                    deg = -90.0 + (180.0 * i) / ticks
                    rad = ((deg - 90.0) * math.pi) / 180.0
                    active = i <= round((pct / 100.0) * ticks)
                    parts.append(f'<line x1="{cx+(r-sw*0.6)*math.cos(rad):.1f}" y1="{cy+(r-sw*0.6)*math.sin(rad):.1f}" x2="{cx+r*math.cos(rad):.1f}" y2="{cy+r*math.sin(rad):.1f}" stroke="{_e(bpal["accent"] if active else bpal["track"])}" stroke-width="{6*s:.1f}" stroke-linecap="round"/>')
            else:
                parts.append(f'<path d="{_arc_path(cx, cy, r, -90.0, 90.0)}" fill="none" stroke="{_e(bpal["track"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
                parts.append(f'<path d="{_arc_path(cx, cy, r, -90.0, -90.0 + (pct/100.0)*180.0)}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
            parts.append(f'<text x="{cx:.1f}" y="{cy-r*0.16:.1f}" font-size="{max(24.0,r*0.44):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(display)}</text>')
            if target_lbl:
                parts.append(f'<text x="{cx:.1f}" y="{cy+24*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(target_lbl)}</text>')

    elif btype == "waffle_grid":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:4]
        total = max(1.0, sum(b["pct"] for b in bars))
        rem_h = max(60.0, iy + ih - next_y)
        cells: List[str] = []
        for i, b in enumerate(bars):
            cnt = round((b["pct"] / total) * 100)
            for _ in range(cnt):
                if len(cells) < 100:
                    cells.append(bpal["series"][i % len(bpal["series"])])
        while len(cells) < 100:
            cells.append(bpal["track"])
        side_grid = iw > rem_h * 1.15
        grid_sz = min(rem_h * 0.94, iw * (0.48 if side_grid else 0.8))
        gap = max(2.5, grid_sz * 0.025)
        cell = (grid_sz - gap * 9) / 10.0
        gx = ix if side_grid else ix + (iw - grid_sz) / 2
        gy = next_y + ((rem_h - grid_sz) / 2) * (1.0 if side_grid else 0.25)
        for idx in range(100):
            r_i, c_i = divmod(idx, 10)
            cx_c, cy_c = gx + c_i * (cell + gap), gy + r_i * (cell + gap)
            if v == "dots-10x10":
                parts.append(f'<circle cx="{cx_c+cell/2:.1f}" cy="{cy_c+cell/2:.1f}" r="{cell*0.46:.1f}" fill="{_e(cells[idx])}"/>')
            else:
                crx = cell * 0.28 if v == "rounded-tiles-10x10" else 2.0
                parts.append(f'<rect x="{cx_c:.1f}" y="{cy_c:.1f}" width="{cell:.1f}" height="{cell:.1f}" rx="{crx:.1f}" fill="{_e(cells[idx])}"/>')
        lx = gx + grid_sz + 26 * s if side_grid else ix
        ly = next_y + 24 * s if side_grid else gy + grid_sz + 18 * s
        step = min(54.0 * s, rem_h / max(1, len(bars))) if side_grid else 26.0 * s
        for i, b in enumerate(bars):
            yy = ly + (i * step if side_grid else 0.0)
            xx = lx if side_grid else ix + i * (iw / max(1, len(bars)))
            if yy > iy + ih - 8:
                continue
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<rect x="{xx:.1f}" y="{yy:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{xx+22*s:.1f}" y="{yy+8*s:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
            if side_grid:
                parts.append(f'<text x="{xx+22*s:.1f}" y="{yy+28*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="600" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(b["label"])}</text>')

    elif btype == "trend_line":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:8]
        if bars:
            rem_h = max(60.0, iy + ih - next_y)
            pad_l, pad_b, pad_t = 18.0 * s, 34.0 * s, 28.0 * s
            pw, ph = max(40.0, iw - pad_l * 2), max(30.0, rem_h - pad_b - pad_t)
            pts = [
                (ix + pad_l + (pw * i) / max(1, len(bars) - 1), next_y + pad_t + ph - (b["pct"] / 100.0) * ph)
                for i, b in enumerate(bars)
            ]
            for g in range(4):
                gy = next_y + pad_t + (ph * g) / 3.0
                parts.append(f'<line x1="{ix+pad_l:.1f}" y1="{gy:.1f}" x2="{ix+pad_l+pw:.1f}" y2="{gy:.1f}" stroke="{_e(bpal["track"])}" stroke-width="1.2" stroke-dasharray="4 4"/>')
            path_d = " ".join(f"{'M' if i == 0 else 'L'} {px_i:.1f} {py_i:.1f}" for i, (px_i, py_i) in enumerate(pts))
            if v in ("smooth-area", "multi-line-compare") and len(pts) > 1:
                gid = f"{clip_id}-area"
                defs += f'<linearGradient id="{gid}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="{_e(bpal["accent"])}" stop-opacity="0.34"/><stop offset="100%" stop-color="{_e(bpal["accent"])}" stop-opacity="0.02"/></linearGradient>'
                base_d = f"{path_d} L {pts[-1][0]:.1f} {next_y+pad_t+ph:.1f} L {pts[0][0]:.1f} {next_y+pad_t+ph:.1f} Z"
                parts.append(f'<path d="{base_d}" fill="url(#{gid})"/>')
            parts.append(f'<path d="{path_d}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
            for i, (b, (px_i, py_i)) in enumerate(zip(bars, pts)):
                r_pt = 8 * s if v == "annotated-dots" else 5.5 * s
                parts.append(f'<circle cx="{px_i:.1f}" cy="{py_i:.1f}" r="{r_pt:.1f}" fill="{_e(bpal["accent"])}" stroke="{_e(ref_bg)}" stroke-width="2.5"/>')
                if v == "annotated-dots" or i == 0 or i == len(bars) - 1:
                    parts.append(f'<text x="{px_i:.1f}" y="{py_i-12*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(b["display"])}</text>')
                parts.append(f'<text x="{px_i:.1f}" y="{next_y+pad_t+ph+22*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(b["label"])}</text>')

    elif btype == "pull_quote":
        q = _str(d.get("quote"))
        author = _str(d.get("author"))
        role = _str(d.get("role"))
        q_font = "Georgia, 'Liberation Serif', serif"
        qsz = max(19.0, min(34.0 * s, ih * 0.145, iw * 0.056))
        if v == "editorial-ruled":
            parts.append(f'<line x1="{ix:.1f}" y1="{iy+4*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+4*s:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            lines = _wrap(f"“{q}”", max(16, int(iw / (qsz * 0.52))), 4)
            parts.append(_tspans(lines, ix, iy + max(qsz + 18 * s, (ih - len(lines) * qsz * 1.32 - 46 * s) / 2 + qsz), qsz * 1.3, qsz, bpal["fg"], weight=600, extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            parts.append(f'<line x1="{ix:.1f}" y1="{iy+ih-44*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+ih-44*s:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.35" stroke-width="1.5"/>')
            attr = " · ".join(p for p in (author, role) if p)
            if attr:
                parts.append(f'<text x="{ix:.1f}" y="{iy+ih-14*s:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="800" fill="{_e(bpal["accent"])}" font-family="{l_font}">{_e(attr.upper())}</text>')
        elif v == "speech-slab":
            slab_h = ih * 0.72
            sbg = _mix_hex(ref_bg, "#FFFFFF", 0.1) if bpal["isDark"] else bpal["accent"]
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{slab_h:.1f}" rx="{18*s:.1f}" fill="{_e(sbg)}"/>')
            parts.append(f'<polygon points="{ix+48*s:.1f},{iy+slab_h:.1f} {ix+78*s:.1f},{iy+slab_h:.1f} {ix+40*s:.1f},{iy+slab_h+26*s:.1f}" fill="{_e(sbg)}"/>')
            parts.append(_tspans(_wrap(f"“{q}”", max(14, int((iw - 44 * s) / (qsz * 0.54))), 4), ix + 24 * s, iy + max(qsz + 18 * s, slab_h * 0.34), qsz * 1.28, qsz * 0.92, _auto_ink(sbg), weight=700, extra_attrs=f'font-family="{q_font}"'))
            parts.append(f'<text x="{ix+96*s:.1f}" y="{iy+slab_h+34*s:.1f}" font-size="{max(15.0,20*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(author)}{(" — " + _e(role)) if role else ""}</text>')
        elif v == "dark-spotlight":
            cx = ix + iw / 2
            parts.append(f'<rect x="{cx-38*s:.1f}" y="{iy+12*s:.1f}" width="{76*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(bpal["gold"])}"/>')
            parts.append(_tspans(_wrap(f"“{q}”", max(14, int(iw / (qsz * 0.52))), 4), cx, iy + ih * 0.34, qsz * 1.32, qsz, bpal["fg"], weight=700, anchor="middle", extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            if author:
                parts.append(f'<text x="{cx:.1f}" y="{iy+ih-32*s:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["gold"])}" text-anchor="middle" letter-spacing="1.4" font-family="{l_font}">{_e(author.upper())}</text>')
        else:
            parts.append(f'<text x="{ix:.1f}" y="{iy+min(110*s,ih*0.45):.1f}" font-size="{min(160*s,ih*0.72):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" fill-opacity="0.22" font-family="{q_font}">“</text>')
            parts.append(_tspans(_wrap(q, max(15, int((iw - 14 * s) / (qsz * 0.52))), 4), ix + 10 * s, iy + min(82 * s, ih * 0.38), qsz * 1.3, qsz, bpal["fg"], weight=700, extra_attrs=f'font-family="{q_font}" font-style="italic"'))
            if author or role:
                parts.append(f'<rect x="{ix+10*s:.1f}" y="{iy+ih-44*s:.1f}" width="{44*s:.1f}" height="{4*s:.1f}" rx="2" fill="{_e(bpal["accent"])}"/>')
                parts.append(f'<text x="{ix+64*s:.1f}" y="{iy+ih-37*s:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(author)}{(" · " + _e(role)) if role else ""}</text>')

    elif btype == "callout_banner":
        tag, title, body_txt = _str(d.get("tag")), _str(d.get("title")), _str(d.get("body"))
        tx, tw = ix, iw
        if v == "left-stripe":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{max(5.0,8*s):.1f}" height="{ih:.1f}" rx="3" fill="{_e(bpal["accent"])}"/>')
            tx, tw = ix + 22 * s, max(40.0, iw - 22 * s)
        elif v == "ticket-notch":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{ih:.1f}" rx="8" fill="none" stroke="{_e(bpal["accent"])}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="6 5"/>')
            tx, tw = ix + 14 * s, max(40.0, iw - 28 * s)
        cy = iy + 6 * s
        if tag:
            bz = max(11.0, 14.0 * s)
            bw = min(tw * 0.6, len(tag) * bz * 0.72 + 20 * s)
            pbg = bpal["fg"] if v == "full-solid" else bpal["accent"]
            parts.append(f'<rect x="{tx:.1f}" y="{cy:.1f}" width="{bw:.1f}" height="{bz*1.65:.1f}" rx="{bz*0.8:.1f}" fill="{_e(pbg)}"/>')
            parts.append(f'<text x="{tx+bw/2:.1f}" y="{cy+bz*1.16:.1f}" font-size="{bz:.1f}" font-weight="900" fill="{_e(_auto_ink(pbg))}" text-anchor="middle" letter-spacing="1.2" font-family="{l_font}">{_e(tag.upper())}</text>')
            cy += bz * 1.65 + 12 * s
        tz = max(16.0, min(24.0 * s, ih * 0.3))
        t_lines = _wrap(title, max(14, int(tw / (tz * 0.56))), 2)
        parts.append(_tspans(t_lines, tx, cy + tz * 0.8, tz * 1.18, tz, bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        cy += len(t_lines) * tz * 1.18 + 6 * s
        if body_txt and cy < iy + ih - 8 * s:
            bz = max(13.0, min(18.0 * s, ih * 0.2))
            parts.append(_tspans(_wrap(body_txt, max(18, int(tw / (bz * 0.53))), 2), tx, cy + bz * 0.78, bz * 1.26, bz, bpal["body"], weight=500))

    elif btype in ("rich_bullets", "glossary_rows"):
        hd_svg, cy = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:6]
        row_h = max(24.0, (iy + ih - cy) / max(1, len(items)))
        for idx, it in enumerate(items):
            ry = cy + idx * row_h
            col = bpal["accent"] if idx % 2 == 0 else bpal["secondary"]
            if idx > 0 and v in ("hairline-ledger", "dict-headword", "two-col-ledger"):
                parts.append(f'<line x1="{ix:.1f}" y1="{ry:.1f}" x2="{ix+iw:.1f}" y2="{ry:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            mid_y = ry + row_h * 0.48
            if btype == "glossary_rows" and v == "two-col-ledger":
                lw = iw * 0.3
                parts.append(f'<text x="{ix:.1f}" y="{mid_y-2*s:.1f}" font-size="{max(15.0,21*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{t_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{ix+lw:.1f}" y="{mid_y-6*s:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - lw) / (16 * s * 0.54))), 2), ix + lw, mid_y + 18 * s, 21 * s, max(12.0, 16 * s), bpal["body"], weight=500))
            elif v == "tab-cards":
                ch = max(24.0, row_h - 8 * s)
                tw_tab = max(58.0 * s, 54.0)
                parts.append(f'<rect x="{ix:.1f}" y="{ry+2*s:.1f}" width="{iw:.1f}" height="{ch:.1f}" rx="10" fill="{_e(bpal["track"])}" fill-opacity="0.5"/>')
                parts.append(f'<rect x="{ix:.1f}" y="{ry+2*s:.1f}" width="{tw_tab:.1f}" height="{ch:.1f}" rx="10" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+tw_tab/2:.1f}" y="{ry+2*s+ch/2:.1f}" font-size="{max(13.0,16*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                tx = ix + tw_tab + 16 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry+ch*0.42:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - 84 * s) / (15 * s * 0.54))), 1), tx, ry + ch * 0.78, 19 * s, max(12.0, 15 * s), bpal["body"], weight=500))
            else:
                if v == "numbered-circles":
                    r = min(20.0 * s, row_h * 0.3)
                    parts.append(f'<circle cx="{ix+r:.1f}" cy="{mid_y:.1f}" r="{r:.1f}" fill="{_e(col)}"/>')
                    parts.append(f'<text x="{ix+r:.1f}" y="{mid_y:.1f}" font-size="{max(11.0,r*0.92):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                    tx = ix + r * 2 + 16 * s
                elif v == "accent-dots":
                    r = max(5.0, 7.0 * s)
                    parts.append(f'<circle cx="{ix+r:.1f}" cy="{ry+row_h*0.36:.1f}" r="{r:.1f}" fill="{_e(col)}"/>')
                    tx = ix + r * 2 + 14 * s
                elif v == "left-bar-rows":
                    parts.append(f'<rect x="{ix:.1f}" y="{ry+8*s:.1f}" width="{6*s:.1f}" height="{max(16.0,row_h-16*s):.1f}" rx="3" fill="{_e(col)}"/>')
                    tx = ix + 18 * s
                else:
                    parts.append(f'<text x="{ix:.1f}" y="{ry+row_h*0.44:.1f}" font-size="{max(16.0,26*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{l_font}">{_e(it["code"])}</text>')
                    tx = ix + 56 * s
                avail_w = max(40.0, ix + iw - tx)
                tz = max(15.0, min(22.0 * s, row_h * 0.34))
                bz = max(13.0, min(18.0 * s, row_h * 0.25))
                ty_t = ry + max(tz + 4 * s, row_h * 0.38)
                parts.append(f'<text x="{tx:.1f}" y="{ty_t:.1f}" font-size="{tz:.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                if it["body"]:
                    parts.append(_tspans(_wrap(it["body"], max(16, int(avail_w / (bz * 0.52))), 2), tx, ty_t + bz * 1.25, bz * 1.22, bz, bpal["body"], weight=500))

    elif btype == "source_strip":
        lbl = _str(d.get("label"), "SOURCES")
        sources = _as_strings(d.get("sources"), ["Primary Sources"])
        cy = iy + ih / 2
        if v == "pill-citations":
            fz = max(11.0, min(14.0 * s, ih * 0.36))
            px = ix
            parts.append(f'<text x="{px:.1f}" y="{cy:.1f}" font-size="{fz:.1f}" font-weight="900" fill="{_e(bpal["accent"])}" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(lbl.upper())}</text>')
            px += len(lbl) * fz * 0.72 + 16 * s
            for src in sources[:4]:
                txt = f"{src[:24]}…" if len(src) > 26 else src
                pw = len(txt) * fz * 0.58 + 20 * s
                if px + pw > ix + iw:
                    break
                ph = min(ih * 0.76, fz * 2.1)
                parts.append(f'<rect x="{px:.1f}" y="{cy-ph/2:.1f}" width="{pw:.1f}" height="{ph:.1f}" rx="{ph/2:.1f}" fill="{_e(bpal["track"])}"/>')
                parts.append(f'<text x="{px+pw/2:.1f}" y="{cy:.1f}" font-size="{fz*0.92:.1f}" font-weight="700" fill="{_e(bpal["body"])}" text-anchor="middle" dominant-baseline="middle">{_e(txt)}</text>')
                px += pw + 8 * s
        else:
            if v == "ruled-footer":
                parts.append(f'<line x1="{ix:.1f}" y1="{iy+2:.1f}" x2="{ix+iw:.1f}" y2="{iy+2:.1f}" stroke="{_e(bpal["border"] or tokens["palette"]["hairline"])}" stroke-width="1.3"/>')
            fz = max(11.0, min(15.0 * s, ih * 0.36))
            lines = _wrap(f"{lbl}: {' · '.join(sources)}", max(22, int(iw / (fz * 0.53))), 2)
            parts.append(_tspans(lines, ix, cy + (4 * s if len(lines) == 1 else -4 * s), fz * 1.25, fz, bpal["muted"], weight=600, extra_attrs=f'font-family="{l_font}"'))

    elif btype == "versus_split":
        left = _as_col(d.get("leftColumn"), "Side A")
        right = _as_col(d.get("rightColumn"), "Side B")
        stack = ih > iw * 1.15 and v not in ("scoreboard-rows", "diagonal-clash")
        gap = max(12.0, 20.0 * s)
        if v == "scoreboard-rows":
            rows_n = max(len(left["points"]), len(right["points"]), 1)
            head_h = 38 * s
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw/2-4*s:.1f}" height="{head_h:.1f}" rx="8" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{ix+iw*0.25:.1f}" y="{iy+head_h/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(left["heading"])}</text>')
            parts.append(f'<rect x="{ix+iw/2+4*s:.1f}" y="{iy:.1f}" width="{iw/2-4*s:.1f}" height="{head_h:.1f}" rx="8" fill="{_e(bpal["secondary"])}"/>')
            parts.append(f'<text x="{ix+iw*0.75:.1f}" y="{iy+head_h/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["secondary"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(right["heading"])}</text>')
            rh = (ih - head_h - 12 * s) / rows_n
            for i in range(rows_n):
                ry = iy + head_h + 10 * s + i * rh
                if i % 2 == 0:
                    parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{iw:.1f}" height="{rh:.1f}" rx="6" fill="{_e(bpal["track"])}" fill-opacity="0.45"/>')
                lp = left["points"][i] if i < len(left["points"]) else "—"
                rp = right["points"][i] if i < len(right["points"]) else "—"
                parts.append(_tspans(_wrap(lp, max(12, int((iw * 0.44) / (16 * s * 0.54))), 2), ix + 14 * s, ry + rh * 0.48, 20 * s, max(12.0, 16 * s), bpal["body"], weight=600))
                parts.append(_tspans(_wrap(rp, max(12, int((iw * 0.44) / (16 * s * 0.54))), 2), ix + iw / 2 + 16 * s, ry + rh * 0.48, 20 * s, max(12.0, 16 * s), bpal["body"], weight=600))
        else:
            boxes = (
                [(ix, iy, iw, (ih - gap) / 2, left, bpal["accent"]), (ix, iy + (ih - gap) / 2 + gap, iw, (ih - gap) / 2, right, bpal["secondary"])]
                if stack
                else [(ix, iy, (iw - gap) / 2, ih, left, bpal["accent"]), (ix + (iw - gap) / 2 + gap, iy, (iw - gap) / 2, ih, right, bpal["secondary"])]
            )
            for bx, by, bw, bh, data, col in boxes:
                bg_col = _mix_hex(col, ref_bg, 0.86) if v == "split-tint-bands" else bpal["track"]
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{16*s:.1f}" fill="{_e(bg_col)}" stroke="{_e(col)}" stroke-opacity="0.4" stroke-width="1.6"/>')
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{6*s:.1f}" rx="3" fill="{_e(col)}"/>')
                parts.append(f'<text x="{bx+22*s:.1f}" y="{by+40*s:.1f}" font-size="{max(17.0,24*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{t_font}">{_e(data["heading"])}</text>')
                py = by + 76 * s
                for pt in data["points"][:4]:
                    ll = _wrap(f"• {pt}", max(12, int((bw - 44 * s) / (18 * s * 0.53))), 2)
                    parts.append(_tspans(ll, bx + 22 * s, py, 24 * s, max(13.0, 19 * s), bpal["body"], weight=600))
                    py += len(ll) * 24 * s + 12 * s
            if v == "vs-badge-center":
                r = min(30.0 * s, min(iw, ih) * 0.11)
                parts.append(f'<circle cx="{ix+iw/2:.1f}" cy="{iy+ih/2:.1f}" r="{r:.1f}" fill="{_e(bpal["fg"])}" stroke="{_e(ref_bg)}" stroke-width="4"/>')
                parts.append(f'<text x="{ix+iw/2:.1f}" y="{iy+ih/2:.1f}" font-size="{r*0.72:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">VS</text>')

    elif btype == "myth_fact":
        myth_t, myth_b = _str(d.get("mythTitle"), "MYTH"), _str(d.get("myth"), "Common misconception")
        fact_t, fact_b = _str(d.get("factTitle"), "FACT"), _str(d.get("fact"), "Verified reality")
        gap = max(14.0, 20.0 * s)
        sbs = v == "split-verdict" or iw > ih * 1.35
        mr = (ix, iy, (iw - gap) / 2, ih) if sbs else (ix, iy, iw, (ih - gap) / 2)
        fr = (ix + (iw - gap) / 2 + gap, iy, (iw - gap) / 2, ih) if sbs else (ix, iy + (ih - gap) / 2 + gap, iw, (ih - gap) / 2)
        m_sz = max(15.0, min(24.0 * s, mr[3] * 0.16))
        m_bg = _mix_hex("#DC2626", ref_bg, 0.78 if bpal["isDark"] else 0.9)
        parts.append(f'<rect x="{mr[0]:.1f}" y="{mr[1]:.1f}" width="{mr[2]:.1f}" height="{mr[3]:.1f}" rx="{16*s:.1f}" fill="{_e(m_bg)}" stroke="#DC2626" stroke-opacity="0.45" stroke-width="1.8"/>')
        parts.append(f'<rect x="{mr[0]+20*s:.1f}" y="{mr[1]+18*s:.1f}" width="{94*s:.1f}" height="{28*s:.1f}" rx="14" fill="#DC2626"/>')
        parts.append(f'<text x="{mr[0]+67*s:.1f}" y="{mr[1]+32*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">✕ {_e(myth_t)}</text>')
        extra = 'text-decoration="line-through" opacity="0.78"' if v == "strike-vs-check" else ""
        parts.append(_tspans(_wrap(myth_b, max(14, int((mr[2] - 40 * s) / (m_sz * 0.53))), 4), mr[0] + 20 * s, mr[1] + 78 * s, m_sz * 1.3, m_sz, bpal["fg"], weight=600, extra_attrs=extra))
        f_col = "#15803D"
        f_bg = _mix_hex(f_col, ref_bg, 0.72 if bpal["isDark"] else 0.88)
        parts.append(f'<rect x="{fr[0]:.1f}" y="{fr[1]:.1f}" width="{fr[2]:.1f}" height="{fr[3]:.1f}" rx="{16*s:.1f}" fill="{_e(f_bg)}" stroke="{f_col}" stroke-width="2.2"/>')
        parts.append(f'<rect x="{fr[0]+20*s:.1f}" y="{fr[1]+18*s:.1f}" width="{98*s:.1f}" height="{28*s:.1f}" rx="14" fill="{f_col}"/>')
        parts.append(f'<text x="{fr[0]+69*s:.1f}" y="{fr[1]+32*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">✓ {_e(fact_t)}</text>')
        parts.append(_tspans(_wrap(fact_b, max(14, int((fr[2] - 40 * s) / (m_sz * 0.53))), 4), fr[0] + 20 * s, fr[1] + 78 * s, m_sz * 1.3, m_sz, bpal["fg"], weight=800))

    elif btype == "winners_losers":
        left = _as_col(d.get("leftColumn"), "GAINERS ↑")
        right = _as_col(d.get("rightColumn"), "PRESSURED ↓")
        mid_x = ix + iw / 2
        n = max(len(left["points"]), len(right["points"]), 1)
        rh = ih / n
        parts.append(f'<line x1="{mid_x:.1f}" y1="{iy:.1f}" x2="{mid_x:.1f}" y2="{iy+ih:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.25" stroke-width="2"/>')
        for i in range(n):
            ry = iy + i * rh
            if i < len(left["points"]):
                parts.append(f'<rect x="{mid_x-iw*0.46:.1f}" y="{ry+8*s:.1f}" width="{iw*0.43:.1f}" height="{max(24.0,rh-16*s):.1f}" rx="10" fill="{_e(_mix_hex("#15803D", ref_bg, 0.85))}"/>')
                parts.append(f'<text x="{mid_x-18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="#15803D" text-anchor="end" dominant-baseline="middle">↑ {_e(left["points"][i])}</text>')
            if i < len(right["points"]):
                parts.append(f'<rect x="{mid_x+iw*0.03:.1f}" y="{ry+8*s:.1f}" width="{iw*0.43:.1f}" height="{max(24.0,rh-16*s):.1f}" rx="10" fill="{_e(_mix_hex("#DC2626", ref_bg, 0.85))}"/>')
                parts.append(f'<text x="{mid_x+18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="#DC2626" dominant-baseline="middle">↓ {_e(right["points"][i])}</text>')

    elif btype == "process_flow":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:5]
        n = max(1, len(items))
        rem_h = max(50.0, iy + ih - next_y)
        vertical = v == "vertical-ladder" or (rem_h > iw * 0.72 and n >= 3 and v not in ("chevron-ribbon", "stepline-flow"))
        if vertical:
            rh = rem_h / n
            for i, it in enumerate(items):
                ry = next_y + i * rh
                col = bpal["series"][i % len(bpal["series"])]
                if i < n - 1:
                    parts.append(f'<line x1="{ix+22*s:.1f}" y1="{ry+rh*0.5:.1f}" x2="{ix+22*s:.1f}" y2="{ry+rh*1.15:.1f}" stroke="{_e(col)}" stroke-width="3" stroke-dasharray="5 4"/>')
                parts.append(f'<circle cx="{ix+22*s:.1f}" cy="{ry+rh*0.48:.1f}" r="{min(20*s,rh*0.32):.1f}" fill="{_e(col)}"/>')
                parts.append(f'<text x="{ix+22*s:.1f}" y="{ry+rh*0.48:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<rect x="{ix+54*s:.1f}" y="{ry+6*s:.1f}" width="{max(40.0,iw-54*s):.1f}" height="{max(26.0,rh-12*s):.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.5"/>')
                parts.append(f'<text x="{ix+70*s:.1f}" y="{ry+rh*0.38:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((iw - 90 * s) / (15 * s * 0.54))), 1), ix + 70 * s, ry + rh * 0.72, 18 * s, max(12.0, 15 * s), bpal["body"], weight=500))
        elif v == "chevron-ribbon":
            cw = iw / n
            tip = min(22.0 * s, cw * 0.14)
            bh = min(rem_h * 0.62, 128.0 * s)
            by = next_y + (rem_h - bh) * 0.36
            for i, it in enumerate(items):
                col = bpal["series"][i % len(bpal["series"])]
                x0, x1 = ix + i * cw + 2, ix + (i + 1) * cw - 2
                pts = (
                    f"{x0:.1f},{by:.1f} {x1-tip:.1f},{by:.1f} {x1:.1f},{by+bh/2:.1f} {x1-tip:.1f},{by+bh:.1f} {x0:.1f},{by+bh:.1f}"
                    if i == 0
                    else f"{x0:.1f},{by:.1f} {x1-tip:.1f},{by:.1f} {x1:.1f},{by+bh/2:.1f} {x1-tip:.1f},{by+bh:.1f} {x0:.1f},{by+bh:.1f} {x0+tip:.1f},{by+bh/2:.1f}"
                )
                parts.append(f'<polygon points="{pts}" fill="{_e(col)}"/>')
                ink = _auto_ink(col)
                tx = x0 + cw / 2 + (tip * 0.2 if i > 0 else 0.0)
                parts.append(f'<text x="{tx:.1f}" y="{by+bh*0.36:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" opacity="0.85" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{tx:.1f}" y="{by+bh*0.64:.1f}" font-size="{max(12.0,min(18*s,cw*0.13)):.1f}" font-weight="900" fill="{_e(ink)}" text-anchor="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(9, int((cw - 14 * s) / (12 * s * 0.56))), 3), x0 + cw / 2, by + bh + 22 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=600, anchor="middle"))
        else:
            gap = 14 * s
            cw = (iw - gap * (n - 1)) / n
            for i, it in enumerate(items):
                bx = ix + i * (cw + gap)
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<rect x="{bx:.1f}" y="{next_y:.1f}" width="{cw:.1f}" height="{rem_h:.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.55" stroke="{_e(col)}" stroke-opacity="0.45" stroke-width="1.4"/>')
                parts.append(f'<text x="{bx+12*s:.1f}" y="{next_y+28*s:.1f}" font-size="{max(14.0,22*s):.1f}" font-weight="900" fill="{_e(col)}" font-family="{l_font}">{_e(it["code"])}</text>')
                parts.append(_tspans(_wrap(it["title"], max(8, int((cw - 24 * s) / (15 * s * 0.56))), 2), bx + 12 * s, next_y + 56 * s, 20 * s, max(12.0, 16 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
                parts.append(_tspans(_wrap(it["body"], max(8, int((cw - 24 * s) / (13 * s * 0.56))), 3), bx + 12 * s, next_y + 98 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=500))

    elif btype == "timeline_track":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:5]
        n = max(1, len(items))
        rem_h = max(60.0, iy + ih - next_y)
        if v == "horizontal-rail":
            mid_y = next_y + rem_h * 0.48
            parts.append(f'<line x1="{ix+20*s:.1f}" y1="{mid_y:.1f}" x2="{ix+iw-20*s:.1f}" y2="{mid_y:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="4"/>')
            cw = iw / n
            for i, it in enumerate(items):
                cx_t = ix + (i + 0.5) * cw
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx_t:.1f}" cy="{mid_y:.1f}" r="{12*s:.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="3"/>')
                parts.append(f'<text x="{cx_t:.1f}" y="{mid_y-24*s:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                parts.append(f'<text x="{cx_t:.1f}" y="{mid_y+34*s:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(9, int(cw / (13 * s * 0.56))), 3), cx_t, mid_y + 56 * s, 17 * s, max(11.0, 13 * s), bpal["body"], weight=500, anchor="middle"))
        else:
            rh = rem_h / n
            rail_x = ix + 78 * s
            if v != "date-badge-stack":
                parts.append(f'<line x1="{rail_x:.1f}" y1="{next_y+14*s:.1f}" x2="{rail_x:.1f}" y2="{iy+ih-14*s:.1f}" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            for i, it in enumerate(items):
                ry = next_y + i * rh
                col = bpal["series"][i % len(bpal["series"])]
                if v == "date-badge-stack":
                    parts.append(f'<rect x="{ix:.1f}" y="{ry+6*s:.1f}" width="{74*s:.1f}" height="{max(24.0,rh-12*s):.1f}" rx="10" fill="{_e(col)}"/>')
                    parts.append(f'<text x="{ix+37*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                    tx = ix + 92 * s
                else:
                    parts.append(f'<text x="{rail_x-18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(13.0,18*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
                    parts.append(f'<circle cx="{rail_x:.1f}" cy="{ry+rh/2:.1f}" r="{9*s:.1f}" fill="{_e(col)}" stroke="{_e(ref_bg)}" stroke-width="2.5"/>')
                    tx = rail_x + 24 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry+rh*0.4:.1f}" font-size="{max(14.0,20*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
                parts.append(_tspans(_wrap(it["body"], max(14, int((ix + iw - tx) / (15 * s * 0.54))), 2), tx, ry + rh * 0.72, 19 * s, max(12.0, 15 * s), bpal["body"], weight=500))

    elif btype == "checklist":
        hd_svg, cy = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:6]
        if v == "progress-header":
            pct = max(0.0, min(100.0, _num(d.get("progressPct"), 75.0)))
            parts.append(f'<rect x="{ix:.1f}" y="{cy:.1f}" width="{iw:.1f}" height="{10*s:.1f}" rx="5" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{cy:.1f}" width="{iw*(pct/100.0):.1f}" height="{10*s:.1f}" rx="5" fill="{_e(bpal["accent"])}"/>')
            cy += 22 * s
        rem_h = max(48.0, iy + ih - cy)
        rh = rem_h / max(1, len(items))
        for i, it in enumerate(items):
            ry = cy + i * rh
            if v == "checkbox-cards":
                parts.append(f'<rect x="{ix:.1f}" y="{ry+3*s:.1f}" width="{iw:.1f}" height="{max(24.0,rh-6*s):.1f}" rx="12" fill="{_e(bpal["track"])}" fill-opacity="0.48"/>')
            parts.append(f'<rect x="{ix+10*s:.1f}" y="{ry+rh/2-12*s:.1f}" width="{24*s:.1f}" height="{24*s:.1f}" rx="7" fill="{_e(bpal["accent"])}"/>')
            parts.append(f'<text x="{ix+22*s:.1f}" y="{ry+rh/2:.1f}" font-size="{14*s:.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle">✓</text>')
            parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh*0.42:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(it["title"])}</text>')
            if it["body"]:
                parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh*0.74:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="500" fill="{_e(bpal["body"])}">{_e(it["body"][:56])}</text>')

    elif btype == "quiz_card":
        q = _str(d.get("question"))
        opts = _as_strings(d.get("options"), ["A", "B", "C", "D"])[:4]
        ans_idx = max(0, min(max(0, len(opts) - 1), round(_num(d.get("answerIndex"), 2.0))))
        exp = _str(d.get("explanation"))
        is_rev = v == "reveal-highlight"
        parts.append(_tspans(_wrap(q, max(14, int(iw / (24 * s * 0.54))), 3), ix, iy + 28 * s, 30 * s, max(17.0, 25 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        opt_top = iy + ih * 0.3 + 10 * s
        exp_h = 56 * s if (is_rev and exp) else 0.0
        opt_h = max(60.0, iy + ih - opt_top - exp_h)
        letters = ["A", "B", "C", "D"]
        if v == "option-grid":
            gap = 12 * s
            cw, ch = (iw - gap) / 2, (opt_h - gap) / 2
            for i, opt in enumerate(opts):
                bx, by = ix + (i % 2) * (cw + gap), opt_top + (i // 2) * (ch + gap)
                win = is_rev and i == ans_idx
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="{_e("#15803D" if win else bpal["track"])}" fill-opacity="{"1" if win else "0.6"}"/>')
                parts.append(f'<circle cx="{bx+26*s:.1f}" cy="{by+ch/2:.1f}" r="{16*s:.1f}" fill="{_e("#FFFFFF" if win else bpal["accent"])}"/>')
                parts.append(f'<text x="{bx+26*s:.1f}" y="{by+ch/2:.1f}" font-size="{14*s:.1f}" font-weight="900" fill="{_e("#15803D" if win else _auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle">{letters[i]}</text>')
                parts.append(_tspans(_wrap(opt, max(8, int((cw - 56 * s) / (16 * s * 0.54))), 2), bx + 50 * s, by + ch * 0.52, 20 * s, max(12.0, 17 * s), "#FFFFFF" if win else bpal["fg"], weight=800))
        else:
            rh = opt_h / max(1, len(opts))
            for i, opt in enumerate(opts):
                ry = opt_top + i * rh
                win = is_rev and i == ans_idx
                parts.append(f'<rect x="{ix:.1f}" y="{ry+4*s:.1f}" width="{iw:.1f}" height="{max(26.0,rh-8*s):.1f}" rx="12" fill="{_e("#15803D" if win else bpal["track"])}" fill-opacity="{"1" if win else "0.58"}"/>')
                parts.append(f'<text x="{ix+18*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="900" fill="{_e("#FFFFFF" if win else bpal["accent"])}" dominant-baseline="middle">{letters[i]}.</text>')
                parts.append(f'<text x="{ix+48*s:.1f}" y="{ry+rh/2:.1f}" font-size="{max(14.0,18*s):.1f}" font-weight="700" fill="{_e("#FFFFFF" if win else bpal["fg"])}" dominant-baseline="middle">{_e(opt)}</text>')
        if is_rev and exp:
            parts.append(f'<rect x="{ix:.1f}" y="{iy+ih-exp_h+6*s:.1f}" width="{iw:.1f}" height="{exp_h-8*s:.1f}" rx="10" fill="{_e(_mix_hex("#15803D", ref_bg, 0.86))}"/>')
            parts.append(_tspans(_wrap(f"✓ {exp}", max(16, int((iw - 24 * s) / (14 * s * 0.54))), 2), ix + 14 * s, iy + ih - exp_h + 28 * s, 18 * s, max(11.0, 14 * s), bpal["fg"], weight=700))

    elif btype == "social_cta_card":
        title = _str(d.get("title"), "Save & share this breakdown")
        sub = _str(d.get("subtitle"))
        handle = _str(d.get("handle"), "@content.studio")
        actions = _as_strings(d.get("actions"), ["SAVE", "SHARE", "COMMENT"])[:3]
        cx = ix + iw / 2
        if v == "split-action":
            lw = iw * 0.65
            parts.append(_tspans(_wrap(title, max(14, int(lw / (22 * s * 0.56))), 2), ix, iy + ih * 0.38, 28 * s, max(16.0, 24 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
            if sub:
                parts.append(_tspans(_wrap(sub, max(14, int(lw / (15 * s * 0.54))), 2), ix, iy + ih * 0.72, 20 * s, max(12.0, 15 * s), bpal["body"], weight=500))
            bw = min(iw * 0.32, 190.0 * s)
            bx = ix + iw - bw
            parts.append(f'<rect x="{bx:.1f}" y="{iy+ih*0.28:.1f}" width="{bw:.1f}" height="{46*s:.1f}" rx="23" fill="{_e(bpal["fg"])}"/>')
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{iy+ih*0.28+23*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="middle" dominant-baseline="middle">{_e(handle)}</text>')
        else:
            parts.append(f'<text x="{cx:.1f}" y="{iy+ih*0.3:.1f}" font-size="{max(18.0,min(28*s,ih*0.22)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(title)}</text>')
            if sub:
                parts.append(_tspans(_wrap(sub, max(18, int(iw / (15 * s * 0.54))), 2), cx, iy + ih * 0.54, 20 * s, max(12.0, 15 * s), bpal["body"], weight=600, anchor="middle"))
            pw = min(126.0 * s, (iw - 24 * s) / max(1, len(actions)))
            sx = cx - (pw * len(actions) + 10 * s * (len(actions) - 1)) / 2
            for i, act in enumerate(actions):
                ax = sx + i * (pw + 10 * s)
                parts.append(f'<rect x="{ax:.1f}" y="{iy+ih*0.72:.1f}" width="{pw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(bpal["fg"])}" fill-opacity="{"1" if i == 0 else "0.18"}"/>')
                parts.append(f'<text x="{ax+pw/2:.1f}" y="{iy+ih*0.72+16*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]) if i == 0 else bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.2" font-family="{l_font}">{_e(act.upper())}</text>')

    elif btype == "image_frame":
        url = _str(d.get("imageUrl"))
        caption = _str(d.get("caption"))
        badge = _str(d.get("badge"))
        fit = _str(d.get("fit"), "cover")
        cap_h = 32 * s if (caption and v != "scrim-overlay") else 0.0
        img_h = max(40.0, ih - cap_h)
        rx_i = min(iw, img_h) / 2 if v == "circle-spotlight" else (min(iw, img_h) * 0.42 if v == "arch-editorial" else (6 * s if v == "polaroid-frame" else 16 * s))
        if v == "polaroid-frame":
            parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{ih:.1f}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>')
            parts.append(_render_image_or_placeholder(url, ix + 10 * s, iy + 10 * s, iw - 20 * s, max(30.0, img_h - 16 * s), 4.0, fit, f"{clip_id}-im", bpal, s, badge))
        elif v == "circle-spotlight":
            rad = min(iw, img_h) * 0.46
            cx_i, cy_i = ix + iw / 2, iy + img_h / 2
            parts.append(f'<circle cx="{cx_i:.1f}" cy="{cy_i:.1f}" r="{rad+5*s:.1f}" fill="none" stroke="{_e(bpal["accent"])}" stroke-width="3"/>')
            parts.append(_render_image_or_placeholder(url, cx_i - rad, cy_i - rad, rad * 2, rad * 2, rad, fit, f"{clip_id}-im", bpal, s))
        else:
            parts.append(_render_image_or_placeholder(url, ix, iy, iw, img_h, rx_i, fit, f"{clip_id}-im", bpal, s, badge))
            if v == "duotone-tint":
                parts.append(f'<rect x="{ix:.1f}" y="{iy:.1f}" width="{iw:.1f}" height="{img_h:.1f}" rx="{rx_i:.1f}" fill="{_e(bpal["accent"])}" fill-opacity="0.3"/>')
            if v == "scrim-overlay" and caption:
                parts.append(f'<rect x="{ix:.1f}" y="{iy+img_h*0.62:.1f}" width="{iw:.1f}" height="{img_h*0.38:.1f}" rx="{rx_i:.1f}" fill="#000000" fill-opacity="0.58"/>')
                parts.append(_tspans(_wrap(caption, max(12, int((iw - 28 * s) / (15 * s * 0.54))), 2), ix + 14 * s, iy + img_h * 0.84, 20 * s, max(12.0, 15 * s), "#FFFFFF", weight=800))
        if caption and v != "scrim-overlay":
            parts.append(f'<text x="{ix+iw/2:.1f}" y="{iy+ih-8*s:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="600" fill="{_e("#334155" if v == "polaroid-frame" else bpal["muted"])}" text-anchor="middle">{_e(caption[:46])}</text>')

    elif btype == "waterfall_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:6]
        n = max(1, len(bars))
        rem_h = max(60.0, iy + ih - next_y)
        chart_h = rem_h - 36.0 * s
        base_y = next_y + chart_h
        slot_w = iw / n
        bw = min(72.0 * s, slot_w * 0.66)
        parts.append(f'<line x1="{ix:.1f}" y1="{base_y:.1f}" x2="{ix+iw:.1f}" y2="{base_y:.1f}" stroke="{_e(bpal["fg"])}" stroke-opacity="0.28" stroke-width="1.5"/>')
        running = 0.0
        segs = []
        for i, b in enumerate(bars):
            is_anchor = i == 0 or i == len(bars) - 1
            disp = b["display"].strip()
            is_neg = (not is_anchor) and (disp.startswith("-") or disp.startswith("−"))
            if is_anchor:
                running = b["pct"]
                segs.append((b["label"], b["display"], 0.0, b["pct"], "total"))
            else:
                delta = max(6.0, min(48.0, b["pct"] * 0.55))
                lo = max(0.0, running - delta) if is_neg else running
                hi = running if is_neg else min(100.0, running + delta)
                running = lo if is_neg else hi
                segs.append((b["label"], b["display"], lo, hi, "neg" if is_neg else "pos"))
        max_hi = max([100.0] + [sg[3] for sg in segs])
        for i, (lbl, disp, lo, hi, kind) in enumerate(segs):
            bx = ix + i * slot_w + (slot_w - bw) / 2
            y_top = base_y - (hi / max_hi) * (chart_h - 26.0 * s)
            y_bot = base_y - (lo / max_hi) * (chart_h - 26.0 * s)
            bh = max(12.0 * s, y_bot - y_top)
            col = bpal["fg"] if kind == "total" else ("#DC2626" if kind == "neg" else "#15803D")
            if i > 0 and v != "baseline-pills":
                prev = segs[i - 1]
                prev_x = ix + (i - 1) * slot_w + (slot_w + bw) / 2
                conn_val = prev[2] if prev[4] == "neg" else prev[3]
                conn_y = base_y - (conn_val / max_hi) * (chart_h - 26.0 * s)
                parts.append(f'<line x1="{prev_x:.1f}" y1="{conn_y:.1f}" x2="{bx:.1f}" y2="{conn_y:.1f}" stroke="{_e(bpal["muted"])}" stroke-width="1.4" stroke-dasharray="4 3"/>')
            rx_w = min(14.0 * s, bw / 2) if v == "baseline-pills" else 6.0 * s
            parts.append(f'<rect x="{bx:.1f}" y="{y_top:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="{rx_w:.1f}" fill="{_e(col)}"/>')
            txt_col = bpal["fg"] if kind == "total" else col
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{y_top-8*s:.1f}" font-size="{max(11.0,14.5*s):.1f}" font-weight="900" fill="{_e(txt_col)}" text-anchor="middle" font-family="{t_font}">{_e(disp)}</text>')
            short_lbl = f"{lbl[:9]}…" if len(lbl) > 10 else lbl
            parts.append(f'<text x="{bx+bw/2:.1f}" y="{base_y+20*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(short_lbl)}</text>')

    elif btype == "treemap_grid":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s, _str(d.get("subtitle")))
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        rem_h = max(60.0, iy + ih - next_y)
        gap = max(6.0, 9.0 * s)
        total = max(1.0, sum(b["pct"] for b in bars))
        rects = []
        if v == "strip-rows":
            cy_t = next_y
            for i, b in enumerate(bars):
                th = max(24.0, (b["pct"] / total) * (rem_h - gap * max(0, len(bars) - 1)))
                rects.append((ix, cy_t, iw, th, b, i))
                cy_t += th + gap
        elif len(bars) >= 2:
            share = max(0.32, min(0.62, bars[0]["pct"] / total))
            lw = (iw - gap) * share
            rects.append((ix, next_y, lw, rem_h, bars[0], 0))
            rest = bars[1:]
            r_tot = max(1.0, sum(b["pct"] for b in rest))
            rx0, rw, cy_t = ix + lw + gap, max(30.0, iw - lw - gap), next_y
            avail = rem_h - gap * max(0, len(rest) - 1)
            for j, b in enumerate(rest):
                rh = max(24.0, (b["pct"] / r_tot) * avail)
                rects.append((rx0, cy_t, rw, rh, b, j + 1))
                cy_t += rh + gap
        elif bars:
            rects.append((ix, next_y, iw, rem_h, bars[0], 0))
        for rx_t, ry_t, rw_t, rh_t, bar, idx in rects:
            col = bpal["series"][idx % len(bpal["series"])]
            is_lbl = v == "labeled-blocks"
            fill = _mix_hex(col, ref_bg, 0.72 if bpal["isDark"] else 0.85) if is_lbl else col
            ink = bpal["fg"] if is_lbl else _auto_ink(col)
            st_attr = f' stroke="{_e(col)}" stroke-width="2"' if is_lbl else ""
            parts.append(f'<rect x="{rx_t:.1f}" y="{ry_t:.1f}" width="{rw_t:.1f}" height="{rh_t:.1f}" rx="{12*s:.1f}" fill="{_e(fill)}"{st_attr}/>')
            dsz = max(14.0, min(34.0 * s, rh_t * 0.34, rw_t * 0.24))
            parts.append(f'<text x="{rx_t+14*s:.1f}" y="{ry_t+min(rh_t*0.44,dsz+14*s):.1f}" font-size="{dsz:.1f}" font-weight="900" fill="{_e(col if is_lbl else ink)}" font-family="{t_font}">{_e(bar["display"])}</text>')
            if rh_t > 46 * s:
                parts.append(f'<text x="{rx_t+14*s:.1f}" y="{ry_t+rh_t-14*s:.1f}" font-size="{max(11.0,min(16.0*s,rh_t*0.22)):.1f}" font-weight="700" fill="{_e(ink)}" opacity="0.92" font-family="{l_font}">{_e(bar["label"][:22])}</text>')

    elif btype == "pictograph_units":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        ratio = max(1, min(10, round(_num(d.get("filledCount"), 7))))
        total_u = max(ratio, min(10, round(_num(d.get("totalCount"), 10))))
        rem_h = max(60.0, iy + ih - next_y)
        parts.append(f'<text x="{ix:.1f}" y="{next_y+min(44*s,rem_h*0.24):.1f}" font-size="{max(24.0,min(44*s,rem_h*0.24)):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" font-family="{t_font}">{_e(_str(d.get("headline"), f"{ratio} out of {total_u}"))}</text>')
        row_y, row_h = next_y + max(46.0 * s, rem_h * 0.34), max(42.0 * s, rem_h * 0.42)
        cols = min(total_u, 5)
        rows_u = math.ceil(total_u / cols)
        cell_w, cell_h = (iw - 12 * s * (cols - 1)) / cols, (row_h - 12 * s * (rows_u - 1)) / rows_u
        isz = min(cell_w * 0.62, cell_h * 0.88, 52.0 * s)
        for i in range(total_u):
            r_i, c_i = divmod(i, cols)
            cx_u, cy_u = ix + c_i * (cell_w + 12 * s) + cell_w / 2, row_y + r_i * (cell_h + 12 * s) + cell_h / 2
            col = bpal["accent"] if i < ratio else bpal["track"]
            if v == "dot-ratio":
                parts.append(f'<circle cx="{cx_u:.1f}" cy="{cy_u:.1f}" r="{isz*0.46:.1f}" fill="{_e(col)}"/>')
            elif v == "bar-units":
                parts.append(f'<rect x="{cx_u-isz*0.42:.1f}" y="{cy_u-isz*0.42:.1f}" width="{isz*0.84:.1f}" height="{isz*0.84:.1f}" rx="{isz*0.2:.1f}" fill="{_e(col)}"/>')
            else:
                parts.append(f'<circle cx="{cx_u:.1f}" cy="{cy_u-isz*0.26:.1f}" r="{isz*0.19:.1f}" fill="{_e(col)}"/>')
                parts.append(f'<rect x="{cx_u-isz*0.23:.1f}" y="{cy_u-isz*0.04:.1f}" width="{isz*0.46:.1f}" height="{isz*0.52:.1f}" rx="{isz*0.16:.1f}" fill="{_e(col)}"/>')
        parts.append(f'<text x="{ix:.1f}" y="{iy+ih-8*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="600" fill="{_e(bpal["muted"])}">{_e(_str(d.get("caption"))[:62])}</text>')

    elif btype == "slope_chart":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        x_l, x_r = ix + iw * 0.28, ix + iw * 0.72
        top_p, bot_p = next_y + 28 * s, iy + ih - 14 * s
        span_h = max(40.0, bot_p - top_p)
        parts.append(f'<text x="{x_l:.1f}" y="{next_y+14*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["muted"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("leftLabel"), "2021"))}</text>')
        parts.append(f'<text x="{x_r:.1f}" y="{next_y+14*s:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("rightLabel"), "2026"))}</text>')
        parts.append(f'<line x1="{x_l:.1f}" y1="{top_p:.1f}" x2="{x_l:.1f}" y2="{bot_p:.1f}" stroke="{_e(bpal["track"])}" stroke-width="2"/>')
        parts.append(f'<line x1="{x_r:.1f}" y1="{top_p:.1f}" x2="{x_r:.1f}" y2="{bot_p:.1f}" stroke="{_e(bpal["track"])}" stroke-width="2"/>')
        import re as _re
        for i, b in enumerate(bars):
            nums = _re.findall(r"\d+", b["display"])
            fv = max(5.0, min(95.0, float(nums[0]))) if nums else 25.0 + i * 12.0
            tv = max(5.0, min(95.0, float(nums[1]))) if len(nums) > 1 else b["pct"]
            y1, y2 = bot_p - (fv / 100.0) * span_h, bot_p - (tv / 100.0) * span_h
            col = bpal["series"][i % len(bpal["series"])]
            parts.append(f'<line x1="{x_l:.1f}" y1="{y1:.1f}" x2="{x_r:.1f}" y2="{y2:.1f}" stroke="{_e(col)}" stroke-width="3" stroke-linecap="round"/>')
            parts.append(f'<circle cx="{x_l:.1f}" cy="{y1:.1f}" r="{5.5*s:.1f}" fill="{_e(col)}"/>')
            parts.append(f'<circle cx="{x_r:.1f}" cy="{y2:.1f}" r="{6.5*s:.1f}" fill="{_e(col)}"/>')
            parts.append(f'<text x="{x_l-10*s:.1f}" y="{y1:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="end" dominant-baseline="middle">{_e(b["label"][:12])}</text>')
            parts.append(f'<text x="{x_r+10*s:.1f}" y="{y2:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(col)}" dominant-baseline="middle">{round(tv)}%</text>')

    elif btype == "venn_diagram":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))
        rem_h = max(70.0, iy + ih - next_y)
        cx_v, cy_v = ix + iw / 2, next_y + rem_h / 2
        r = min(iw * 0.25, rem_h * 0.36)
        fo = "0.08" if v == "outline-rings" else "0.32"
        if v == "trio-core" or len(items) >= 4:
            for i, (ox, oy) in enumerate([(0.0, -r * 0.48), (-r * 0.56, r * 0.42), (r * 0.56, r * 0.42)]):
                col = bpal["series"][i % len(bpal["series"])]
                parts.append(f'<circle cx="{cx_v+ox:.1f}" cy="{cy_v+oy:.1f}" r="{r:.1f}" fill="{_e(col)}" fill-opacity="{fo}" stroke="{_e(col)}" stroke-width="2.5"/>')
                lbl = items[i]["title"] if i < len(items) else f"Set {i+1}"
                parts.append(f'<text x="{cx_v+ox*1.48:.1f}" y="{cy_v+oy*1.48:.1f}" font-size="{max(12.0,15*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(lbl)}</text>')
            parts.append(f'<text x="{cx_v:.1f}" y="{cy_v+r*0.12:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "CORE"))}</text>')
        else:
            dx = r * 0.58
            for idx, (cx_i, col, fallback) in enumerate([(cx_v - dx, bpal["accent"], "Speed"), (cx_v + dx, bpal["secondary"], "Trust")]):
                parts.append(f'<circle cx="{cx_i:.1f}" cy="{cy_v:.1f}" r="{r:.1f}" fill="{_e(col)}" fill-opacity="{fo}" stroke="{_e(col)}" stroke-width="2.8"/>')
                lbl = items[idx]["title"] if idx < len(items) else fallback
                tx = cx_i - r * 0.36 if idx == 0 else cx_i + r * 0.36
                parts.append(f'<text x="{tx:.1f}" y="{cy_v:.1f}" font-size="{max(13.0,17*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(lbl)}</text>')
            parts.append(f'<circle cx="{cx_v:.1f}" cy="{cy_v:.1f}" r="{r*0.34:.1f}" fill="{_e(bpal["gold"])}"/>')
            parts.append(f'<text x="{cx_v:.1f}" y="{cy_v:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["gold"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{l_font}">{_e(_str(d.get("centerLabel"), "SWEET SPOT"))}</text>')

    elif btype == "spectrum_slider":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:4]
        bar_y, bar_h = next_y + max(50.0, iy + ih - next_y) * 0.56, max(14.0 * s, 20.0 * s)
        gid = f"{clip_id}-spec"
        defs += f'<linearGradient id="{gid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="{_e(bpal["secondary"])}"/><stop offset="50%" stop-color="{_e(bpal["gold"])}"/><stop offset="100%" stop-color="{_e(bpal["accent"])}"/></linearGradient>'
        parts.append(f'<rect x="{ix:.1f}" y="{bar_y-bar_h/2:.1f}" width="{iw:.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="url(#{gid})"/>')
        parts.append(f'<text x="{ix:.1f}" y="{bar_y+bar_h+18*s:.1f}" font-size="{max(10.5,13*s):.1f}" font-weight="900" fill="{_e(bpal["secondary"])}" font-family="{l_font}">{_e(_str(d.get("leftLabel"), "LOW"))}</text>')
        parts.append(f'<text x="{ix+iw:.1f}" y="{bar_y+bar_h+18*s:.1f}" font-size="{max(10.5,13*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" text-anchor="end" font-family="{l_font}">{_e(_str(d.get("rightLabel"), "HIGH"))}</text>')
        for i, b in enumerate(bars):
            px_s = ix + (b["pct"] / 100.0) * iw
            parts.append(f'<circle cx="{px_s:.1f}" cy="{bar_y:.1f}" r="{10*s:.1f}" fill="{_e(bpal["fg"])}" stroke="{_e(ref_bg)}" stroke-width="3"/>')
            ly_s = bar_y - 34 * s if i % 2 == 0 else bar_y + 46 * s
            parts.append(f'<text x="{px_s:.1f}" y="{ly_s:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" font-family="{t_font}">{_e(b["label"])}</text>')

    elif btype == "data_table":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        cols = _as_strings(d.get("columns"), ["Metric", "Before", "Now", "Shift"])[:4]
        items = _as_items(d.get("items"))[:5]
        rem_h = max(60.0, iy + ih - next_y)
        head_h = min(38.0 * s, rem_h * 0.24)
        rh = max(24.0, (rem_h - head_h) / max(1, len(items)))
        cw = iw / max(1, len(cols))
        parts.append(f'<rect x="{ix:.1f}" y="{next_y:.1f}" width="{iw:.1f}" height="{head_h:.1f}" rx="6" fill="{_e(bpal["fg"])}"/>')
        for i, c in enumerate(cols):
            tx = ix + 14 * s if i == 0 else ix + i * cw + cw / 2
            anc = "start" if i == 0 else "middle"
            parts.append(f'<text x="{tx:.1f}" y="{next_y+head_h/2:.1f}" font-size="{max(11.0,13.5*s):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["fg"]))}" text-anchor="{anc}" dominant-baseline="middle" font-family="{l_font}">{_e(c.upper())}</text>')
        for r_i, it in enumerate(items):
            ry = next_y + head_h + r_i * rh
            if v == "striped-cards" or (v != "ledger-ruled" and r_i % 2 == 0):
                parts.append(f'<rect x="{ix:.1f}" y="{ry+2*s:.1f}" width="{iw:.1f}" height="{max(18.0,rh-4*s):.1f}" rx="6" fill="{_e(bpal["track"])}" fill-opacity="0.48"/>')
            vals = [it["title"]] + [x.strip() for x in it["body"].split("|")]
            for c_i in range(len(cols)):
                val = vals[c_i] if c_i < len(vals) else (it["code"] if c_i == len(cols) - 1 else "—")
                tx = ix + 14 * s if c_i == 0 else ix + c_i * cw + cw / 2
                anc = "start" if c_i == 0 else "middle"
                parts.append(f'<text x="{tx:.1f}" y="{ry+rh/2:.1f}" font-size="{max(11.5,14.5*s):.1f}" font-weight="{"800" if c_i == 0 or c_i == len(cols)-1 else "600"}" fill="{_e(bpal["accent"] if c_i == len(cols)-1 else bpal["fg"])}" text-anchor="{anc}" dominant-baseline="middle" font-family="{t_font if c_i == 0 else l_font}">{_e(val[:18])}</text>')

    elif btype == "footnote_key":
        items = _as_items(d.get("items"))[:4]
        cw = iw / max(1, len(items))
        for i, it in enumerate(items):
            col = bpal["series"][i % len(bpal["series"])]
            bx, cy_f = ix + i * cw, iy + ih / 2
            parts.append(f'<rect x="{bx:.1f}" y="{cy_f-7*s:.1f}" width="{14*s:.1f}" height="{14*s:.1f}" rx="4" fill="{_e(col)}"/>')
            parts.append(f'<text x="{bx+20*s:.1f}" y="{cy_f:.1f}" font-size="{max(11.0,13*s):.1f}" font-weight="700" fill="{_e(bpal["fg"])}" dominant-baseline="middle">{_e(it["title"][:18])}</text>')

    elif btype == "progress_bars_card":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        bars = _as_bars(d.get("bars"))[:5]
        rh = max(28.0, (iy + ih - next_y) / max(1, len(bars)))
        for i, b in enumerate(bars):
            ry = next_y + i * rh
            col = bpal["series"][i % len(bpal["series"])]
            bh = max(5.0, 7.0 * s) if v == "minimal-lines" else max(12.0, min(22.0 * s, rh * 0.34))
            by = ry + rh * 0.56
            parts.append(f'<text x="{ix:.1f}" y="{ry+rh*0.32:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" font-family="{l_font}">{_e(b["label"])}</text>')
            parts.append(f'<text x="{ix+iw:.1f}" y="{ry+rh*0.32:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(col)}" text-anchor="end" font-family="{t_font}">{_e(b["display"])}</text>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{by:.1f}" width="{max(bh, (b["pct"]/100.0)*iw):.1f}" height="{bh:.1f}" rx="{bh/2:.1f}" fill="{_e(col)}"/>')
            if v == "target-ticks":
                tx_p = ix + iw * 0.8
                parts.append(f'<line x1="{tx_p:.1f}" y1="{by-5*s:.1f}" x2="{tx_p:.1f}" y2="{by+bh+5*s:.1f}" stroke="{_e(bpal["gold"])}" stroke-width="3"/>')

    elif btype == "ratio_compare":
        mult = _str(d.get("multiplier"), "4.2×")
        l_lbl, l_val = _str(d.get("leftLabel"), "Base"), _str(d.get("leftValue"), "1.0×")
        r_lbl, r_val = _str(d.get("rightLabel"), "Peak"), _str(d.get("rightValue"), "4.2×")
        ratio = max(0.18, min(0.65, _num(d.get("smallRatio"), 0.32)))
        cx_l, cx_r, cy_r = ix + iw * 0.24, ix + iw * 0.72, iy + ih * 0.52
        r_big = min(iw * 0.2, ih * 0.34)
        r_small = max(18.0 * s, r_big * math.sqrt(ratio))
        parts.append(f'<circle cx="{cx_l:.1f}" cy="{cy_r:.1f}" r="{r_small:.1f}" fill="{_e(bpal["track"])}" stroke="{_e(bpal["muted"])}" stroke-width="2"/>')
        parts.append(f'<circle cx="{cx_r:.1f}" cy="{cy_r:.1f}" r="{r_big:.1f}" fill="{_e(bpal["accent"])}"/>')
        parts.append(f'<text x="{cx_l:.1f}" y="{cy_r:.1f}" font-size="{max(12.0,r_small*0.46):.1f}" font-weight="900" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(l_val)}</text>')
        parts.append(f'<text x="{cx_r:.1f}" y="{cy_r:.1f}" font-size="{max(18.0,r_big*0.46):.1f}" font-weight="900" fill="{_e(_auto_ink(bpal["accent"]))}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(r_val)}</text>')
        parts.append(f'<text x="{ix+iw*0.47:.1f}" y="{iy+24*s:.1f}" font-size="{max(14.0,19*s):.1f}" font-weight="900" fill="{_e(bpal["gold"])}" text-anchor="middle" font-family="{l_font}">{_e(mult)} LARGER</text>')

    elif btype == "mind_map":
        center = _str(d.get("centerLabel"), "CORE IDEA")
        items = _as_items(d.get("items"))[:4]
        cx_m, cy_m = ix + iw / 2, iy + ih / 2
        nw, nh = min(170.0 * s, iw * 0.3), min(54.0 * s, ih * 0.24)
        side_cnt = math.ceil(len(items) / 2)
        for i, it in enumerate(items):
            is_left = i < side_cnt
            row_i = i if is_left else i - side_cnt
            tot_s = side_cnt if is_left else max(1, len(items) - side_cnt)
            ny = iy + ((row_i + 0.5) / max(1, tot_s)) * ih
            nx = ix + nw * 0.48 if is_left else ix + iw - nw * 0.48
            bw = min(nw, iw * 0.34)
            col = bpal["series"][i % len(bpal["series"])]
            mx = (cx_m + nx) / 2
            parts.append(f'<path d="M {cx_m:.1f} {cy_m:.1f} C {mx:.1f} {cy_m:.1f}, {mx:.1f} {ny:.1f}, {nx:.1f} {ny:.1f}" fill="none" stroke="{_e(col)}" stroke-width="2.6"/>')
            parts.append(f'<rect x="{nx-bw/2:.1f}" y="{ny-nh/2:.1f}" width="{bw:.1f}" height="{nh:.1f}" rx="12" fill="{_e(_mix_hex(col, ref_bg, 0.84))}" stroke="{_e(col)}" stroke-width="1.8"/>')
            parts.append(f'<text x="{nx:.1f}" y="{ny:.1f}" font-size="{max(10.5,13.5*s):.1f}" font-weight="800" fill="{_e(bpal["fg"])}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["title"][:16])}</text>')
        parts.append(f'<circle cx="{cx_m:.1f}" cy="{cy_m:.1f}" r="{min(52*s,iw*0.14,ih*0.28):.1f}" fill="{_e(bpal["accent"])}"/>')
        parts.append(_tspans(_wrap(center, 10, 2), cx_m, cy_m - 2, 16 * s, max(11.0, 13.5 * s), _auto_ink(bpal["accent"]), weight=900, anchor="middle", extra_attrs=f'font-family="{l_font}"'))

    elif btype == "swot_grid":
        items = _as_items(d.get("items"))[:4]
        meta = [("S", "Strengths", "#15803D"), ("W", "Weaknesses", "#DC2626"), ("O", "Opportunities", "#2563EB"), ("T", "Threats", "#D97706")]
        gap = max(10.0, 12.0 * s)
        cw, ch = (iw - gap) / 2, (ih - gap) / 2
        for i, (code, title_m, col) in enumerate(meta):
            it = items[i] if i < len(items) else {"code": code, "title": title_m, "body": ""}
            qx, qy = ix + (i % 2) * (cw + gap), iy + (i // 2) * (ch + gap)
            parts.append(f'<rect x="{qx:.1f}" y="{qy:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="{_e(_mix_hex(col, ref_bg, 0.78 if bpal["isDark"] else 0.9))}" stroke="{col}" stroke-opacity="0.55" stroke-width="1.8"/>')
            parts.append(f'<text x="{qx+16*s:.1f}" y="{qy+30*s:.1f}" font-size="{max(13.0,17*s):.1f}" font-weight="900" fill="{col}" font-family="{l_font}">{code} · {_e((it["title"] or title_m).upper())}</text>')
            parts.append(_tspans(_wrap(it["body"], max(12, int((cw - 32 * s) / (14.5 * s * 0.54))), 4), qx + 16 * s, qy + 62 * s, 20 * s, max(11.5, 15 * s), bpal["fg"], weight=600))

    elif btype == "countdown_milestone":
        hd_svg, next_y = _render_block_heading(_str(d.get("heading")), ix, iy, iw, tokens, bpal, s)
        parts.append(hd_svg)
        items = _as_items(d.get("items"))[:3]
        n = max(1, len(items))
        gap = 12 * s
        cw = (iw - gap * (n - 1)) / n
        rem_h = max(60.0, iy + ih - next_y)
        for i, it in enumerate(items):
            bx = ix + i * (cw + gap)
            col = bpal["series"][i % len(bpal["series"])]
            is_flip = v == "flip-digits"
            parts.append(f'<rect x="{bx:.1f}" y="{next_y:.1f}" width="{cw:.1f}" height="{rem_h:.1f}" rx="14" fill="{_e(bpal["fg"] if is_flip else _mix_hex(col, ref_bg, 0.88))}" stroke="{_e(col)}" stroke-width="1.8"/>')
            fg_c = _auto_ink(bpal["fg"]) if is_flip else bpal["fg"]
            parts.append(f'<text x="{bx+cw/2:.1f}" y="{next_y+rem_h*0.36:.1f}" font-size="{max(24.0,min(46*s,cw*0.28)):.1f}" font-weight="900" fill="{_e(bpal["gold"] if is_flip else col)}" text-anchor="middle" dominant-baseline="middle" font-family="{t_font}">{_e(it["code"])}</text>')
            parts.append(f'<text x="{bx+cw/2:.1f}" y="{next_y+rem_h*0.65:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(fg_c)}" text-anchor="middle" font-family="{l_font}">{_e(it["title"])}</text>')
            parts.append(_tspans(_wrap(it["body"], max(10, int((cw - 20 * s) / (13 * s * 0.56))), 2), bx + cw / 2, next_y + rem_h * 0.84, 16 * s, max(10.5, 13 * s), fg_c if is_flip else bpal["body"], weight=500, anchor="middle"))

    elif btype == "poll_card":
        q_lines = _wrap(_str(d.get("question"), "Poll Question"), max(14, int(iw / (21 * s * 0.54))), 2)
        parts.append(_tspans(q_lines, ix, iy + 24 * s, 26 * s, max(16.0, 22 * s), bpal["fg"], weight=900, extra_attrs=f'font-family="{t_font}"'))
        bars = _as_bars(d.get("bars"))[:4]
        top_b = iy + 24 * s + len(q_lines) * 26 * s + 10 * s
        rem_h = max(60.0, iy + ih - top_b - 24 * s)
        rh = rem_h / max(1, len(bars))
        win_idx = max(range(len(bars)), key=lambda idx: bars[idx]["pct"]) if bars else 0
        for i, b in enumerate(bars):
            ry = top_b + i * rh
            win = i == win_idx
            col = bpal["accent"] if win else bpal["secondary"]
            bh = max(28.0, rh - 10 * s)
            parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{iw:.1f}" height="{bh:.1f}" rx="10" fill="{_e(bpal["track"])}"/>')
            parts.append(f'<rect x="{ix:.1f}" y="{ry:.1f}" width="{max(bh, (b["pct"]/100.0)*iw):.1f}" height="{bh:.1f}" rx="10" fill="{_e(col)}" fill-opacity="{"0.92" if win else "0.38"}"/>')
            l_ink = _auto_ink(col) if (b["pct"] > 38 and win) else bpal["fg"]
            parts.append(f'<text x="{ix+16*s:.1f}" y="{ry+bh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="{"900" if win else "700"}" fill="{_e(l_ink)}" dominant-baseline="middle">{"✓ " if win else ""}{_e(b["label"])}</text>')
            parts.append(f'<text x="{ix+iw-14*s:.1f}" y="{ry+bh/2:.1f}" font-size="{max(12.0,16*s):.1f}" font-weight="900" fill="{_e(_auto_ink(col) if b["pct"] > 86 and win else bpal["fg"])}" text-anchor="end" dominant-baseline="middle" font-family="{t_font}">{_e(b["display"])}</text>')
        parts.append(f'<text x="{ix:.1f}" y="{iy+ih-6*s:.1f}" font-size="{max(10.5,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" font-family="{l_font}">{_e(_str(d.get("votesLabel")).upper())}</text>')

    elif btype == "headline_card":
        parts.append(f'<text x="{ix:.1f}" y="{iy+20*s:.1f}" font-size="{max(11.0,14*s):.1f}" font-weight="900" fill="{_e(bpal["accent"])}" letter-spacing="1.6" font-family="Georgia, serif">{_e(_str(d.get("publication"), "BRIEF").upper())}</text>')
        parts.append(f'<text x="{ix+iw:.1f}" y="{iy+20*s:.1f}" font-size="{max(10.0,12.5*s):.1f}" font-weight="700" fill="{_e(bpal["muted"])}" text-anchor="end" font-family="{l_font}">{_e(_str(d.get("date")))}</text>')
        parts.append(f'<line x1="{ix:.1f}" y1="{iy+32*s:.1f}" x2="{ix+iw:.1f}" y2="{iy+32*s:.1f}" stroke="{_e(bpal["fg"])}" stroke-width="2"/>')
        h_sz = max(18.0, min(28.0 * s, ih * 0.16))
        h_lines = _wrap(_str(d.get("title")), max(14, int(iw / (h_sz * 0.54))), 3)
        parts.append(_tspans(h_lines, ix, iy + 32 * s + h_sz * 1.15, h_sz * 1.2, h_sz, bpal["fg"], weight=900, extra_attrs='font-family="Georgia, serif"'))
        ex_y = iy + 32 * s + h_sz * 1.15 + len(h_lines) * h_sz * 1.2 + 8 * s
        if v == "highlighted-quote":
            parts.append(f'<rect x="{ix:.1f}" y="{ex_y-16*s:.1f}" width="{iw:.1f}" height="{max(30.0,iy+ih-ex_y+12*s):.1f}" rx="6" fill="{_e(bpal["gold"])}" fill-opacity="0.24"/>')
        parts.append(_tspans(_wrap(_str(d.get("body")), max(16, int((iw - 12 * s) / (15 * s * 0.54))), 3), ix + (10 * s if v == "highlighted-quote" else 0.0), ex_y + 4 * s, 21 * s, max(12.0, 15.5 * s), bpal["body"], weight=600, extra_attrs='font-family="Georgia, serif" font-style="italic"'))

    elif btype == "numbered_banner":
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

    return f'<defs>{defs}</defs>{shell}<g clip-path="url(#{clip_id})">{"".join(parts)}</g>'


def render_block_slide_svg(
    *,
    slide: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int = 1,
    total_slides: int = 1,
    section_label: str = "STUDIO",
    branding_enabled: bool = True,
    brand_handle: str = "@content.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    cover_payload: Optional[Dict[str, Any]] = None,
) -> str:
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0

    if slide.get("role") == "cover" and slide.get("coverStyleOverride") not in (None, "blocks") and cover_payload:
        return render_cover_svg(
            payload=cover_payload,
            aspect=aspect,
            tokens=tokens,
            cover_style=str(slide["coverStyleOverride"]),
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
            slide_num=slide_num,
            total_slides=total_slides,
        )

    slide_tokens = _resolve_slide_tokens(tokens, slide.get("backdrop"))
    backdrop = _render_backdrop(w=w, h=h, tokens=slide_tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    if slide.get("hideChrome"):
        chrome, top_y, bot_y = "", max(24.0, 42.0 * s), h - max(24.0, 42.0 * s)
    else:
        counter = f"{slide_num:02d} / {total_slides:02d}" if total_slides > 1 else aspect.ratio_text
        chrome, top_y, bot_y = _render_chrome(
            w=w, h=h, tokens=slide_tokens, branding_enabled=branding_enabled,
            brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
            section_label=section_label, counter_text=counter,
            footer_text=f"{brand_handle} · {section_label}", hide_top=False,
        )

    pad_x = 0.0 if slide.get("padding") == "bleed" else max(28.0, 52.0 * s)
    row_gap = max(12.0, 20.0 * s)
    content_x, content_y = pad_x, top_y + 12.0 * s
    content_w, content_h = max(120.0, w - 2 * pad_x), max(120.0, bot_y - top_y - 24.0 * s)

    rows = [r for r in (slide.get("rows") or []) if r.get("blocks")]
    total_w = sum(max(0.25, float(r.get("heightWeight") or 1.0)) for r in rows) or 1.0
    avail_h = max(60.0, content_h - row_gap * max(0, len(rows) - 1))

    body: List[str] = []
    cur_y = content_y
    for row in rows:
        blocks = list(row.get("blocks") or [])
        rh = max(36.0, avail_h * (max(0.25, float(row.get("heightWeight") or 1.0)) / total_w))
        spans = _normalize_spans(blocks)
        col_gap = max(10.0, 18.0 * s)
        col_unit = max(10.0, (content_w - col_gap * max(0, len(blocks) - 1)) / 12.0)
        cur_x = content_x
        for block, sp in zip(blocks, spans):
            bw = col_unit * sp
            body.append(_render_block_svg(block, cur_x, cur_y, bw, rh, slide_tokens, s, str(slide.get("id") or "sl")))
            cur_x += bw + col_gap
        cur_y += rh + row_gap

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(body)}{chrome}'
        f"</svg>"
    )


def render_block_deck_svgs(
    *,
    doc: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    branding_enabled: bool = True,
    brand_handle: str = "@content.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    cover_payload: Optional[Dict[str, Any]] = None,
) -> List[str]:
    slides = list(doc.get("slides") or [])
    total = len(slides)
    label = str(doc.get("title") or "STUDIO").upper()[:22]
    return [
        render_block_slide_svg(
            slide=sl,
            aspect=aspect,
            tokens=tokens,
            slide_num=i + 1,
            total_slides=total,
            section_label=label,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
            cover_payload=cover_payload,
        )
        for i, sl in enumerate(slides)
    ]
