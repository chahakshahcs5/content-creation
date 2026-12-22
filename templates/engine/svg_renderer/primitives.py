"""Self-contained SVG renderer for PPT slides (10-20), infographics, and covers across any aspect ratio."""

from __future__ import annotations

import html
import math
import re
import textwrap
from typing import Any, Dict, List, Optional, Sequence, Tuple

from ..aspect import AspectSpec
from ..cover_art import (
    get_keyword_edition_badge,
    get_keyword_vibe,
    render_cover_abstract_art,
    render_cover_decor,
)


def _e(val: Any) -> str:
    return html.escape(str(val or ""), quote=True)


def _wrap(text: str, max_chars: int, max_lines: int = 3) -> List[str]:
    words = str(text or "").strip()
    if not words:
        return []
    lines = textwrap.wrap(words, width=max(12, max_chars), break_long_words=True)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        if len(lines[-1]) > 3:
            lines[-1] = lines[-1][:-1].rstrip() + "…"
    return lines


def _tspans(lines: List[str], x: float, y: float, line_h: float, font_size: float, fill: str, weight: int = 600, anchor: str = "start", extra_attrs: str = "") -> str:
    if not lines:
        return ""
    font_attr = "" if "font-family=" in extra_attrs else ' font-family="Segoe UI, system-ui, sans-serif"'
    extra = f" {extra_attrs}" if extra_attrs else ""
    parts = [f'<text x="{x:.1f}" y="{y:.1f}" font-size="{font_size:.1f}" font-weight="{weight}" fill="{_e(fill)}" text-anchor="{anchor}"{font_attr}{extra}>']
    for idx, ln in enumerate(lines):
        dy = "0" if idx == 0 else f"{line_h:.1f}"
        parts.append(f'<tspan x="{x:.1f}" dy="{dy}">{_e(ln)}</tspan>')
    parts.append("</text>")
    return "".join(parts)


def _font_family(role: str, tokens: Dict[str, Any]) -> str:
    fs = tokens.get("font_style") or "modern-sans"
    if fs == "editorial-serif" and role == "title":
        return "Georgia, 'Liberation Serif', 'DejaVu Serif', serif"
    if fs == "tech-mono" and role in ("title", "label"):
        return "Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace"
    return "Segoe UI, Plus Jakarta Sans, system-ui, sans-serif"


def _title_char_factor(tokens: Dict[str, Any]) -> float:
    fs = tokens.get("font_style") or "modern-sans"
    if fs == "tech-mono":
        return 0.62
    if fs == "editorial-serif":
        return 0.57
    return 0.56


def _render_styled_card(
    *,
    x: float,
    y: float,
    w: float,
    h: float,
    rx: float = 18.0,
    stroke_color: str,
    stroke_width: float = 2.0,
    accent_bar_color: Optional[str] = None,
    top_bar: bool = False,
    pal: Dict[str, str],
    tokens: Dict[str, Any],
    s: float,
) -> str:
    bar_col = accent_bar_color or pal["accent"]
    cs = tokens.get("card_style") or "rounded"
    is_dark = bool(tokens.get("is_dark", False))

    if cs == "brutalist-shadow":
        off = 6.5 * s
        ink_stroke = bar_col if is_dark else pal["inkStrong"]
        tb = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{8*s:.1f}" fill="{_e(bar_col)}"/>' if top_bar else ""
        return (
            f'<rect x="{x + off:.1f}" y="{y + off:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{_e(ink_stroke)}"/>'
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{_e(pal["surfaceBg"])}" stroke="{_e(ink_stroke)}" stroke-width="2.4"/>'
            + tb
        )

    if cs == "glass-frost":
        rr = max(rx, 20.0)
        spec_op = "0.26" if is_dark else "0.88"
        tb = f'<rect x="{x + 14*s:.1f}" y="{y + 1.5:.1f}" width="{w * 0.36:.1f}" height="5" rx="2.5" fill="{_e(bar_col)}"/>' if top_bar else ""
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rr:.1f}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.78" stroke="{_e(stroke_color)}" stroke-width="1.8"/>'
            f'<line x1="{x + rr:.1f}" y1="{y + 1.5:.1f}" x2="{x + w - rr:.1f}" y2="{y + 1.5:.1f}" stroke="#FFFFFF" stroke-opacity="{spec_op}" stroke-width="2.2"/>'
            + tb
        )

    if cs == "editorial-flat":
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.56"/>'
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{max(3.0, 4*s):.1f}" fill="{_e(bar_col)}"/>'
            f'<line x1="{x:.1f}" y1="{y + h:.1f}" x2="{x + w:.1f}" y2="{y + h:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>'
        )

    if cs == "left-accent-bar":
        bw = max(6.0, 8.5 * s)
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="12" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.4"/>'
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{bw:.1f}" height="{h:.1f}" rx="4" fill="{_e(bar_col)}"/>'
        )

    if cs == "notebook-ruled":
        step = max(22.0, 28.0 * s)
        rules: List[str] = []
        ly = y + step
        while ly < y + h - 8 * s:
            rules.append(f'<line x1="{x + 8*s:.1f}" y1="{ly:.1f}" x2="{x + w - 8*s:.1f}" y2="{ly:.1f}"/>')
            ly += step
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="8" fill="{_e(pal["surfaceBg"])}" stroke="{_e(stroke_color)}" stroke-width="1.6"/>'
            f'<g stroke="{_e(pal["hairline"])}" stroke-opacity="0.32" stroke-width="1">{"".join(rules)}</g>'
            f'<line x1="{x + 12*s:.1f}" y1="{y + 6*s:.1f}" x2="{x + 12*s:.1f}" y2="{y + h - 6*s:.1f}" stroke="{_e(bar_col)}" stroke-opacity="0.42" stroke-width="1.8"/>'
        )

    if cs == "ticket-notch":
        inset = 8.0 * s
        nr = max(6.0, 8.0 * s)
        mid_y = y + h * 0.5
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="12" fill="{_e(pal["surfaceBg"])}" stroke="{_e(stroke_color)}" stroke-width="1.6"/>'
            f'<rect x="{x + inset:.1f}" y="{y + inset:.1f}" width="{w - 2*inset:.1f}" height="{h - 2*inset:.1f}" rx="8" fill="none" stroke="{_e(bar_col)}" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="7 5"/>'
            f'<circle cx="{x:.1f}" cy="{mid_y:.1f}" r="{nr:.1f}" fill="{_e(pal["canvasBg"])}"/>'
            f'<circle cx="{x + w:.1f}" cy="{mid_y:.1f}" r="{nr:.1f}" fill="{_e(pal["canvasBg"])}"/>'
        )

    if cs == "double-frame":
        inset = 7.0 * s
        fgold = pal.get("gold") or bar_col
        tb = f'<rect x="{x + inset:.1f}" y="{y:.1f}" width="{w - 2*inset:.1f}" height="{5*s:.1f}" fill="{_e(bar_col)}"/>' if top_bar else ""
        return (
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="4" fill="{_e(pal["surfaceBg"])}" stroke="{_e(stroke_color)}" stroke-width="1.9"/>'
            f'<rect x="{x + inset:.1f}" y="{y + inset:.1f}" width="{w - 2*inset:.1f}" height="{h - 2*inset:.1f}" rx="2" fill="none" stroke="{_e(fgold)}" stroke-opacity="0.72" stroke-width="1.2"/>'
            + tb
        )

    shadow_svg = (
        f'<rect x="{x:.1f}" y="{y + 5*s:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="#0F172A" fill-opacity="0.045"/>'
        f'<rect x="{x:.1f}" y="{y + 2*s:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="#0F172A" fill-opacity="0.035"/>'
        if not is_dark
        else ""
    )
    tb = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="8" rx="4" fill="{_e(bar_col)}"/>' if top_bar else ""
    return (
        shadow_svg
        + f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{_e(pal["surfaceBg"])}" stroke="{_e(stroke_color)}" stroke-width="{min(stroke_width, 1.5)}"/>'
        + tb
    )


def _short_svg_id(seed: str) -> str:
    h_val = 2166136261
    for ch in seed:
        h_val ^= ord(ch)
        h_val = (h_val * 16777619) & 0xFFFFFFFF
    return hex(h_val)[2:]


def _parse_hex_rgb(hex_str: str) -> Optional[Tuple[int, int, int]]:
    clean = str(hex_str or "").strip().lstrip("#")
    if len(clean) == 3 and all(c in "0123456789abcdefABCDEF" for c in clean):
        return (int(clean[0] * 2, 16), int(clean[1] * 2, 16), int(clean[2] * 2, 16))
    if len(clean) == 6 and all(c in "0123456789abcdefABCDEF" for c in clean):
        return (int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16))
    return None


def _hex_luma_255(hex_str: str) -> float:
    rgb = _parse_hex_rgb(hex_str)
    if not rgb:
        return 240.0
    return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]


def _contrast_text_on(hex_str: str) -> str:
    rgb = _parse_hex_rgb(hex_str)
    if not rgb:
        return "#FFFFFF"
    luma = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255.0
    return "#0F172A" if luma > 0.56 else "#FFFFFF"


def _mix_hex(hex_a: str, hex_b: str, t: float) -> str:
    a = _parse_hex_rgb(hex_a)
    b = _parse_hex_rgb(hex_b)
    if not a or not b:
        return hex_a
    r = max(0, min(255, round(a[0] + (b[0] - a[0]) * t)))
    g = max(0, min(255, round(a[1] + (b[1] - a[1]) * t)))
    bl = max(0, min(255, round(a[2] + (b[2] - a[2]) * t)))
    return f"#{r:02x}{g:02x}{bl:02x}"


def _sanitize_svg_for_raster(svg: str) -> str:
    if "rgba(" not in svg:
        return svg

    def _fix_tag(match: re.Match[str]) -> str:
        tag = match.group(1)
        attrs = match.group(2)
        if "rgba(" not in attrs:
            return match.group(0)
        next_attrs = attrs
        for kind in ("fill", "stroke"):
            re_rgba = re.compile(rf'{kind}="rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)"', re.I)
            m = re_rgba.search(next_attrs)
            if m:
                r = max(0, min(255, int(m.group(1))))
                g = max(0, min(255, int(m.group(2))))
                b = max(0, min(255, int(m.group(3))))
                hex_col = f"#{r:02x}{g:02x}{b:02x}"
                alpha = max(0.0, min(1.0, float(m.group(4))))
                next_attrs = re_rgba.sub(f'{kind}="{hex_col}"', next_attrs, count=1)
                op_re = re.compile(rf'({kind}-opacity=")([0-9.]+)"', re.I)
                op_m = op_re.search(next_attrs)
                if op_m:
                    combined = max(0.0, min(1.0, alpha * float(op_m.group(2))))
                    next_attrs = op_re.sub(f'{kind}-opacity="{combined:.3f}"', next_attrs, count=1)
                else:
                    next_attrs = next_attrs.replace(f'{kind}="{hex_col}"', f'{kind}="{hex_col}" {kind}-opacity="{alpha:.3f}"', 1)
        return f"<{tag}{next_attrs}>"

    return re.sub(r"<([a-zA-Z0-9]+)\b([^>]*)>", _fix_tag, svg)


def _render_soft_radial_glow(cx: float, cy: float, max_r: float, col_hex: str, peak_opacity: float) -> str:
    count = 22
    step_op = peak_opacity / count
    return "".join(
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{max_r * (1.0 - i * (0.88 / count)):.1f}" fill="{_e(col_hex)}" fill-opacity="{step_op:.4f}"/>'
        for i in range(count)
    )


def _render_linear_band_rect(
    x: float,
    y: float,
    rw: float,
    rh: float,
    rx: float,
    stop1: str,
    stop2: str,
    clip_id: Optional[str] = None,
    mirror_mid: bool = False,
) -> str:
    if rx <= 0:
        max_dim = max(rw, rh)
        return (
            _render_soft_radial_glow(x + rw * 0.5, y + rh * (0.38 if mirror_mid else 0.68), max_dim * 0.68, stop2, 0.58)
            + _render_soft_radial_glow(x + rw * 0.18, y + rh * 0.85, max_dim * 0.48, stop2, 0.32)
        )
    glow_r = min(rw, rh) * 0.38
    cx = x + rw - glow_r * 0.95
    cy = y + rh - glow_r * 0.95
    return (
        f'<rect x="{x:.1f}" y="{y:.1f}" width="{rw:.1f}" height="{rh:.1f}" rx="{rx}" fill="{_e(stop1)}"/>'
        + _render_soft_radial_glow(cx, cy, glow_r, stop2, 0.45)
    )


def _fit_cover_headline(
    text: str, text_w: float, base_size: float, min_size: float, max_lines: int
) -> Tuple[List[str], float]:
    font_size = base_size
    max_chars = max(12, int(text_w / (font_size * 0.60)))
    lines = _wrap(text, max_chars, max_lines=max_lines)
    clipped = len(lines) >= max_lines and lines[-1].endswith("…")
    if len(lines) > 3 or clipped:
        font_size = max(min_size, base_size * 0.82)
        max_chars = max(14, int(text_w / (font_size * 0.60)))
        lines = _wrap(text, max_chars, max_lines=max_lines)
    return lines, font_size


def _render_cover_typography_stack(
    *,
    x: float,
    width: float,
    zone_top: float,
    zone_h: float,
    v_bias: float = 0.46,
    align: str = "start",
    kicker_text: str,
    title_lines: List[str],
    title_size: float,
    title_font_attr: str,
    sub_lines: List[str],
    sub_size: float,
    is_centered: bool,
    is_track: bool,
    s: float,
    inks: Dict[str, str],
) -> str:
    is_mid = align == "middle"
    show_track = is_track and not is_mid
    tx = x + 22 * s if show_track else (x + width / 2 if is_mid else x)
    kicker_h = 34 * s if kicker_text else 0.0
    title_line_h = title_size * 1.1
    title_h = max(1, len(title_lines)) * title_line_h
    div_gap_top = 18 * s
    div_h = 26 * s
    sub_line_h = sub_size * 1.38
    sub_h = len(sub_lines) * sub_line_h if sub_lines else 0.0
    stack_h = kicker_h + (22 * s if kicker_h else 0.0) + title_h + div_gap_top + div_h + (12 * s + sub_h if sub_h else 0.0)
    start_y = zone_top + max(10 * s, (zone_h - stack_h) * v_bias)

    out: List[str] = []
    cur_y = start_y

    if kicker_text:
        k_sz = max(14.0, 18.0 * s)
        if is_centered:
            out.append(
                f'<text x="{tx:.1f}" y="{cur_y + 22*s:.1f}" font-size="{k_sz:.1f}" font-weight="800" fill="{_e(inks["kicker"])}" text-anchor="middle" letter-spacing="1.6" font-family="Segoe UI, sans-serif">{_e(kicker_text.upper())}</text>'
            )
        else:
            kw = min(width - (24 * s if show_track else 0.0), max(150 * s, len(kicker_text) * k_sz * 0.62 + 34 * s))
            out.append(
                f'<rect x="{tx:.1f}" y="{cur_y:.1f}" width="{kw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(inks["pillBg"])}" stroke="{_e(inks["pillBorder"])}" stroke-width="1.2"/>'
            )
            out.append(
                f'<text x="{tx + kw/2:.1f}" y="{cur_y + 22*s:.1f}" font-size="{max(12, 15*s):.1f}" font-weight="800" fill="{_e(inks["kicker"])}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(kicker_text.upper())}</text>'
            )
        cur_y += kicker_h + 24 * s

    title_baseline_y = cur_y + title_size * 0.86
    out.append(_tspans(title_lines, tx, title_baseline_y, title_line_h, title_size, inks["title"], weight=900, anchor=align, extra_attrs=title_font_attr))
    title_bottom_y = title_baseline_y + max(0, len(title_lines) - 1) * title_line_h + title_size * 0.22
    div_y = title_bottom_y + div_gap_top

    if is_centered:
        out.append(f'<line x1="{tx - 110*s:.1f}" y1="{div_y:.1f}" x2="{tx + 110*s:.1f}" y2="{div_y:.1f}" stroke="{_e(inks["rule"])}" stroke-opacity="0.35" stroke-width="1.5"/>')
        out.append(f'<rect x="{tx - 44*s:.1f}" y="{div_y - 2.5*s:.1f}" width="{88*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(inks["rule"])}"/>')
    else:
        out.append(f'<rect x="{tx:.1f}" y="{div_y:.1f}" width="{78*s:.1f}" height="{5*s:.1f}" rx="2.5" fill="{_e(inks["rule"])}"/>')

    if sub_lines:
        sub_y = div_y + div_h + sub_size * 0.52
        out.append(_tspans(sub_lines, tx, sub_y, sub_line_h, sub_size, inks["sub"], weight=500, anchor=align))

    if show_track:
        bar_h = max(120 * s, stack_h)
        out.append(f'<rect x="{x:.1f}" y="{start_y:.1f}" width="{7*s:.1f}" height="{bar_h:.1f}" rx="3.5" fill="{_e(inks["rule"])}"/>')

    return "".join(out)


def _render_theme_accent(w: int, h: int, pal: Dict[str, Any], seed: int) -> str:
    """Seeded decorative accent tucked strictly in outer corners clear of slide content."""
    m = min(w, h)
    kind = seed % 4
    sw = max(1.0, 1.4 * (m / 1080))
    out: List[str] = []

    if kind == 0:
        x_a, y_a, length = w - m * 0.04, h - m * 0.09, m * 0.055
        out.append(f'<path d="M{x_a:.1f} {y_a - length:.1f} L{x_a:.1f} {y_a:.1f} L{x_a - length:.1f} {y_a:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.14" stroke-width="{sw * 1.4:.1f}"/>')
    elif kind == 1:
        dx = m * 0.09
        out.append(f'<polygon points="0,{h - dx:.1f} {dx:.1f},{h} 0,{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.06"/>')
    elif kind == 2:
        radius = m * 0.08
        out.append(f'<circle cx="{w}" cy="0" r="{radius:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.1" stroke-width="{sw:.1f}"/>')
    else:
        for i in range(4):
            ry = h * 0.78 + i * m * 0.028
            c_dot = pal["accent"] if i % 2 == 0 else pal["secondary"]
            out.append(f'<circle cx="{w * 0.975:.1f}" cy="{ry:.1f}" r="{m * 0.0035:.1f}" fill="{_e(c_dot)}" fill-opacity="0.16"/>')
    return "".join(out)


def _render_backdrop(
    *,
    w: int,
    h: int,
    tokens: Dict[str, Any],
    bg_data_uri: Optional[str],
    background_enabled: bool,
    scrim_override: Optional[float] = None,
) -> str:
    pal = tokens["palette"]
    pattern = tokens.get("pattern", "radial-swoosh")
    is_dark = tokens.get("is_dark", False)
    scrim_op = scrim_override if scrim_override is not None else tokens.get("scrimOpacity", 0.2)
    alt_bg = pal.get("canvasBgAlt", pal["canvasBg"])
    parts: List[str] = []

    if background_enabled and not bg_data_uri and pattern in ("aurora-mesh", "warm-gradient-wash"):
        parts.append(f'<rect width="{w}" height="{h}" fill="{_e(pal["canvasBg"])}"/>')
        parts.append(_render_linear_band_rect(0, 0, w, h, 0, pal["canvasBg"], alt_bg, None, pattern == "aurora-mesh"))
    elif not background_enabled or pattern in (
        "notebook-grid",
        "risograph-grain",
        "newspaper-columns",
        "split-duotone",
        "architect-draft",
        "ticket-stub",
        "mosaic-checker",
        "comic-halftone",
        "terminal-scan",
        "kinetic-stripe",
        "memphis-play",
        "zen-waves",
        "gradient-mesh-aura",
        "none",
    ):
        parts.append(f'<rect width="{w}" height="{h}" fill="{_e(pal["canvasBg"])}"/>')
    else:
        parts.append(f'<rect width="{w}" height="{h}" fill="{_e(pal["canvasBg"])}"/>')
        parts.append(f'<ellipse cx="{int(w*0.5)}" cy="{int(h*0.24)}" rx="{int(w*0.58)}" ry="{int(h*0.42)}" fill="{_e(alt_bg)}" fill-opacity="0.52"/>')

    pattern_start = len(parts)

    if background_enabled:
        if bg_data_uri:
            parts.append(f'<image href="{_e(bg_data_uri)}" x="0" y="0" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice"/>')
            if scrim_op > 0:
                scrim_col = "#090D16" if is_dark else "#FFFFFF"
                parts.append(f'<rect width="{w}" height="{h}" fill="{scrim_col}" fill-opacity="{scrim_op:.2f}"/>')
        elif pattern == "aurora-mesh":
            m = min(w, h)
            parts.append(_render_soft_radial_glow(w * 0.18, h * 0.14, m * 0.55, pal["accent"], 0.34))
            parts.append(_render_soft_radial_glow(w * 0.86, h * 0.84, m * 0.58, pal["secondary"], 0.30))
            parts.append(f'<circle cx="{int(w*0.88)}" cy="{int(h*0.16)}" r="{int(m*0.26)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="1.5"/>')
        elif pattern == "warm-gradient-wash":
            parts.append(_render_soft_radial_glow(w * 0.82, h * 0.12, min(w, h) * 0.60, pal["accent"], 0.25))
            parts.append(f'<path d="M0 {int(h*0.72)} Q{int(w*0.48)} {int(h*0.62)} {w} {int(h*0.78)} L{w} {h} L0 {h} Z" fill="{_e(alt_bg)}" fill-opacity="0.45"/>')
        elif pattern == "bauhaus-blocks":
            m = min(w, h)
            parts.append(f'<circle cx="{w}" cy="0" r="{int(m*0.24)}" fill="{_e(pal["accent"])}" fill-opacity="0.16"/>')
            parts.append(f'<path d="M0 {int(h*0.74)} A{int(m*0.22)} {int(m*0.22)} 0 0 1 {int(m*0.22)} {h} L0 {h} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.18"/>')
            parts.append(f'<rect x="0" y="0" width="{int(w*0.035)}" height="{int(h*0.22)}" fill="{_e(pal["accent"])}" fill-opacity="0.72"/>')
            parts.append(f'<circle cx="{int(w*0.08)}" cy="{int(h*0.88)}" r="{int(m*0.035)}" fill="{_e(pal.get("gold", pal["accent"]))}" fill-opacity="0.48"/>')
        elif pattern == "topographic":
            rb = min(w, h)
            for idx, m in enumerate((0.18, 0.28, 0.38, 0.48)):
                sc = pal["accent"] if idx % 2 == 0 else pal["secondary"]
                parts.append(f'<circle cx="{int(w*0.92)}" cy="{int(h*0.1)}" r="{int(rb*m)}" fill="none" stroke="{_e(sc)}" stroke-opacity="0.14" stroke-width="1.6"/>')
                parts.append(f'<circle cx="{int(w*0.08)}" cy="{int(h*0.88)}" r="{int(rb*m*0.82)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.11" stroke-width="1.4"/>')
        elif pattern == "cyber-grid":
            step = max(44, int(min(w, h) / 15))
            gl = [f'<line x1="{gx}" y1="0" x2="{gx}" y2="{h}"/>' for gx in range(0, w, step)]
            gl.extend(f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(0, h, step))
            parts.append(f'<g stroke="{_e(pal["secondary"])}" stroke-opacity="0.12" stroke-width="1">{"".join(gl)}</g>')
            parts.append(_render_soft_radial_glow(w * 0.15, h * 0.15, min(w, h) * 0.55, pal["accent"], 0.28))
        elif pattern == "editorial-frame":
            m = int(min(w, h) * 0.022)
            parts.append(f'<rect x="{m}" y="{m}" width="{w - 2*m}" height="{h - 2*m}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.28" stroke-width="2"/>')
            parts.append(f'<rect x="{m + 8}" y="{m + 8}" width="{w - 2*(m + 8)}" height="{h - 2*(m + 8)}" fill="none" stroke="{_e(pal.get("gold", pal["hairline"]))}" stroke-opacity="0.32" stroke-width="1"/>')
        elif pattern == "halftone-wave":
            cols, rows = 12, 5
            dx, dy = w / (cols + 1), (h * 0.22) / rows
            dots = []
            for r in range(rows):
                for c in range(cols):
                    rad = max(1.2, (5.2 - r * 0.85) * (min(w, h) / 1080.0))
                    dots.append(f'<circle cx="{(c + 1)*dx:.1f}" cy="{24 + r*dy:.1f}" r="{rad:.1f}"/>')
            parts.append(f'<g fill="{_e(pal["accent"])}" fill-opacity="0.13">{"".join(dots)}</g>')
        elif pattern == "iso-diamonds":
            step = max(80, int(min(w, h) / 9))
            dl = []
            for x in range(-h, w + h, step):
                dl.append(f'<line x1="{x}" y1="0" x2="{x + h}" y2="{h}"/>')
                dl.append(f'<line x1="{x}" y1="{h}" x2="{x + h}" y2="0"/>')
            parts.append(f'<g stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.09" stroke-width="1">{"".join(dl)}</g>')
        elif pattern == "radial-swoosh":
            parts.append(f'<path d="M0 0 L{int(w*0.42)} 0 C{int(w*0.30)} {int(h*0.07)} {int(w*0.18)} {int(h*0.11)} 0 {int(h*0.15)} Z" fill="{_e(pal["accent"])}" fill-opacity="0.13"/>')
            parts.append(f'<path d="M0 {int(h*0.08)} C{int(w*0.16)} {int(h*0.05)} {int(w*0.28)} {int(h*0.03)} {int(w*0.38)} 0 L{int(w*0.46)} 0 C{int(w*0.33)} {int(h*0.08)} {int(w*0.18)} {int(h*0.13)} 0 {int(h*0.18)} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.11"/>')
        elif pattern == "blueprint-grid":
            step = max(36, int(min(w, h) / 18))
            gl = [f'<line x1="{gx}" y1="0" x2="{gx}" y2="{h}"/>' for gx in range(0, w, step)]
            gl.extend(f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(0, h, step))
            parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.12" stroke-width="1">{"".join(gl)}</g>')
        elif pattern == "orb-glow":
            parts.append(f'<circle cx="{int(w*0.86)}" cy="{int(h*0.14)}" r="{int(min(w,h)*0.28)}" fill="{_e(pal["accent"])}" fill-opacity="0.15"/>')
            parts.append(f'<circle cx="{int(w*0.12)}" cy="{int(h*0.84)}" r="{int(min(w,h)*0.24)}" fill="{_e(pal["secondary"])}" fill-opacity="0.12"/>')
        elif pattern == "swiss-dots":
            step = max(38, int(min(w, h) / 18))
            dots = [f'<circle cx="{gx}" cy="{gy}" r="1.8"/>' for gx in range(step, w, step) for gy in range(step, h, step)]
            parts.append(f'<g fill="{_e(pal["ink"])}" fill-opacity="0.11">{"".join(dots)}</g>')
        elif pattern == "soft-arcs":
            parts.append(f'<circle cx="{w}" cy="0" r="{int(min(w,h)*0.45)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.16" stroke-width="2.5"/>')
            parts.append(f'<circle cx="0" cy="{h}" r="{int(min(w,h)*0.38)}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.14" stroke-width="2.5"/>')
        elif pattern == "masthead-lines":
            parts.append(f'<rect x="0" y="0" width="{w}" height="10" fill="{_e(pal["accent"])}"/>')
        elif pattern == "diagonal-mesh":
            parts.append(f'<polygon points="0,0 {int(w*0.5)},0 0,{int(h*0.35)}" fill="{_e(pal["accent"])}" fill-opacity="0.12"/>')
            parts.append(f'<polygon points="{w},{h} {int(w*0.55)},{h} {w},{int(h*0.65)}" fill="{_e(pal["secondary"])}" fill-opacity="0.12"/>')
        elif pattern == "split-duotone":
            bh = int(h * 0.27)
            parts.append(f'<rect x="0" y="0" width="{w}" height="{bh}" fill="{_e(pal["accent"])}" fill-opacity="0.14"/>')
            parts.append(f'<rect x="0" y="{bh}" width="{w}" height="4" fill="{_e(pal["accent"])}" fill-opacity="0.75"/>')
            parts.append(f'<rect x="0" y="{int(h*0.82)}" width="{int(w*0.35)}" height="{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.12"/>')
        elif pattern == "notebook-grid":
            step = max(32, int(min(w, h) / 22))
            lines = [f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(step, h, step)]
            parts.append(f'<g stroke="{_e(pal["surfaceBorder"])}" stroke-opacity="0.45" stroke-width="1">{"".join(lines)}</g>')
            mx = max(24, int(w * 0.03))
            parts.append(f'<line x1="{mx}" y1="0" x2="{mx}" y2="{h}" stroke="{_e(pal["accent"])}" stroke-opacity="0.42" stroke-width="2"/>')
            for f in (0.2, 0.5, 0.8):
                parts.append(f'<circle cx="{int(mx*0.48)}" cy="{int(h*f)}" r="{max(4.5, int(min(w, h)*0.008))}" fill="{_e(pal["canvasBg"])}" stroke="{_e(pal["hairline"])}" stroke-width="1.4"/>')
        elif pattern == "retro-sunburst":
            m = min(w, h)
            sx, sy, sr = int(w * 0.82), int(h * 0.19), int(m * 0.19)
            parts.append(f'<circle cx="{sx}" cy="{sy}" r="{sr}" fill="{_e(pal["accent"])}" fill-opacity="0.22"/>')
            for idx, f in enumerate((0.25, 0.45, 0.65, 0.82)):
                yc = int(sy - sr + sr * 2 * f)
                parts.append(f'<rect x="{sx - sr - 4}" y="{yc}" width="{sr*2 + 8}" height="{max(3, idx*2 + 2)}" fill="{_e(pal["canvasBg"])}" fill-opacity="0.9"/>')
            parts.append(f'<path d="M0 {int(h*0.84)} Q{int(w*0.5)} {int(h*0.77)} {w} {int(h*0.86)} L{w} {h} L0 {h} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
        elif pattern == "memphis-play":
            m = min(w, h)
            parts.append(f'<circle cx="{int(w*0.9)}" cy="{int(h*0.12)}" r="{int(m*0.06)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="5"/>')
            parts.append(f'<polygon points="{int(w*0.06)},{int(h*0.16)} {int(w*0.13)},{int(h*0.13)} {int(w*0.1)},{int(h*0.21)}" fill="{_e(pal.get("gold", pal["accent"]))}" fill-opacity="0.45"/>')
            parts.append(f'<circle cx="{int(w*0.11)}" cy="{int(h*0.82)}" r="{int(m*0.045)}" fill="{_e(pal["secondary"])}" fill-opacity="0.24"/>')
            parts.append(f'<rect x="{int(w*0.84)}" y="{int(h*0.81)}" width="{int(m*0.08)}" height="{int(m*0.022)}" rx="8" fill="{_e(pal["accent"])}" fill-opacity="0.36" transform="rotate(-22 {int(w*0.88)} {int(h*0.82)})"/>')
            parts.append(f'<path d="M{int(w*0.72)} {int(h*0.07)} l16 14 l16 -14 l16 14 l16 -14" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.38" stroke-width="3.5" stroke-linecap="round"/>')
        elif pattern == "botanical-arches":
            m = min(w, h)
            parts.append(f'<path d="M0 0 C{int(w*0.26)} {int(h*0.04)} {int(w*0.34)} {int(h*0.16)} {int(w*0.12)} {int(h*0.28)} C{int(w*0.02)} {int(h*0.18)} 0 {int(h*0.1)} 0 0 Z" fill="{_e(pal["accent"])}" fill-opacity="0.16"/>')
            parts.append(f'<path d="M{w} {h} C{int(w*0.74)} {int(h*0.94)} {int(w*0.68)} {int(h*0.82)} {int(w*0.88)} {int(h*0.7)} C{int(w*0.97)} {int(h*0.8)} {w} {int(h*0.9)} {w} {h} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.16"/>')
            parts.append(f'<circle cx="{int(w*0.92)}" cy="{int(h*0.14)}" r="{int(m*0.14)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="1.6"/>')
        elif pattern == "newspaper-columns":
            parts.append(f'<rect x="0" y="0" width="{w}" height="8" fill="{_e(pal["ink"])}"/>')
            parts.append(f'<rect x="0" y="13" width="{w}" height="2" fill="{_e(pal["ink"])}" fill-opacity="0.5"/>')
            for f in (0.34, 0.66):
                parts.append(f'<line x1="{int(w*f)}" y1="24" x2="{int(w*f)}" y2="{h - 24}" stroke="{_e(pal["hairline"])}" stroke-opacity="0.32" stroke-width="1"/>')
        elif pattern == "terminal-scan":
            lines = [f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(8, h, 10)]
            parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.065" stroke-width="1">{"".join(lines)}</g>')
            m, t_len = int(min(w, h) * 0.025), int(min(w, h) * 0.035)
            parts.append(f'<path d="M{m} {m + t_len} L{m} {m} L{m + t_len} {m} M{w - m - t_len} {m} L{w - m} {m} L{w - m} {m + t_len} M{m} {h - m - t_len} L{m} {h - m} L{m + t_len} {h - m} M{w - m - t_len} {h - m} L{w - m} {h - m} L{w - m} {h - m - t_len}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="2"/>')
        elif pattern == "gradient-mesh-aura":
            m = min(w, h)
            parts.append(_render_soft_radial_glow(w * 0.14, h * 0.12, m * 0.62, pal["accent"], 0.42))
            parts.append(_render_soft_radial_glow(w * 0.88, h * 0.22, m * 0.52, pal["secondary"], 0.34))
            parts.append(_render_soft_radial_glow(w * 0.72, h * 0.88, m * 0.65, pal.get("gold", pal["accent"]), 0.30))
        elif pattern == "mosaic-checker":
            sz = max(18, int(min(w, h) / 36))
            tiles = []
            for i in range(math.ceil(w / sz)):
                if i % 2 == 0:
                    tiles.append(f'<rect x="{i*sz}" y="0" width="{sz}" height="{sz}" fill="{_e(pal["accent"])}" fill-opacity="0.22"/>')
                else:
                    tiles.append(f'<rect x="{i*sz}" y="{sz}" width="{sz}" height="{sz}" fill="{_e(pal["secondary"])}" fill-opacity="0.16"/>')
            parts.append("".join(tiles))
        elif pattern == "kinetic-stripe":
            parts.append(f'<polygon points="{int(w*0.68)},0 {int(w*0.8)},0 {int(w*0.52)},{h} {int(w*0.4)},{h}" fill="{_e(pal["accent"])}" fill-opacity="0.09"/>')
            parts.append(f'<polygon points="{int(w*0.84)},0 {int(w*0.91)},0 {int(w*0.63)},{h} {int(w*0.56)},{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.09"/>')
        elif pattern == "ticket-stub":
            m = int(min(w, h) * 0.025)
            parts.append(f'<rect x="{m}" y="{m}" width="{w - 2*m}" height="{h - 2*m}" rx="14" fill="none" stroke="{_e(pal["hairline"])}" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="8 6"/>')
        elif pattern == "zen-waves":
            m = min(w, h)
            for idx, f in enumerate((0.24, 0.34, 0.44)):
                sc = pal["accent"] if idx % 2 == 0 else pal["secondary"]
                parts.append(f'<circle cx="{int(w*0.86)}" cy="{int(h*0.9)}" r="{int(m*f)}" fill="none" stroke="{_e(sc)}" stroke-opacity="0.14" stroke-width="1.6"/>')
            parts.append(f'<circle cx="{int(w*0.14)}" cy="{int(h*0.12)}" r="{int(m*0.12)}" fill="{_e(pal["accent"])}" fill-opacity="0.10"/>')
        elif pattern == "architect-draft":
            step = max(40, int(min(w, h) / 16))
            lines = [f'<line x1="{gx}" y1="0" x2="{gx}" y2="{h}"/>' for gx in range(0, w, step)]
            lines.extend(f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(0, h, step))
            parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.08" stroke-width="1">{"".join(lines)}</g>')
            ticks = [f'<line x1="{tx}" y1="0" x2="{tx}" y2="{12 if tx % 70 == 0 else 6}"/>' for tx in range(20, w - 20, 14)]
            parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="1.2">{"".join(ticks)}</g>')
        elif pattern == "risograph-grain":
            m = min(w, h)
            parts.append(f'<rect x="{int(w*0.74)}" y="0" width="{int(w*0.26)}" height="{int(h*0.2)}" fill="{_e(pal["accent"])}" fill-opacity="0.16"/>')
            parts.append(f'<circle cx="{int(w*0.85)}" cy="{int(h*0.16)}" r="{int(m*0.1)}" fill="{_e(pal["secondary"])}" fill-opacity="0.18"/>')
            parts.append(f'<rect x="0" y="{int(h*0.78)}" width="{int(w*0.22)}" height="{int(h*0.22)}" fill="{_e(pal.get("gold", pal["accent"]))}" fill-opacity="0.18"/>')
        elif pattern == "comic-halftone":
            m = min(w, h)
            dots = []
            for r in range(6):
                for c in range(7):
                    rad = max(1.5, (6.5 - r * 0.8) * (m / 1080.0))
                    dots.append(f'<circle cx="{w - 28 - c*22}" cy="{24 + r*22}" r="{rad:.1f}"/>')
                    dots.append(f'<circle cx="{28 + c*22}" cy="{h - 24 - r*22}" r="{rad:.1f}"/>')
            parts.append(f'<g fill="{_e(pal["accent"])}" fill-opacity="0.24">{"".join(dots)}</g>')
            parts.append(f'<rect x="14" y="14" width="{w - 28}" height="{h - 28}" fill="none" stroke="{_e(pal["ink"])}" stroke-opacity="0.35" stroke-width="2.5"/>')
        elif pattern == "celestial-orbit":
            m = min(w, h)
            cx, cy = int(w * 0.5), int(h * 0.45)
            for idx, f in enumerate((0.36, 0.52)):
                parts.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{int(m*f)}" ry="{int(m*f*0.65)}" fill="none" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="{0.22 if idx==0 else 0.14}" stroke-width="1.4" transform="rotate(-18 {cx} {cy})"/>')
            for fx, fy in ((0.14, 0.14), (0.88, 0.18), (0.82, 0.84), (0.16, 0.82)):
                sx, sy = int(w * fx), int(h * fy)
                parts.append(f'<path d="M{sx} {sy - 9} L{sx + 2.5} {sy - 2.5} L{sx + 9} {sy} L{sx + 2.5} {sy + 2.5} L{sx} {sy + 9} L{sx - 2.5} {sy + 2.5} L{sx - 9} {sy} L{sx - 2.5} {sy - 2.5} Z" fill="{_e(pal.get("gold", pal["accent"]))}" fill-opacity="0.52"/>')
        elif pattern == "data-table":
            rows = 8
            top = int(h * 0.09)
            step = int((h * 0.8) / rows)
            rule_lines = [f'<line x1="{int(w*0.06)}" y1="{top + i*step}" x2="{int(w*0.94)}" y2="{top + i*step}"/>' for i in range(1, rows + 1)]
            parts.append(f'<g stroke="{_e(pal["surfaceBorder"])}" stroke-opacity="0.5" stroke-width="1">{"".join(rule_lines)}</g>')
            parts.append(f'<rect x="{int(w*0.06)}" y="{top}" width="{int(w*0.88)}" height="{max(3, int(4 * (min(w, h) / 1080)))}" fill="{_e(pal["accent"])}" fill-opacity="0.6"/>')
            for i in range(3):
                parts.append(f'<rect x="{int(w*(0.18 + i*0.22))}" y="{top + step*2}" width="{int(w*0.14)}" height="{int(step*0.5)}" fill="{_e(pal["accent"] if i == 1 else pal["secondary"])}" fill-opacity="0.14"/>')
        elif pattern == "quote-wall":
            m = min(w, h)
            parts.append(f'<text x="{int(w*0.05)}" y="{int(h*0.34)}" font-size="{int(m*0.34)}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.12">“</text>')
            parts.append(f'<text x="{int(w*0.84)}" y="{int(h*0.88)}" font-size="{int(m*0.22)}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["secondary"])}" fill-opacity="0.1" text-anchor="end">”</text>')
            parts.append(f'<line x1="{int(w*0.08)}" y1="{int(h*0.9)}" x2="{int(w*0.55)}" y2="{int(h*0.9)}" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.4" stroke-width="3"/>')
        elif pattern == "circuit-trace":
            m = min(w, h)
            traces = [
                f'M{int(w*0.08)} {int(h*0.2)} H{int(w*0.34)} V{int(h*0.42)} H{int(w*0.58)}',
                f'M{int(w*0.92)} {int(h*0.3)} H{int(w*0.7)} V{int(h*0.56)} H{int(w*0.46)}',
                f'M{int(w*0.12)} {int(h*0.78)} H{int(w*0.4)} V{int(h*0.62)} H{int(w*0.66)}',
            ]
            paths = "".join(f'<path d="{d}"/>' for d in traces)
            parts.append(f'<g fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.22" stroke-width="{max(1.5, 2.5 * (m / 1080)):.1f}">{paths}</g>')
            for fx, fy in ((0.34, 0.42), (0.7, 0.56), (0.4, 0.62), (0.58, 0.2), (0.46, 0.56)):
                parts.append(f'<circle cx="{int(w*fx)}" cy="{int(h*fy)}" r="{max(3, 5 * (m / 1080)):.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.55"/>')
        elif pattern == "stamp-seal":
            m = min(w, h)
            cx, cy, r = w * 0.82, h * 0.18, m * 0.13
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.3" stroke-width="{max(2, 3 * (m / 1080)):.1f}"/>')
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*0.72:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.2" stroke-width="1.5" stroke-dasharray="4 5"/>')
            ticks = []
            for i in range(24):
                a = (i / 24) * math.pi * 2
                ticks.append(f'<line x1="{cx + math.cos(a)*r*0.78:.1f}" y1="{cy + math.sin(a)*r*0.78:.1f}" x2="{cx + math.cos(a)*r*0.9:.1f}" y2="{cy + math.sin(a)*r*0.9:.1f}"/>')
            parts.append(f'<g stroke="{_e(pal["secondary"])}" stroke-opacity="0.35" stroke-width="1">{"".join(ticks)}</g>')
        elif pattern == "map-contour":
            m = min(w, h)
            for i in range(1, 6):
                parts.append(f'<line x1="{int(w*i/6)}" y1="0" x2="{int(w*i/6)}" y2="{h}" stroke="{_e(pal["secondary"])}" stroke-opacity="0.08" stroke-width="1"/>')
                parts.append(f'<line x1="0" y1="{int(h*i/6)}" x2="{w}" y2="{int(h*i/6)}" stroke="{_e(pal["secondary"])}" stroke-opacity="0.08" stroke-width="1"/>')
            parts.append(f'<ellipse cx="{int(w*0.3)}" cy="{int(h*0.4)}" rx="{int(m*0.2)}" ry="{int(m*0.12)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="1.5" transform="rotate(-20 {int(w*0.3)} {int(h*0.4)})"/>')
            parts.append(f'<ellipse cx="{int(w*0.74)}" cy="{int(h*0.72)}" rx="{int(m*0.16)}" ry="{int(m*0.09)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.14" stroke-width="1.5" transform="rotate(15 {int(w*0.74)} {int(h*0.72)})"/>')
            parts.append(f'<circle cx="{int(w*0.62)}" cy="{int(h*0.3)}" r="{max(4, int(m*0.012))}" fill="{_e(pal["accent"])}" fill-opacity="0.6"/>')
        elif pattern == "signal-bars":
            n = 16
            bw = w / n
            eq_heights = [0.08, 0.16, 0.1, 0.22, 0.14, 0.3, 0.18, 0.24, 0.12, 0.2, 0.28, 0.16, 0.1, 0.22, 0.13, 0.18]
            for i, f in enumerate(eq_heights):
                parts.append(f'<rect x="{int(i*bw + bw*0.2)}" y="{int(h - h*f)}" width="{int(bw*0.6)}" height="{int(h*f)}" fill="{_e(pal["accent"] if i % 3 == 0 else pal["secondary"])}" fill-opacity="0.1"/>')
            parts.append(f'<path d="M0 {int(h*0.3)} L{int(w*0.2)} {int(h*0.26)} L{int(w*0.4)} {int(h*0.32)} L{int(w*0.6)} {int(h*0.24)} L{int(w*0.8)} {int(h*0.3)} L{w} {int(h*0.22)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="2"/>')

    # Per-theme variation: same pattern composition renders at a different scale
    # and vertical offset for each theme, so no two themes look like recolors.
    if background_enabled and not bg_data_uri and pattern_start < len(parts):
        seed = int(tokens.get("pattern_seed") or 0)
        sx = 1 + (seed % 3) * 0.07
        sy = 1 + ((seed >> 3) % 3) * 0.05
        shift_y = (((seed >> 6) % 3) - 1) * h * 0.02
        cx, cy = w / 2, h / 2
        inner = "".join(parts[pattern_start:]) + _render_theme_accent(w, h, pal, seed)
        parts = parts[:pattern_start] + [
            f'<g transform="translate({cx:.1f} {cy:.1f}) scale({sx:.3f} {sy:.3f}) translate({-cx:.1f} {-cy + shift_y:.1f})">{inner}</g>'
        ]

    return "".join(parts)


def _render_chrome(
    *,
    w: int,
    h: int,
    tokens: Dict[str, Any],
    branding_enabled: bool,
    brand_handle: str,
    brand_name: str,
    brand_logo_uri: Optional[str],
    section_label: str,
    counter_text: str,
    footer_text: str,
    hide_top: bool = False,
) -> Tuple[str, float, float]:
    """Render optional header/footer chrome and return (svg_str, content_top_y, content_bottom_y)."""
    pal = tokens["palette"]
    s = min(w, h) / 1080.0
    pad_x = max(36.0, 54.0 * s)

    if not branding_enabled:
        return "", pad_x, h - pad_x

    parts: List[str] = []
    top_y = pad_x * 0.65
    cs = tokens.get("chrome_style") or "classic"
    is_dark = bool(tokens.get("is_dark", False))
    lbl_font = _font_family("label", tokens)

    if not hide_top:
        header_h = max(40.0, 46.0 * s)
        left_x = pad_x
        if brand_logo_uri:
            logo_sz = max(24.0, 30.0 * s)
            parts.append(f'<image href="{_e(brand_logo_uri)}" x="{left_x:.1f}" y="{top_y - 4:.1f}" width="{logo_sz:.1f}" height="{logo_sz:.1f}" preserveAspectRatio="xMidYMid meet"/>')
            left_x += logo_sz + 12.0 * s

        lbl = f"{section_label}  ·  {brand_handle or brand_name}".strip(" ·")
        if cs == "editorial-lens":
            clean_handle = (brand_handle or brand_name or "an.indian.lens").lstrip("@")
            icon_sz = max(22.0, 26.0 * s)
            iy_h = top_y + 2.0 * s
            ink_h = pal["inkStrong"]
            parts.append(f'<rect x="{left_x:.1f}" y="{iy_h:.1f}" width="{icon_sz:.1f}" height="{icon_sz:.1f}" rx="{icon_sz*0.28:.1f}" fill="none" stroke="{_e(ink_h)}" stroke-width="{max(1.8, 2.2*s):.1f}"/>')
            parts.append(f'<circle cx="{left_x + icon_sz/2:.1f}" cy="{iy_h + icon_sz/2:.1f}" r="{icon_sz*0.23:.1f}" fill="none" stroke="{_e(ink_h)}" stroke-width="{max(1.6, 2.0*s):.1f}"/>')
            parts.append(f'<circle cx="{left_x + icon_sz*0.76:.1f}" cy="{iy_h + icon_sz*0.24:.1f}" r="{max(1.4, 1.8*s):.1f}" fill="{_e(ink_h)}"/>')
            text_x = left_x + icon_sz + 10.0 * s
            h_fz = max(18.0, 23.0 * s)
            parts.append(f'<text x="{text_x:.1f}" y="{iy_h + icon_sz*0.76:.1f}" font-size="{h_fz:.1f}" font-weight="800" fill="{_e(ink_h)}" font-family="{lbl_font}">{_e(clean_handle)}</text>')
            lw = min(280.0 * s, icon_sz + 12.0 * s + len(clean_handle) * h_fz * 0.56)
            ul_y = iy_h + icon_sz + 9.0 * s
            parts.append(f'<rect x="{left_x:.1f}" y="{ul_y:.1f}" width="{lw*0.45:.1f}" height="{max(3.0, 3.8*s):.1f}" rx="2" fill="{_e(pal["accent"])}"/>')
            parts.append(f'<rect x="{left_x + lw*0.52:.1f}" y="{ul_y:.1f}" width="{lw*0.45:.1f}" height="{max(3.0, 3.8*s):.1f}" rx="2" fill="{_e(pal["secondary"])}"/>')
            if counter_text:
                cw = max(96.0 * s, len(counter_text) * 11.0 * s + 34.0 * s)
                ch = max(34.0, 40.0 * s)
                cx_p, cy_p = w - pad_x - cw, iy_h - 4.0 * s
                if not is_dark:
                    parts.append(f'<rect x="{cx_p:.1f}" y="{cy_p + 3*s:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="{ch/2:.1f}" fill="#0F172A" fill-opacity="0.05"/>')
                pill_bg = pal["surfaceBg"] if is_dark else "#FFFFFF"
                parts.append(f'<rect x="{cx_p:.1f}" y="{cy_p:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="{ch/2:.1f}" fill="{_e(pill_bg)}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.3"/>')
                parts.append(f'<text x="{cx_p + cw/2:.1f}" y="{cy_p + ch*0.53:.1f}" font-size="{max(15.0, 19*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.6" font-family="{lbl_font}">{_e(counter_text)}</text>')
            content_top = ul_y + max(24.0, 30.0 * s)
        elif cs == "pill-float":
            pw = min(w * 0.62, max(180 * s, len(lbl) * 11.5 * s + 34 * s))
            parts.append(f'<rect x="{left_x:.1f}" y="{top_y - 4*s:.1f}" width="{pw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.4"/>')
            parts.append(f'<text x="{left_x + 16*s:.1f}" y="{top_y + 17*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="0.9" font-family="{lbl_font}">{_e(lbl)}</text>')
            if counter_text:
                cw = max(76 * s, len(counter_text) * 12 * s + 24 * s)
                parts.append(f'<rect x="{w - pad_x - cw:.1f}" y="{top_y - 4*s:.1f}" width="{cw:.1f}" height="{32*s:.1f}" rx="16" fill="{_e(pal["accent"])}"/>')
                parts.append(f'<text x="{w - pad_x - cw/2:.1f}" y="{top_y + 17*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="800" fill="{_e(_contrast_text_on(pal["accent"]))}" text-anchor="middle" font-family="{lbl_font}">{_e(counter_text)}</text>')
            content_top = top_y + header_h + 8 * s
        elif cs == "brutalist-box":
            bx_w = min(w * 0.64, max(180 * s, len(lbl) * 11.5 * s + 26 * s))
            sc = pal["accent"] if is_dark else pal["inkStrong"]
            parts.append(f'<rect x="{left_x + 4*s:.1f}" y="{top_y - 2*s:.1f}" width="{bx_w:.1f}" height="{30*s:.1f}" rx="2" fill="{_e(sc)}"/>')
            parts.append(f'<rect x="{left_x:.1f}" y="{top_y - 6*s:.1f}" width="{bx_w:.1f}" height="{30*s:.1f}" rx="2" fill="{_e(pal["surfaceBg"])}" stroke="{_e(sc)}" stroke-width="2"/>')
            parts.append(f'<text x="{left_x + 12*s:.1f}" y="{top_y + 15*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" letter-spacing="0.8" font-family="{lbl_font}">{_e(lbl)}</text>')
            if counter_text:
                parts.append(f'<rect x="{w - pad_x - 88*s:.1f}" y="{top_y - 6*s:.1f}" width="{88*s:.1f}" height="{30*s:.1f}" rx="2" fill="{_e(pal["accent"])}" stroke="{_e(sc)}" stroke-width="2"/>')
                parts.append(f'<text x="{w - pad_x - 44*s:.1f}" y="{top_y + 15*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="900" fill="{_e(_contrast_text_on(pal["accent"]))}" text-anchor="middle" font-family="{lbl_font}">{_e(counter_text)}</text>')
            line_y = top_y + header_h - 4 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(sc)}" stroke-width="2.5"/>')
            content_top = line_y + max(18.0, 22.0 * s)
        elif cs == "terminal-hud":
            dr = max(4.0, 5.5 * s)
            for di, c in enumerate((pal["accent"], pal.get("gold") or pal["secondary"], pal["secondary"])):
                parts.append(f'<circle cx="{left_x + dr + di*dr*3:.1f}" cy="{top_y + 12*s:.1f}" r="{dr:.1f}" fill="{_e(c)}"/>')
            parts.append(f'<text x="{left_x + dr*10:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="700" fill="{_e(pal["accent"])}" font-family="{lbl_font}">// {_e(lbl)}</text>')
            if counter_text:
                parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" text-anchor="end" font-family="{lbl_font}">[{_e(counter_text)}]</text>')
            line_y = top_y + header_h - 6 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="6 4"/>')
            content_top = line_y + max(18.0, 22.0 * s)
        elif cs == "magazine-masthead":
            lt = top_y - 8 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{lt:.1f}" x2="{w - pad_x:.1f}" y2="{lt:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2.6"/>')
            parts.append(f'<text x="{left_x:.1f}" y="{top_y + 20*s:.1f}" font-size="{max(15, 20*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Georgia, \'Liberation Serif\', serif">{_e(lbl)}</text>')
            if counter_text:
                parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 20*s:.1f}" font-size="{max(15, 20*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" text-anchor="end" font-family="Georgia, \'Liberation Serif\', serif">No. {_e(counter_text)}</text>')
            line_y = top_y + header_h - 6 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["ink"])}" stroke-width="1.2"/>')
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y + 4:.1f}" x2="{w - pad_x:.1f}" y2="{line_y + 4:.1f}" stroke="{_e(pal.get("gold") or pal["hairline"])}" stroke-width="1"/>')
            content_top = line_y + max(20.0, 24.0 * s)
        elif cs == "ribbon-split":
            rw = min(w * 0.56, max(170 * s, len(section_label) * 12.5 * s + 34 * s))
            parts.append(f'<rect x="{left_x:.1f}" y="{top_y - 6*s:.1f}" width="{rw:.1f}" height="{32*s:.1f}" rx="6" fill="{_e(pal["accent"])}"/>')
            parts.append(f'<text x="{left_x + 14*s:.1f}" y="{top_y + 16*s:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="900" fill="{_e(_contrast_text_on(pal["accent"]))}" letter-spacing="1.2" font-family="{lbl_font}">{_e(section_label)}</text>')
            if brand_handle:
                parts.append(f'<text x="{left_x + rw + 14*s:.1f}" y="{top_y + 16*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" font-family="{lbl_font}">{_e(brand_handle)}</text>')
            if counter_text:
                parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 16*s:.1f}" font-size="{max(16, 22*s):.1f}" font-weight="900" fill="{_e(pal["ink"])}" text-anchor="end" font-family="{lbl_font}">{_e(counter_text)}</text>')
            line_y = top_y + header_h - 4 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
            content_top = line_y + max(18.0, 22.0 * s)
        elif cs == "minimal-clean":
            parts.append(f'<text x="{left_x:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.6" font-family="{lbl_font}">{_e(lbl)}</text>')
            if counter_text:
                parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="{lbl_font}">{_e(counter_text)}</text>')
            line_y = top_y + header_h - 10 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-opacity="0.55" stroke-width="1"/>')
            content_top = line_y + max(18.0, 22.0 * s)
        else:
            parts.append(f'<text x="{left_x:.1f}" y="{top_y + 20 * s:.1f}" font-size="{max(16, 22 * s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.1" font-family="{lbl_font}">{_e(lbl)}</text>')
            if counter_text:
                parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 20 * s:.1f}" font-size="{max(16, 22 * s):.1f}" font-weight="800" fill="{_e(pal["ink"])}" text-anchor="end" font-family="{lbl_font}">{_e(counter_text)}</text>')
            line_y = top_y + header_h - 6 * s
            parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
            content_top = line_y + max(18.0, 22.0 * s)
    else:
        content_top = pad_x * 0.9

    footer_h = max(50.0, 60.0 * s)
    footer_y = h - footer_h
    f_label = footer_text or brand_name or brand_handle

    if cs == "editorial-lens":
        fh = max(46.0, 54.0 * s)
        fy = h - fh
        tri_h = max(4.0, 5.5 * s)
        sw = w / 3.0
        mid_col = "#CBD5E1" if is_dark else "#ECE8E1"
        parts.append(f'<rect x="0" y="{fy - tri_h:.1f}" width="{sw + 1:.1f}" height="{tri_h:.1f}" fill="{_e(pal["accent"])}"/>')
        parts.append(f'<rect x="{sw:.1f}" y="{fy - tri_h:.1f}" width="{sw + 1:.1f}" height="{tri_h:.1f}" fill="{mid_col}"/>')
        parts.append(f'<rect x="{sw * 2:.1f}" y="{fy - tri_h:.1f}" width="{sw + 1:.1f}" height="{tri_h:.1f}" fill="{_e(pal["secondary"])}"/>')
        parts.append(f'<rect x="0" y="{fy:.1f}" width="{w}" height="{fh:.1f}" fill="{_e(pal["footerBg"])}"/>')
        parts.append(f'<text x="{w/2:.1f}" y="{fy + fh*0.54:.1f}" font-size="{max(15.0, 20*s):.1f}" font-weight="800" fill="{_e(pal["footerInk"])}" text-anchor="middle" dominant-baseline="middle" letter-spacing="2.4" font-family="{lbl_font}">{_e(f_label.upper())}</text>')
        return "".join(parts), content_top, fy - tri_h - max(22.0, 30.0 * s)

    if cs == "pill-float":
        cap_w = min(w - pad_x * 2, max(280 * s, len(f_label) * 12.5 * s + 56 * s))
        cap_h = max(38.0, 44.0 * s)
        cap_x, cap_y = (w - cap_w) / 2, h - cap_h - 12 * s
        parts.append(f'<rect x="{cap_x:.1f}" y="{cap_y:.1f}" width="{cap_w:.1f}" height="{cap_h:.1f}" rx="{cap_h/2:.1f}" fill="{_e(pal["footerBg"])}" stroke="{_e(pal["accent"])}" stroke-opacity="0.55" stroke-width="1.5"/>')
        parts.append(f'<text x="{w/2:.1f}" y="{cap_y + cap_h*0.64:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="800" fill="{_e(pal["footerInk"])}" text-anchor="middle" letter-spacing="1.6" font-family="{lbl_font}">{_e(f_label)}</text>')
        return "".join(parts), content_top, cap_y - max(14.0, 18.0 * s)

    if cs == "minimal-clean":
        bar_y = h - max(42.0, 48.0 * s)
        half_w = (w - 2 * pad_x) * 0.5
        parts.append(f'<line x1="{pad_x:.1f}" y1="{bar_y:.1f}" x2="{pad_x + half_w:.1f}" y2="{bar_y:.1f}" stroke="{_e(pal["accent"])}" stroke-width="2"/>')
        parts.append(f'<line x1="{pad_x + half_w:.1f}" y1="{bar_y:.1f}" x2="{w - pad_x:.1f}" y2="{bar_y:.1f}" stroke="{_e(pal["secondary"])}" stroke-width="2"/>')
        parts.append(f'<text x="{w/2:.1f}" y="{bar_y + 26*s:.1f}" font-size="{max(13, 17*s):.1f}" font-weight="800" fill="{_e(pal["ink"])}" fill-opacity="0.72" text-anchor="middle" letter-spacing="2.2" font-family="{lbl_font}">{_e(f_label)}</text>')
        return "".join(parts), content_top, bar_y - max(14.0, 18.0 * s)

    if cs == "brutalist-box":
        sc = pal["accent"] if is_dark else pal["inkStrong"]
        parts.append(f'<rect x="{pad_x:.1f}" y="{footer_y + 4*s:.1f}" width="{w - 2*pad_x:.1f}" height="{footer_h - 12*s:.1f}" rx="3" fill="{_e(pal["footerBg"])}" stroke="{_e(sc)}" stroke-width="2.5"/>')
        parts.append(f'<rect x="{pad_x:.1f}" y="{footer_y + 4*s:.1f}" width="{14*s:.1f}" height="{footer_h - 12*s:.1f}" fill="{_e(pal["accent"])}"/>')
        parts.append(f'<text x="{w/2:.1f}" y="{footer_y + footer_h*0.6:.1f}" font-size="{max(15, 20*s):.1f}" font-weight="900" fill="{_e(pal["footerInk"])}" text-anchor="middle" letter-spacing="1.8" font-family="{lbl_font}">{_e(f_label)}</text>')
        return "".join(parts), content_top, footer_y - max(16.0, 20.0 * s)

    if cs == "terminal-hud":
        parts.append(f'<rect x="0" y="{footer_y:.1f}" width="{w}" height="{footer_h:.1f}" fill="{_e(pal["footerBg"])}"/>')
        parts.append(f'<line x1="0" y1="{footer_y:.1f}" x2="{w}" y2="{footer_y:.1f}" stroke="{_e(pal["accent"])}" stroke-width="2"/>')
        parts.append(f'<text x="{pad_x:.1f}" y="{footer_y + footer_h*0.64:.1f}" font-size="{max(14, 18*s):.1f}" font-weight="700" fill="{_e(pal["footerInk"])}" letter-spacing="1.2" font-family="{lbl_font}">$ {_e(f_label)}</text>')
        parts.append(f'<text x="{w - pad_x:.1f}" y="{footer_y + footer_h*0.64:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["secondary"])}" text-anchor="end" font-family="{lbl_font}">READY</text>')
        return "".join(parts), content_top, footer_y - max(18.0, 22.0 * s)

    parts.append(f'<rect x="0" y="{footer_y:.1f}" width="{w}" height="{footer_h:.1f}" fill="{_e(pal["footerBg"])}"/>')
    parts.append(f'<rect x="0" y="{footer_y:.1f}" width="{w*0.5:.1f}" height="4" fill="{_e(pal["accent"])}"/>')
    parts.append(f'<rect x="{w*0.5:.1f}" y="{footer_y:.1f}" width="{w*0.5:.1f}" height="4" fill="{_e(pal["secondary"])}"/>')
    parts.append(f'<text x="{w / 2:.1f}" y="{footer_y + footer_h * 0.65:.1f}" font-size="{max(15, 20 * s):.1f}" font-weight="800" fill="{_e(pal["footerInk"])}" text-anchor="middle" letter-spacing="1.8" font-family="{lbl_font}">{_e(f_label)}</text>')

    return "".join(parts), content_top, footer_y - max(18.0, 22.0 * s)


def _motif_diagram(motif: str, x: float, y: float, mw: float, mh: float, pal: Dict[str, str]) -> str:
    """Crisp keyword-matched vector motif inside cover or infographic visual panel."""
    cx, cy = x + mw / 2, y + mh / 2
    if motif in ("flow", "split"):
        bw = min(mw * 0.27, 220.0)
        bh = min(mh * 0.56, 130.0)
        by = cy - bh / 2
        xs = [x + mw * 0.04, x + mw * 0.5 - bw / 2, x + mw * 0.96 - bw]
        labels = [("01", "SOURCE", pal["surfaceBg"], pal["ink"]), ("02", "ENGINE", pal["accent"], "#FFFFFF"), ("03", "OUTCOME", pal["surfaceBg"], pal["secondary"])]
        out = [
            f'<line x1="{xs[0] + bw:.1f}" y1="{cy:.1f}" x2="{xs[1]:.1f}" y2="{cy:.1f}" stroke="{_e(pal["accent"])}" stroke-width="3.5"/>',
            f'<line x1="{xs[1] + bw:.1f}" y1="{cy:.1f}" x2="{xs[2]:.1f}" y2="{cy:.1f}" stroke="{_e(pal["secondary"])}" stroke-width="3.5"/>',
        ]
        for (bx, (code, lbl, fill_c, txt_c)) in zip(xs, labels):
            out.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="16" fill="{_e(fill_c)}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
            out.append(f'<text x="{bx + bw/2:.1f}" y="{cy - 6:.1f}" font-size="16" font-weight="900" fill="{_e(txt_c)}" text-anchor="middle" font-family="Segoe UI, sans-serif">{code}</text>')
            out.append(f'<text x="{bx + bw/2:.1f}" y="{cy + 18:.1f}" font-size="15" font-weight="800" fill="{_e(txt_c)}" text-anchor="middle" font-family="Segoe UI, sans-serif">{lbl}</text>')
        return "".join(out)

    if motif in ("bars", "paradox"):
        vals = [0.32, 0.54, 0.76, 1.0] if motif == "bars" else [0.92, 0.18]
        out = []
        bar_w = min(68.0, (mw * 0.72) / max(1, len(vals) * 1.4))
        gap = (mw * 0.8 - len(vals) * bar_w) / max(1, len(vals) + 1)
        base_y = y + mh * 0.84
        max_h = mh * 0.66
        for i, v in enumerate(vals):
            bx = x + mw * 0.1 + gap * (i + 1) + i * bar_w
            bh = max_h * v
            col = pal["accent"] if i == len(vals) - 1 else (pal["secondary"] if i == 0 and motif == "paradox" else pal["ink"])
            out.append(f'<rect x="{bx:.1f}" y="{base_y - bh:.1f}" width="{bar_w:.1f}" height="{bh:.1f}" rx="8" fill="{_e(col)}"/>')
        out.append(f'<line x1="{x + mw*0.08:.1f}" y1="{base_y:.1f}" x2="{x + mw*0.92:.1f}" y2="{base_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="2"/>')
        return "".join(out)

    if motif == "donut":
        r = min(mw, mh) * 0.36
        circ = 2 * math.pi * r
        return (
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{r*0.38:.1f}"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{r*0.38:.1f}" stroke-dasharray="{circ*0.42:.1f} {circ:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{r*0.38:.1f}" stroke-dasharray="{circ*0.32:.1f} {circ:.1f}" stroke-dashoffset="-{circ*0.42:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>'
            f'<text x="{cx:.1f}" y="{cy + 7:.1f}" font-size="22" font-weight="900" fill="{_e(pal["ink"])}" text-anchor="middle" font-family="Segoe UI, sans-serif">100%</text>'
        )

    if motif in ("timeline", "before_after"):
        ly = cy
        x1, x2 = x + mw * 0.1, x + mw * 0.9
        pts = 4 if motif == "timeline" else 2
        out = [f'<line x1="{x1:.1f}" y1="{ly:.1f}" x2="{x2:.1f}" y2="{ly:.1f}" stroke="{_e(pal["accent"])}" stroke-width="4" stroke-dasharray="8 6"/>']
        for i in range(pts):
            px = x1 + (x2 - x1) * (i / max(1, pts - 1))
            col = pal["secondary"] if i == pts - 1 else pal["accent"]
            out.append(f'<circle cx="{px:.1f}" cy="{ly:.1f}" r="16" fill="{_e(col)}" stroke="{_e(pal["canvasBg"])}" stroke-width="4"/>')
        return "".join(out)

    if motif == "map":
        return (
            f'<polygon points="{cx-90},{cy-70} {cx+30},{cy-90} {cx+110},{cy-20} {cx+70},{cy+60} {cx-10},{cy+95} {cx-85},{cy+35}" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="3"/>'
            f'<line x1="{cx-50}" y1="{cy-45}" x2="{cx+55}" y2="{cy+15}" stroke="{_e(pal["secondary"])}" stroke-width="4"/>'
            f'<circle cx="{cx-50}" cy="{cy-45}" r="9" fill="{_e(pal["accent"])}"/>'
            f'<circle cx="{cx+55}" cy="{cy+15}" r="9" fill="{_e(pal["secondary"])}"/>'
        )

    # Default badge / grid motif
    r = min(mw, mh) * 0.36
    return (
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="3"/>'
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*0.62:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.14"/>'
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r*0.24:.1f}" fill="{_e(pal["secondary"])}"/>'
    )


