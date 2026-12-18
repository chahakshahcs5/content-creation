"""Self-contained SVG renderer for PPT slides (10-20), infographics, and covers across any aspect ratio."""

from __future__ import annotations

import html
import math
import re
import textwrap
from typing import Any, Dict, List, Optional, Sequence, Tuple

from .aspect import AspectSpec
from .cover_art import (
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
    rings = (1.0, 0.89, 0.78, 0.67, 0.56, 0.45, 0.34, 0.24, 0.14)
    step_op = peak_opacity / len(rings)
    return "".join(
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{max_r * f:.1f}" fill="{_e(col_hex)}" fill-opacity="{step_op:.3f}"/>'
        for f in rings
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
    max_chars = max(12, int(text_w / (font_size * 0.54)))
    lines = _wrap(text, max_chars, max_lines=max_lines)
    clipped = len(lines) >= max_lines and lines[-1].endswith("…")
    if len(lines) > 3 or clipped:
        font_size = max(min_size, base_size * 0.82)
        max_chars = max(14, int(text_w / (font_size * 0.54)))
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
    else:
        parts.append(f'<rect width="{w}" height="{h}" fill="{_e(pal["canvasBg"])}"/>')
        parts.append(f'<ellipse cx="{int(w*0.5)}" cy="{int(h*0.24)}" rx="{int(w*0.58)}" ry="{int(h*0.42)}" fill="{_e(alt_bg)}" fill-opacity="0.52"/>')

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
    if not hide_top:
        header_h = max(40.0, 46.0 * s)
        left_x = pad_x
        if brand_logo_uri:
            logo_sz = max(24.0, 30.0 * s)
            parts.append(f'<image href="{_e(brand_logo_uri)}" x="{left_x:.1f}" y="{top_y - 4:.1f}" width="{logo_sz:.1f}" height="{logo_sz:.1f}" preserveAspectRatio="xMidYMid meet"/>')
            left_x += logo_sz + 12.0 * s

        lbl = f"{section_label}  ·  {brand_handle or brand_name}".strip(" ·")
        parts.append(f'<text x="{left_x:.1f}" y="{top_y + 20 * s:.1f}" font-size="{max(16, 22 * s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(lbl)}</text>')
        if counter_text:
            parts.append(f'<text x="{w - pad_x:.1f}" y="{top_y + 20 * s:.1f}" font-size="{max(16, 22 * s):.1f}" font-weight="800" fill="{_e(pal["ink"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(counter_text)}</text>')
        line_y = top_y + header_h - 6 * s
        parts.append(f'<line x1="{pad_x:.1f}" y1="{line_y:.1f}" x2="{w - pad_x:.1f}" y2="{line_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        content_top = line_y + max(18.0, 22.0 * s)
    else:
        content_top = pad_x * 0.9

    # Watermark-safe footer centered cleanly away from bottom-right corner
    footer_h = max(50.0, 60.0 * s)
    footer_y = h - footer_h
    parts.append(f'<rect x="0" y="{footer_y:.1f}" width="{w}" height="{footer_h:.1f}" fill="{_e(pal["footerBg"])}"/>')
    parts.append(f'<rect x="0" y="{footer_y:.1f}" width="{w*0.5:.1f}" height="4" fill="{_e(pal["accent"])}"/>')
    parts.append(f'<rect x="{w*0.5:.1f}" y="{footer_y:.1f}" width="{w*0.5:.1f}" height="4" fill="{_e(pal["secondary"])}"/>')
    f_label = footer_text or brand_name or brand_handle
    parts.append(f'<text x="{w / 2:.1f}" y="{footer_y + footer_h * 0.65:.1f}" font-size="{max(15, 20 * s):.1f}" font-weight="800" fill="{_e(pal["footerInk"])}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(f_label)}</text>')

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


def render_cover_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    cover_style: str = "hero",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
    custom_cover_uri: Optional[str] = None,
    custom_cover_overlay: bool = True,
    slide_num: int = 1,
    total_slides: int = 10,
) -> str:
    """Render dynamic or custom cover SVG adapted to any aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)
    slug = payload.get("keywordSlug", "explainer")
    vibe = get_keyword_vibe(slug)
    comp = vibe.get("composition", "hero-editorial")
    badge_tag = get_keyword_edition_badge(slug, cover_style)
    title_font_attr = 'font-family="Georgia, \'Times New Roman\', serif"' if vibe["serifTitle"] else ""

    if custom_cover_uri and not custom_cover_overlay:
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<image href="{_e(custom_cover_uri)}" x="0" y="0" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice"/>'
            f'</svg>'
        )

    bg_uri_effective = custom_cover_uri or bg_data_uri
    decor = "" if custom_cover_uri else render_cover_decor(slug, w, h, pal, s)
    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_uri_effective, background_enabled=background_enabled or bool(custom_cover_uri), scrim_override=0.42 if custom_cover_uri else None) + decor
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"01 / {total_slides:02d}" if total_slides > 1 else "",
        footer_text=payload["meta"]["footerText"], hide_top=True,
    )

    cov = payload.get("cover") or {
        "kicker": payload["keywordName"].upper(),
        "title": payload["topic"],
        "subtitle": "",
        "metrics": [],
    }
    usable_w = w - 2 * pad_x
    is_land = aspect.orientation == "landscape"
    is_centered = comp == "centered-serif" and not is_land
    is_track = comp == "kinetic-track"
    is_clash = comp == "color-clash"

    body_parts: List[str] = []

    if branding_enabled:
        lx = pad_x
        if brand_logo_uri:
            lsz = max(22.0, 28.0 * s)
            body_parts.append(f'<image href="{_e(brand_logo_uri)}" x="{lx:.1f}" y="{top_y - 4*s:.1f}" width="{lsz:.1f}" height="{lsz:.1f}" preserveAspectRatio="xMidYMid meet"/>')
            lx += lsz + 10 * s
        body_parts.append(f'<text x="{lx:.1f}" y="{top_y + 18*s:.1f}" font-size="{max(16, 20*s):.1f}" font-weight="800" fill="{_e(pal["ink"])}" fill-opacity="0.86" font-family="Segoe UI, sans-serif">{_e(brand_handle or brand_name)}</text>')
        pill_w = min(310.0 * s, max(156.0 * s, len(badge_tag) * 11.4 * s + 34.0 * s))
        body_parts.append(f'<rect x="{w - pad_x - pill_w:.1f}" y="{top_y - 4*s:.1f}" width="{pill_w:.1f}" height="{28*s:.1f}" rx="{5 if is_centered else 14}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.85" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.2"/>')
        body_parts.append(f'<text x="{w - pad_x - pill_w/2:.1f}" y="{top_y + 15*s:.1f}" font-size="{max(12, 14.5*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')

    content_start_y = top_y + (54.0 * s if branding_enabled else 22.0 * s)
    avail_h = max(240.0, bot_y - content_start_y - 14.0 * s)
    kicker_text = str(cov.get("kicker") or payload["keywordName"]).strip()
    title_text = str(cov.get("title") or payload["topic"]).strip()
    sub_text = str(cov.get("subtitle") or "").strip()
    sub_size = max(18.0, (23.0 if is_land else 26.0) * s)

    if cover_style == "split":
        base_stop = pal["secondary"] if is_clash else pal["accent"]
        alt_base = pal["accent"] if is_clash else pal["secondary"]
        end_stop = _mix_hex(base_stop, alt_base, 0.28)
        on_slab_ink = _contrast_text_on(base_stop)
        if _contrast_text_on(end_stop) != on_slab_ink:
            end_stop = _mix_hex(base_stop, "#090D16" if on_slab_ink == "#FFFFFF" else "#FFFFFF", 0.18)
        g_id = f'covclip_{_short_svg_id(f"{base_stop}:{end_stop}:{w}x{h}")}'
        use_custom_split_ink = bool(tokens.get("has_ink_override")) and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(base_stop)) >= 42.0
        split_title_ink = pal["inkStrong"] if use_custom_split_ink else on_slab_ink
        split_sub_ink = _mix_hex(pal["inkStrong"], base_stop, 0.14) if use_custom_split_ink else on_slab_ink
        slab_pill_bg = "rgba(255,255,255,0.18)" if on_slab_ink == "#FFFFFF" else "rgba(15,23,42,0.12)"
        slab_pill_border = "rgba(255,255,255,0.42)" if on_slab_ink == "#FFFFFF" else "rgba(15,23,42,0.28)"

        if is_land:
            slab_w = usable_w * 0.56
            slab_h = avail_h - 8 * s
            right_x = pad_x + slab_w + 26 * s
            right_w = usable_w - slab_w - 26 * s
            body_parts.append(_render_linear_band_rect(pad_x, content_start_y, slab_w, slab_h, 26, base_stop, end_stop, g_id))
            body_parts.append(f'<circle cx="{pad_x + slab_w - 44*s:.1f}" cy="{content_start_y + 56*s:.1f}" r="{76*s:.1f}" fill="{_e(on_slab_ink)}" fill-opacity="0.06"/>')
            in_pad = 38 * s
            text_w = slab_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 58 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 20 * s, zone_h=slab_h - 40 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": split_title_ink, "pillBg": slab_pill_bg, "pillBorder": slab_pill_border, "title": split_title_ink, "sub": split_sub_ink, "rule": split_title_ink},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 18 * s, w=right_w, h=slab_h - 80 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<line x1="{right_x:.1f}" y1="{content_start_y + slab_h - 50*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + slab_h - 50*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
            body_parts.append(f'<text x="{right_x:.1f}" y="{content_start_y + slab_h - 20*s:.1f}" font-size="{max(14, 17*s):.1f}" font-weight="800" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} DECK</text>')
        else:
            slab_h = avail_h * 0.68
            in_pad = 40 * s
            text_w = usable_w - 2 * in_pad
            body_parts.append(_render_linear_band_rect(pad_x, content_start_y, usable_w, slab_h, 28, base_stop, end_stop, g_id))
            body_parts.append(f'<circle cx="{pad_x + usable_w - 54*s:.1f}" cy="{content_start_y + 64*s:.1f}" r="{88*s:.1f}" fill="{_e(on_slab_ink)}" fill-opacity="0.06"/>')
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 64 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 24 * s, zone_h=slab_h - 48 * s,
                v_bias=0.48, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": split_title_ink, "pillBg": slab_pill_bg, "pillBorder": slab_pill_border, "title": split_title_ink, "sub": split_sub_ink, "rule": split_title_ink},
            ))
            below_y = content_start_y + slab_h + 18 * s
            below_h = max(80.0 * s, bot_y - below_y - 8.0 * s)
            below_mid = below_y + below_h * 0.48
            body_parts.append(f'<text x="{pad_x:.1f}" y="{below_mid - 8*s:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{below_mid + 22*s:.1f}" font-size="{max(18, 24*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} Presentation</text>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=w - pad_x - usable_w * 0.34, y=below_y + 4 * s, w=usable_w * 0.34, h=below_h - 8 * s, pal=pal, s=s, opacity=0.94
            ))
    elif cover_style == "spotlight":
        card_h = avail_h - 10 * s
        in_pad = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{card_h:.1f}" rx="26" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
        body_parts.append(f'<rect x="{pad_x + 14*s:.1f}" y="{content_start_y + 14*s:.1f}" width="{usable_w - 28*s:.1f}" height="{card_h - 28*s:.1f}" rx="18" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')
        bar_x = pad_x + (usable_w - 78 * s) / 2 if (is_centered and not is_land) else (pad_x + in_pad)
        body_parts.append(f'<rect x="{bar_x:.1f}" y="{content_start_y + 28*s:.1f}" width="{78*s:.1f}" height="{6*s:.1f}" rx="3" fill="{_e(pal["accent"])}"/>')
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + in_pad + 20 * s
            right_w = usable_w - text_w - in_pad * 2 - 20 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 46 * s, zone_h=card_h - 96 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 44 * s, w=right_w, h=card_h - 88 * s, pal=pal, s=s, opacity=0.94
            ))
        else:
            text_w = usable_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 62 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 46 * s, zone_h=card_h * 0.52,
                v_bias=0.44, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["canvasBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal.get("gold", pal["accent"])},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=pad_x + in_pad, y=content_start_y + card_h * 0.57, w=text_w, h=card_h * 0.30, pal=pal, s=s, opacity=0.85
            ))
            bot_meta_y = content_start_y + card_h - 36 * s
            body_parts.append(f'<line x1="{pad_x + in_pad:.1f}" y1="{bot_meta_y - 26*s:.1f}" x2="{w - pad_x - in_pad:.1f}" y2="{bot_meta_y - 26*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{pad_x + in_pad:.1f}" y="{bot_meta_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x - in_pad:.1f}" y="{bot_meta_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])}</text>')
    elif cover_style == "masthead":
        bar_col = pal["secondary"] if is_clash else pal["accent"]
        on_bar_ink = _contrast_text_on(bar_col)
        bar_h = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{bar_h:.1f}" rx="8" fill="{_e(bar_col)}"/>')
        body_parts.append(f'<text x="{pad_x + 18*s:.1f}" y="{content_start_y + bar_h*0.66:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="900" fill="{_e(on_bar_ink)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} EDITION</text>')
        body_parts.append(f'<text x="{w - pad_x - 18*s:.1f}" y="{content_start_y + bar_h*0.66:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(on_bar_ink)}" fill-opacity="0.9" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["meta"]["issueCode"])}</text>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y + bar_h + 8*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + bar_h + 8*s:.1f}" stroke="{_e(pal["inkStrong"])}" stroke-width="2.2"/>')
        body_parts.append(f'<line x1="{pad_x:.1f}" y1="{content_start_y + bar_h + 14*s:.1f}" x2="{w - pad_x:.1f}" y2="{content_start_y + bar_h + 14*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')

        body_top = content_start_y + bar_h + 26 * s
        body_h = max(180 * s, bot_y - body_top - 16 * s)
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + 28 * s
            right_w = usable_w - text_w - 28 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=body_top, zone_h=body_h - 12 * s,
                v_bias=0.44, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(f'<rect x="{right_x:.1f}" y="{body_top:.1f}" width="{right_w:.1f}" height="{body_h - 18*s:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
            body_parts.append(f'<rect x="{right_x:.1f}" y="{body_top:.1f}" width="{right_w:.1f}" height="{8*s:.1f}" rx="4" fill="{_e(pal["secondary"])}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="masthead", x=right_x + 16 * s, y=body_top + 22 * s, w=right_w - 32 * s, h=body_h - 54 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            text_w = usable_w * 0.96
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 62 * s, 38 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=body_top, zone_h=body_h * 0.48,
                v_bias=0.36, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            plate_y = body_top + body_h * 0.51
            plate_h = body_h * 0.39
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{plate_y:.1f}" width="{usable_w:.1f}" height="{plate_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.8"/>')
            body_parts.append(f'<rect x="{pad_x:.1f}" y="{plate_y:.1f}" width="{10*s:.1f}" height="{plate_h:.1f}" rx="5" fill="{_e(bar_col)}"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="masthead", x=pad_x + 26 * s, y=plate_y + 14 * s, w=usable_w - 44 * s, h=plate_h - 28 * s, pal=pal, s=s, opacity=0.96
            ))
            sig_y = bot_y - 14 * s
            body_parts.append(f'<line x1="{pad_x:.1f}" y1="{sig_y - 24*s:.1f}" x2="{w - pad_x:.1f}" y2="{sig_y - 24*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 15*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 15*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
    elif cover_style == "monograph":
        is_dark_theme = tokens.get("is_dark", False)
        slab_bg = _mix_hex(pal["accent"], "#090D16", 0.56) if is_dark_theme else _mix_hex(pal["inkStrong"], pal["accent"], 0.24)
        on_mono = _contrast_text_on(slab_bg)
        use_custom_mono_ink = bool(tokens.get("has_ink_override")) and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(slab_bg)) >= 42.0
        mono_text_ink = pal["inkStrong"] if use_custom_mono_ink else on_mono
        mono_sub_ink = _mix_hex(pal["inkStrong"], slab_bg, 0.14) if use_custom_mono_ink else _mix_hex(on_mono, slab_bg, 0.16)

        def _bump(col: str) -> str:
            if on_mono == "#FFFFFF":
                return _mix_hex(col, "#FFFFFF", 0.14 if _contrast_text_on(col) == "#0F172A" else 0.44)
            return _mix_hex(col, "#0F172A", 0.25)

        mono_gold = _bump(pal.get("gold", pal["accent"]))
        mono_pal = {
            **pal,
            "canvasBg": slab_bg,
            "canvasBgAlt": _mix_hex(slab_bg, on_mono, 0.08),
            "surfaceBg": _mix_hex(slab_bg, on_mono, 0.10),
            "surfaceBorder": _mix_hex(slab_bg, on_mono, 0.26),
            "ink": mono_text_ink,
            "inkStrong": mono_text_ink,
            "body": mono_sub_ink,
            "muted": _mix_hex(on_mono, slab_bg, 0.34),
            "accent": _bump(pal["accent"]),
            "secondary": _bump(pal["secondary"]),
            "gold": mono_gold,
            "hairline": _mix_hex(slab_bg, on_mono, 0.22),
        }
        card_h = avail_h - 8 * s
        in_pad = 42 * s
        body_parts.append(f'<rect x="{pad_x:.1f}" y="{content_start_y:.1f}" width="{usable_w:.1f}" height="{card_h:.1f}" rx="24" fill="{_e(slab_bg)}"/>')
        body_parts.append(f'<rect x="{pad_x + 16*s:.1f}" y="{content_start_y + 16*s:.1f}" width="{usable_w - 32*s:.1f}" height="{card_h - 32*s:.1f}" rx="16" fill="none" stroke="{_e(mono_gold)}" stroke-opacity="0.45" stroke-width="1.5"/>')
        pill_bg_m = _mix_hex(slab_bg, on_mono, 0.14)
        pill_bd_m = _mix_hex(slab_bg, on_mono, 0.34)
        if is_land:
            text_w = usable_w * 0.52
            right_x = pad_x + text_w + in_pad + 14 * s
            right_w = usable_w - text_w - in_pad * 2 - 14 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 56 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 26 * s, zone_h=card_h - 52 * s,
                v_bias=0.48, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": mono_text_ink, "pillBg": pill_bg_m, "pillBorder": pill_bd_m, "title": mono_text_ink, "sub": mono_pal["body"], "rule": mono_gold},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="monograph", x=right_x, y=content_start_y + 38 * s, w=right_w, h=card_h - 76 * s, pal=mono_pal, s=s, opacity=0.98
            ))
        else:
            text_w = usable_w - 2 * in_pad
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 60 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x + in_pad, width=text_w, zone_top=content_start_y + 34 * s, zone_h=card_h * 0.48,
                v_bias=0.40, align="middle", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=True, is_track=False, s=s,
                inks={"kicker": mono_gold, "pillBg": pill_bg_m, "pillBorder": pill_bd_m, "title": mono_text_ink, "sub": mono_pal["body"], "rule": mono_gold},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="monograph", x=pad_x + in_pad, y=content_start_y + card_h * 0.52, w=text_w, h=card_h * 0.34, pal=mono_pal, s=s, opacity=0.98
            ))
            foot_y = content_start_y + card_h - 34 * s
            body_parts.append(f'<text x="{w*0.5:.1f}" y="{foot_y:.1f}" font-size="{max(12, 15*s):.1f}" font-weight="800" fill="{_e(mono_gold)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())} MONOGRAPH · {_e(badge_tag)}</text>')
    elif cover_style == "blueprint":
        arm = 24 * s
        bx0, by0, bx1, by1 = pad_x, content_start_y, w - pad_x, bot_y - 10 * s
        bh_full = max(200 * s, by1 - by0)
        bk_attr = f'fill="none" stroke="{_e(pal["accent"])}" stroke-width="{3*s:.1f}" stroke-linecap="square"'
        body_parts.append(f'<polyline points="{bx0 + arm:.1f},{by0:.1f} {bx0:.1f},{by0:.1f} {bx0:.1f},{by0 + arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx1 - arm:.1f},{by0:.1f} {bx1:.1f},{by0:.1f} {bx1:.1f},{by0 + arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx0 + arm:.1f},{by1:.1f} {bx0:.1f},{by1:.1f} {bx0:.1f},{by1 - arm:.1f}" {bk_attr}/>')
        body_parts.append(f'<polyline points="{bx1 - arm:.1f},{by1:.1f} {bx1:.1f},{by1:.1f} {bx1:.1f},{by1 - arm:.1f}" {bk_attr}/>')

        spine_w = 44 * s
        spine_mid_x = bx0 + 20 * s
        spine_mid_y = by0 + bh_full * 0.5
        body_parts.append(f'<line x1="{bx0 + spine_w:.1f}" y1="{by0 + 14*s:.1f}" x2="{bx0 + spine_w:.1f}" y2="{by1 - 14*s:.1f}" stroke="{_e(pal["accent"])}" stroke-width="2.2"/>')
        body_parts.append(f'<text x="{spine_mid_x:.1f}" y="{spine_mid_y:.1f}" transform="rotate(-90 {spine_mid_x:.1f} {spine_mid_y:.1f})" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["muted"])}" text-anchor="middle" letter-spacing="2" font-family="Segoe UI, sans-serif">PLATE · {_e(payload["meta"]["issueCode"])} · {_e(badge_tag)}</text>')

        main_x = bx0 + spine_w + 24 * s
        main_w = max(180 * s, usable_w - spine_w - 36 * s)
        if is_land:
            text_w = main_w * 0.50
            plate_x = main_x + text_w + 24 * s
            plate_w = main_w - text_w - 24 * s
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 54 * s, 34 * s, 4)
            s_lines = _wrap(sub_text, max(18, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=text_w, zone_top=by0 + 16 * s, zone_h=bh_full - 32 * s,
                v_bias=0.46, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["secondary"]},
            ))
            body_parts.append(f'<rect x="{plate_x:.1f}" y="{by0 + 18*s:.1f}" width="{plate_w:.1f}" height="{bh_full - 36*s:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="1.8" stroke-dasharray="7 4"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="blueprint", x=plate_x + 14 * s, y=by0 + 30 * s, w=plate_w - 28 * s, h=bh_full - 86 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<text x="{plate_x + 18*s:.1f}" y="{by1 - 30*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(badge_tag)}</text>')
        else:
            t_lines, t_sz = _fit_cover_headline(title_text, main_w, 60 * s, 36 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(main_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=main_x, width=main_w, zone_top=by0 + 16 * s, zone_h=bh_full * 0.48,
                v_bias=0.42, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=False, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["secondary"]},
            ))
            spec_y = by0 + bh_full * 0.52
            spec_h = bh_full * 0.40
            body_parts.append(f'<rect x="{main_x:.1f}" y="{spec_y:.1f}" width="{main_w:.1f}" height="{spec_h:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="1.8" stroke-dasharray="8 5"/>')
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, variant="blueprint", x=main_x + 18 * s, y=spec_y + 14 * s, w=main_w - 36 * s, h=spec_h - 52 * s, pal=pal, s=s, opacity=0.96
            ))
            body_parts.append(f'<line x1="{main_x + 18*s:.1f}" y1="{spec_y + spec_h - 36*s:.1f}" x2="{main_x + main_w - 18*s:.1f}" y2="{spec_y + spec_h - 36*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{main_x + 18*s:.1f}" y="{spec_y + spec_h - 14*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">SPECIMEN · {_e(badge_tag)}</text>')
            body_parts.append(f'<text x="{main_x + main_w - 18*s:.1f}" y="{spec_y + spec_h - 14*s:.1f}" font-size="{max(12, 14*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"].upper())}</text>')
    else:
        if is_land:
            text_w = usable_w * 0.54
            right_x = pad_x + usable_w * 0.58
            right_w = usable_w * 0.42
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 60 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=pad_x, width=text_w, zone_top=content_start_y, zone_h=avail_h - 28 * s,
                v_bias=0.46, align="start", kicker_text=kicker_text, title_lines=t_lines, title_size=t_sz,
                title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=False, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal["accent"]},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=right_x, y=content_start_y + 12 * s, w=right_w, h=avail_h - 36 * s, pal=pal, s=s, opacity=0.96
            ))
        else:
            text_w = usable_w * (0.90 if is_centered else 0.92)
            block_x = pad_x + (usable_w - text_w) / 2
            t_lines, t_sz = _fit_cover_headline(title_text, text_w, 66 * s, 40 * s, 4)
            s_lines = _wrap(sub_text, max(20, int(text_w / (sub_size * 0.53))), max_lines=3)
            body_parts.append(_render_cover_typography_stack(
                x=block_x if is_centered else pad_x, width=text_w, zone_top=content_start_y + 8 * s, zone_h=avail_h * 0.52,
                v_bias=0.42, align="middle" if is_centered else "start", kicker_text=kicker_text,
                title_lines=t_lines, title_size=t_sz, title_font_attr=title_font_attr, sub_lines=s_lines, sub_size=sub_size,
                is_centered=is_centered, is_track=is_track, s=s,
                inks={"kicker": pal["accent"], "pillBg": pal["surfaceBg"], "pillBorder": pal["surfaceBorder"], "title": pal["inkStrong"], "sub": pal["body"], "rule": pal.get("gold", pal["accent"])},
            ))
            body_parts.append(render_cover_abstract_art(
                slug=slug, composition=comp, x=pad_x + usable_w * 0.06, y=content_start_y + avail_h * 0.56, w=usable_w * 0.88, h=avail_h * 0.34, pal=pal, s=s, opacity=0.92
            ))
            sig_y = bot_y - 18 * s
            body_parts.append(f'<line x1="{pad_x:.1f}" y1="{sig_y - 28*s:.1f}" x2="{w - pad_x:.1f}" y2="{sig_y - 28*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
            body_parts.append(f'<text x="{pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(13, 16*s):.1f}" font-weight="700" fill="{_e(pal["muted"])}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">{_e(payload["categoryName"].upper())}</text>')
            body_parts.append(f'<text x="{w - pad_x:.1f}" y="{sig_y:.1f}" font-size="{max(14, 17*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(payload["keywordName"])} Presentation</text>')

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(body_parts)}{chrome}'
        f'</svg>'
    )


def render_inner_slide_svg(
    *,
    slide: Dict[str, Any],
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int,
    total_slides: int,
    variant_key: str = "editorial-signature",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render an inner PPT slide cleanly across any variant and any aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"{slide_num:02d} / {total_slides:02d}",
        footer_text=payload["meta"]["footerText"], hide_top=False,
    )

    usable_w = w - 2 * pad_x
    cur_y = top_y + 10 * s
    parts: List[str] = []

    eyebrow = slide.get("eyebrow", payload["keywordName"].upper())
    parts.append(f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(eyebrow)}</text>')
    t_size = max(32.0, 48.0 * s)
    cur_y += t_size * 0.96 + 10 * s

    t_lines = _wrap(slide.get("title", ""), max(18, int(usable_w / (t_size * 0.56))), max_lines=2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_size * 1.12, t_size, pal["inkStrong"], weight=900))
    cur_y += max(0, len(t_lines) - 1) * t_size * 1.12 + 32 * s

    sub = slide.get("subtitle", "")
    if sub:
        sub_sz = max(19.0, 25.0 * s)
        s_lines = _wrap(sub, max(26, int(usable_w / (sub_sz * 0.50))), max_lines=2)
        parts.append(_tspans(s_lines, pad_x, cur_y, sub_sz * 1.32, sub_sz, pal["body"], weight=500))
        cur_y += max(1, len(s_lines)) * sub_sz * 1.32 + 12 * s

    rem_h = max(180.0, bot_y - cur_y)
    layout = slide.get("layout", "editorial_split")
    is_land = aspect.orientation == "landscape"

    if layout in ("bar_compare", "donut_share") and slide.get("bars"):
        bars = list(slide["bars"])[:6]
        row_h = rem_h / max(1, len(bars))
        for i, b in enumerate(bars):
            ry = cur_y + i * row_h + 6 * s
            parts.append(f'<text x="{pad_x:.1f}" y="{ry + 22*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" font-family="Segoe UI, sans-serif">{_e(b.get("label",""))}</text>')
            parts.append(f'<text x="{w - pad_x:.1f}" y="{ry + 22*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(b.get("display",""))}</text>')
            bar_y = ry + 36 * s
            bar_h = max(16.0, min(26.0, row_h * 0.28))
            pct = max(6, min(100, int(b.get("pct", 50))))
            parts.append(f'<rect x="{pad_x:.1f}" y="{bar_y:.1f}" width="{usable_w:.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="{_e(pal["surfaceBorder"])}"/>')
            fill_col = pal["accent"] if i % 2 == 0 else pal["secondary"]
            parts.append(f'<rect x="{pad_x:.1f}" y="{bar_y:.1f}" width="{usable_w * (pct / 100.0):.1f}" height="{bar_h:.1f}" rx="{bar_h/2:.1f}" fill="{_e(fill_col)}"/>')
    elif layout in ("comparison_table", "before_after", "myth_fact", "winners_losers") and (slide.get("leftColumn") or slide.get("rightColumn")):
        left = slide.get("leftColumn") or {"heading": "Before", "points": []}
        right = slide.get("rightColumn") or {"heading": "After", "points": []}
        gap = 20 * s
        if is_land or aspect.orientation == "square":
            cw = (usable_w - gap) / 2
            cols = [(pad_x, left, pal["accent"]), (pad_x + cw + gap, right, pal["secondary"])]
            for cx, col_data, badge_col in cols:
                parts.append(f'<rect x="{cx:.1f}" y="{cur_y:.1f}" width="{cw:.1f}" height="{rem_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
                parts.append(f'<rect x="{cx:.1f}" y="{cur_y:.1f}" width="{cw:.1f}" height="8" rx="4" fill="{_e(badge_col)}"/>')
                parts.append(f'<text x="{cx + 22*s:.1f}" y="{cur_y + 46*s:.1f}" font-size="{max(22, 28*s):.1f}" font-weight="900" fill="{_e(badge_col)}" font-family="Segoe UI, sans-serif">{_e(col_data.get("heading",""))}</text>')
                py = cur_y + 88 * s
                for pt in col_data.get("points", [])[:4]:
                    lines = _wrap(f"• {pt}", max(17, int((cw - 44 * s) / (23 * s * 0.52))), max_lines=2)
                    parts.append(_tspans(lines, cx + 22 * s, py, 29 * s, max(18, 24 * s), pal["body"], weight=600))
                    py += len(lines) * 30 * s + 16 * s
        else:
            ch = (rem_h - gap) / 2
            for idx, (col_data, badge_col) in enumerate([(left, pal["accent"]), (right, pal["secondary"])]):
                ry = cur_y + idx * (ch + gap)
                parts.append(f'<rect x="{pad_x:.1f}" y="{ry:.1f}" width="{usable_w:.1f}" height="{ch:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
                parts.append(f'<text x="{pad_x + 24*s:.1f}" y="{ry + 42*s:.1f}" font-size="{max(22, 28*s):.1f}" font-weight="900" fill="{_e(badge_col)}" font-family="Segoe UI, sans-serif">{_e(col_data.get("heading",""))}</text>')
                py = ry + 84 * s
                for pt in col_data.get("points", [])[:3]:
                    lines = _wrap(f"• {pt}", max(24, int((usable_w - 48 * s) / (23 * s * 0.52))), max_lines=2)
                    parts.append(_tspans(lines, pad_x + 24 * s, py, 29 * s, max(19, 24 * s), pal["body"], weight=600))
                    py += len(lines) * 30 * s + 16 * s
    elif layout == "hero_stat" and slide.get("heroValue"):
        box_h = rem_h * 0.44
        parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{usable_w:.1f}" height="{box_h:.1f}" rx="20" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
        parts.append(f'<text x="{w/2:.1f}" y="{cur_y + box_h*0.46:.1f}" font-size="{max(52, 86*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="middle" font-family="Segoe UI, sans-serif">{_e(slide["heroValue"])}</text>')
        hl = _wrap(slide.get("heroLabel", ""), 36, 2)
        parts.append(_tspans(hl, w / 2, cur_y + box_h * 0.72, 32 * s, max(20, 27 * s), pal["body"], weight=600, anchor="middle"))
        items = list(slide.get("items") or [])[:3]
        if items:
            iy = cur_y + box_h + 24 * s
            cw = usable_w / len(items)
            for idx, it in enumerate(items):
                ix = pad_x + idx * cw
                parts.append(f'<text x="{ix + 10*s:.1f}" y="{iy + 26*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(it.get("title",""))}</text>')
                blines = _wrap(it.get("body", ""), max(15, int((cw - 20 * s) / (22 * s * 0.54))), 3)
                parts.append(_tspans(blines, ix + 10 * s, iy + 62 * s, 28 * s, max(17, 22 * s), pal["body"], weight=500))
    else:
        # Clean numbered rows / grid adapting to variant_key & orientation
        items = list(slide.get("items") or [])[:4]
        if variant_key == "data-visual-grid" or (is_land and len(items) >= 2):
            cols = 2
            rows = max(1, math.ceil(len(items) / cols))
            gap = 18 * s
            cw = (usable_w - gap) / cols
            ch = (rem_h - gap * (rows - 1)) / rows
            for idx, it in enumerate(items):
                c_i = idx % cols
                r_i = idx // cols
                bx = pad_x + c_i * (cw + gap)
                by = cur_y + r_i * (ch + gap)
                parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
                parts.append(f'<text x="{bx + 20*s:.1f}" y="{by + 44*s:.1f}" font-size="{max(26, 38*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(it.get("code", f"0{idx+1}"))}</text>')
                parts.append(f'<text x="{bx + 20*s:.1f}" y="{by + 82*s:.1f}" font-size="{max(21, 27*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(it.get("title",""))}</text>')
                blines = _wrap(it.get("body", ""), max(15, int((cw - 40 * s) / (23 * s * 0.52))), 3)
                parts.append(_tspans(blines, bx + 20 * s, by + 116 * s, 29 * s, max(18, 24 * s), pal["body"], weight=500))
        else:
            row_h = rem_h / max(1, len(items))
            for idx, it in enumerate(items):
                ry = cur_y + idx * row_h
                if idx > 0:
                    parts.append(f'<line x1="{pad_x:.1f}" y1="{ry:.1f}" x2="{w - pad_x:.1f}" y2="{ry:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
                parts.append(f'<text x="{pad_x:.1f}" y="{ry + 48*s:.1f}" font-size="{max(28, 44*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(it.get("code", f"0{idx+1}"))}</text>')
                tx = pad_x + 80 * s
                parts.append(f'<text x="{tx:.1f}" y="{ry + 38*s:.1f}" font-size="{max(22, 29*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(it.get("title",""))}</text>')
                blines = _wrap(it.get("body", ""), max(22, int((usable_w - 88 * s) / (24 * s * 0.52))), 3)
                parts.append(_tspans(blines, tx, ry + 74 * s, 30 * s, max(19, 24 * s), pal["body"], weight=500))

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )


def render_closing_slide_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    slide_num: int,
    total_slides: int,
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render closing takeaway + sources slide."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(36.0, 54.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=payload["meta"]["modeLabel"], counter_text=f"{slide_num:02d} / {total_slides:02d}",
        footer_text=payload["meta"]["closingFooterText"], hide_top=False,
    )

    cl = payload["closing"]
    usable_w = w - 2 * pad_x
    cur_y = top_y + 18 * s
    parts: List[str] = [
        f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.8" font-family="Segoe UI, sans-serif">{_e(cl.get("eyebrow", "KEY TAKEAWAY"))}</text>'
    ]
    t_sz = max(32.0, 48.0 * s)
    cur_y += t_sz * 0.98 + 10 * s
    t_lines = _wrap(cl.get("title", ""), max(18, int(usable_w / (t_sz * 0.56))), 2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_sz * 1.12, t_sz, pal["inkStrong"], weight=900))
    cur_y += max(0, len(t_lines) - 1) * t_sz * 1.12 + 26 * s

    parts.append(f'<line x1="{pad_x:.1f}" y1="{cur_y:.1f}" x2="{w - pad_x:.1f}" y2="{cur_y:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2.5"/>')
    cur_y += 44 * s
    take_sz = max(22.0, 34.0 * s)
    take_lines = _wrap(f"“{cl.get('takeaway', '')}”", max(22, int(usable_w / (take_sz * 0.52))), 4)
    parts.append(_tspans(take_lines, pad_x, cur_y, take_sz * 1.32, take_sz, pal["ink"], weight=600, extra_attrs='font-style="italic"'))
    cur_y += len(take_lines) * take_sz * 1.35 + 28 * s
    parts.append(f'<line x1="{pad_x:.1f}" y1="{cur_y:.1f}" x2="{w - pad_x:.1f}" y2="{cur_y:.1f}" stroke="{_e(pal["ink"])}" stroke-width="2.5"/>')
    cur_y += 40 * s

    parts.append(f'<text x="{pad_x:.1f}" y="{cur_y:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">VERIFIED SOURCES</text>')
    cur_y += 30 * s
    for src in (cl.get("sources") or [])[:4]:
        slines = _wrap(f"• {src}", max(28, int(usable_w / (23 * s * 0.5))), 2)
        parts.append(_tspans(slines, pad_x, cur_y, 28 * s, max(18, 23 * s), pal["body"], weight=600))
        cur_y += len(slines) * 29 * s + 10 * s

    parts.append(f'<text x="{pad_x:.1f}" y="{bot_y - 10*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="800" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(cl.get("cta",""))}</text>')

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )


def render_deck_svgs(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    cover_tokens: Optional[Dict[str, Any]] = None,
    variant_key: str = "editorial-signature",
    cover_mode: str = "dynamic",
    cover_style: str = "hero",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    cover_bg_data_uri: Optional[str] = None,
    custom_cover_uri: Optional[str] = None,
    custom_cover_overlay: bool = True,
    background_enabled: bool = True,
) -> List[str]:
    """Render full 10-20 slide PPT deck as SVG documents."""
    include_cover = cover_mode != "none" and payload.get("cover") is not None
    slides = list(payload.get("slides") or [])
    total = (1 if include_cover else 0) + len(slides) + 1
    if total < 10 or total > 20:
        raise ValueError(f"Deck must have 10 to 20 slides; got {total}.")

    svgs: List[str] = []
    idx = 1
    if include_cover:
        svgs.append(render_cover_svg(
            payload=payload,
            aspect=aspect,
            tokens=cover_tokens or tokens,
            cover_style=cover_style,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=cover_bg_data_uri or bg_data_uri,
            background_enabled=background_enabled,
            custom_cover_uri=custom_cover_uri if cover_mode == "custom" else None,
            custom_cover_overlay=custom_cover_overlay,
            slide_num=1,
            total_slides=total,
        ))
        idx += 1

    for sl in slides:
        svgs.append(render_inner_slide_svg(
            slide=sl,
            payload=payload,
            aspect=aspect,
            tokens=tokens,
            slide_num=idx,
            total_slides=total,
            variant_key=variant_key,
            branding_enabled=branding_enabled,
            brand_handle=brand_handle,
            brand_name=brand_name,
            brand_logo_uri=brand_logo_uri,
            bg_data_uri=bg_data_uri,
            background_enabled=background_enabled,
        ))
        idx += 1

    svgs.append(render_closing_slide_svg(
        payload=payload,
        aspect=aspect,
        tokens=tokens,
        slide_num=idx,
        total_slides=total,
        branding_enabled=branding_enabled,
        brand_handle=brand_handle,
        brand_name=brand_name,
        brand_logo_uri=brand_logo_uri,
        bg_data_uri=bg_data_uri,
        background_enabled=background_enabled,
    ))
    return svgs


def render_infographic_svg(
    *,
    payload: Dict[str, Any],
    aspect: AspectSpec,
    tokens: Dict[str, Any],
    variant_key: str = "broadsheet",
    branding_enabled: bool = True,
    brand_handle: str = "@brand.studio",
    brand_name: str = "Content Studio",
    brand_logo_uri: Optional[str] = None,
    bg_data_uri: Optional[str] = None,
    background_enabled: bool = True,
) -> str:
    """Render a dense, crisp single-sheet infographic for any keyword and aspect ratio."""
    w, h = aspect.width, aspect.height
    s = min(w, h) / 1080.0
    pal = tokens["palette"]
    pad_x = max(34.0, 48.0 * s)

    backdrop = _render_backdrop(w=w, h=h, tokens=tokens, bg_data_uri=bg_data_uri, background_enabled=background_enabled)
    chrome, top_y, bot_y = _render_chrome(
        w=w, h=h, tokens=tokens, branding_enabled=branding_enabled,
        brand_handle=brand_handle, brand_name=brand_name, brand_logo_uri=brand_logo_uri,
        section_label=f"{payload['keywordName'].upper()} INFOGRAPHIC", counter_text=aspect.ratio_text,
        footer_text=f"{brand_handle} · {payload['keywordName'].upper()}", hide_top=False,
    )

    info = payload["infographic"]
    usable_w = w - 2 * pad_x
    cur_y = top_y + 6 * s
    parts: List[str] = []

    # Title band
    t_sz = max(30.0, 44.0 * s)
    sub_sz = max(17.0, 23.0 * s)
    cur_y += t_sz * 0.92
    t_lines = _wrap(info.get("title", payload["topic"]), max(18, int(usable_w / (t_sz * 0.56))), 2)
    parts.append(_tspans(t_lines, pad_x, cur_y, t_sz * 1.12, t_sz, pal["inkStrong"], weight=900))
    cur_y += max(0, len(t_lines) - 1) * t_sz * 1.12 + sub_sz * 1.25 + 12 * s
    s_lines = _wrap(info.get("subtitle", ""), max(28, int(usable_w / (sub_sz * 0.5))), 2)
    parts.append(_tspans(s_lines, pad_x, cur_y, sub_sz * 1.28, sub_sz, pal["body"], weight=500))
    cur_y += max(0, len(s_lines) - 1) * sub_sz * 1.28 + 24 * s

    rem_h = max(220.0, bot_y - cur_y)
    src_h = max(56.0, 68.0 * s)
    body_h = rem_h - src_h - 12 * s
    gap = 16 * s

    hero = info.get("heroMetric") or {"value": "", "label": ""}
    pillars = list(info.get("pillars") or [])[:4]
    bars = list(info.get("bars") or [])[:4]
    is_land = aspect.orientation == "landscape"

    if variant_key == "bento":
        # 2-zone top hero + 2x2 bento pillars + bottom bar strip
        top_h = body_h * 0.30
        mid_h = body_h * 0.46
        low_h = body_h - top_h - mid_h - gap * 2

        left_w = usable_w * 0.48
        right_w = usable_w - left_w - gap
        bento_ink = (
            pal["inkStrong"]
            if tokens.get("has_ink_override") and abs(_hex_luma_255(pal["inkStrong"]) - _hex_luma_255(pal["accent"])) >= 42
            else _contrast_text_on(pal["accent"])
        )
        parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{left_w:.1f}" height="{top_h:.1f}" rx="16" fill="{_e(pal["accent"])}"/>')
        parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + top_h*0.46:.1f}" font-size="{max(32, 50*s):.1f}" font-weight="900" fill="{_e(bento_ink)}" font-family="Segoe UI, sans-serif">{_e(hero.get("value",""))}</text>')
        hl = _wrap(hero.get("label", ""), max(14, int((left_w - 40*s) / (21*s*0.52))), 2)
        parts.append(_tspans(hl, pad_x + 20*s, cur_y + top_h*0.72, 25*s, max(16, 21*s), bento_ink, weight=600))

        parts.append(f'<rect x="{pad_x + left_w + gap:.1f}" y="{cur_y:.1f}" width="{right_w:.1f}" height="{top_h:.1f}" rx="16" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="2"/>')
        parts.append(_motif_diagram(info.get("visualType", "flow"), pad_x + left_w + gap + 10*s, cur_y + 10*s, right_w - 20*s, top_h - 20*s, pal))

        mid_y = cur_y + top_h + gap
        cw = (usable_w - gap) / 2
        ch = (mid_h - gap) / 2
        for idx, p in enumerate(pillars):
            bx = pad_x + (idx % 2) * (cw + gap)
            by = mid_y + (idx // 2) * (ch + gap)
            parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.5"/>')
            parts.append(f'<text x="{bx + 16*s:.1f}" y="{by + 34*s:.1f}" font-size="{max(17, 23*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(p.get("title",""))}</text>')
            pl = _wrap(p.get("body", ""), max(16, int((cw - 32*s) / (20*s*0.52))), 2)
            parts.append(_tspans(pl, bx + 16*s, by + 64*s, 25*s, max(16, 20*s), pal["body"], weight=500))

        low_y = mid_y + mid_h + gap
        parts.append(f'<rect x="{pad_x:.1f}" y="{low_y:.1f}" width="{usable_w:.1f}" height="{low_h:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.5"/>')
        bw = usable_w / max(1, len(bars))
        for idx, b in enumerate(bars):
            bx = pad_x + idx * bw + 14 * s
            parts.append(f'<text x="{bx:.1f}" y="{low_y + low_h*0.42:.1f}" font-size="{max(19, 26*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(b.get("display",""))}</text>')
            bl = _wrap(b.get("label", ""), max(12, int((bw - 24*s) / (18*s*0.54))), 2)
            parts.append(_tspans(bl, bx, low_y + low_h*0.68, 21*s, max(14, 18*s), pal["muted"], weight=600))
    else:
        # Broadsheet or Split responsive layout
        if is_land or variant_key == "split":
            left_w = usable_w * (0.44 if is_land else 0.46)
            right_w = usable_w - left_w - gap
            parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{left_w:.1f}" height="{body_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="2"/>')
            parts.append(f'<text x="{pad_x + 20*s:.1f}" y="{cur_y + 56*s:.1f}" font-size="{max(34, 54*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(hero.get("value",""))}</text>')
            hl = _wrap(hero.get("label", ""), max(15, int((left_w - 40*s) / (22*s*0.52))), 3)
            parts.append(_tspans(hl, pad_x + 20*s, cur_y + 90*s, 27*s, max(17, 22*s), pal["body"], weight=600))
            parts.append(_motif_diagram(info.get("visualType", "flow"), pad_x + 14*s, cur_y + body_h*0.44, left_w - 28*s, body_h*0.50, pal))

            rx = pad_x + left_w + gap
            row_h = body_h / max(1, len(pillars))
            for idx, p in enumerate(pillars):
                ry = cur_y + idx * row_h
                parts.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{right_w:.1f}" height="{row_h - 10*s:.1f}" rx="14" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.5"/>')
                parts.append(f'<text x="{rx + 18*s:.1f}" y="{ry + 34*s:.1f}" font-size="{max(18, 24*s):.1f}" font-weight="900" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(p.get("code",""))} · {_e(p.get("title",""))}</text>')
                pl = _wrap(p.get("body", ""), max(18, int((right_w - 36*s) / (20*s*0.52))), 2)
                parts.append(_tspans(pl, rx + 18*s, ry + 64*s, 25*s, max(16, 20*s), pal["body"], weight=500))
        else:
            # Classic vertical broadsheet
            hero_h = body_h * 0.25
            parts.append(f'<rect x="{pad_x:.1f}" y="{cur_y:.1f}" width="{usable_w:.1f}" height="{hero_h:.1f}" rx="18" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="2"/>')
            parts.append(f'<text x="{pad_x + 24*s:.1f}" y="{cur_y + hero_h*0.46:.1f}" font-size="{max(38, 60*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(hero.get("value",""))}</text>')
            hl = _wrap(hero.get("label", ""), 34, 2)
            parts.append(_tspans(hl, pad_x + 24*s, cur_y + hero_h*0.74, 27*s, max(17, 23*s), pal["body"], weight=600))

            mid_y = cur_y + hero_h + gap
            mid_h = body_h * 0.44
            row_h = mid_h / max(1, len(pillars))
            for idx, p in enumerate(pillars):
                ry = mid_y + idx * row_h
                if idx > 0:
                    parts.append(f'<line x1="{pad_x:.1f}" y1="{ry:.1f}" x2="{w - pad_x:.1f}" y2="{ry:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.2"/>')
                parts.append(f'<text x="{pad_x:.1f}" y="{ry + 36*s:.1f}" font-size="{max(22, 30*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" font-family="Segoe UI, sans-serif">{_e(p.get("code", f"0{idx+1}"))}</text>')
                parts.append(f'<text x="{pad_x + 64*s:.1f}" y="{ry + 32*s:.1f}" font-size="{max(19, 25*s):.1f}" font-weight="800" fill="{_e(pal["inkStrong"])}" font-family="Segoe UI, sans-serif">{_e(p.get("title",""))}</text>')
                pl = _wrap(p.get("body", ""), max(26, int((usable_w - 72*s) / (21*s*0.52))), 2)
                parts.append(_tspans(pl, pad_x + 64*s, ry + 60*s, 26*s, max(17, 21*s), pal["body"], weight=500))

            bar_y = mid_y + mid_h + gap
            bar_h_zone = body_h - hero_h - mid_h - gap * 2
            bh_row = bar_h_zone / max(1, len(bars))
            for idx, b in enumerate(bars):
                by = bar_y + idx * bh_row
                pct = max(8, min(100, int(b.get("pct", 50))))
                parts.append(f'<text x="{pad_x:.1f}" y="{by + 18*s:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="700" fill="{_e(pal["ink"])}" font-family="Segoe UI, sans-serif">{_e(b.get("label",""))}</text>')
                parts.append(f'<text x="{w - pad_x:.1f}" y="{by + 18*s:.1f}" font-size="{max(16, 21*s):.1f}" font-weight="900" fill="{_e(pal["accent"])}" text-anchor="end" font-family="Segoe UI, sans-serif">{_e(b.get("display",""))}</text>')
                parts.append(f'<rect x="{pad_x:.1f}" y="{by + 28*s:.1f}" width="{usable_w:.1f}" height="{max(12, 16*s):.1f}" rx="7" fill="{_e(pal["surfaceBorder"])}"/>')
                parts.append(f'<rect x="{pad_x:.1f}" y="{by + 28*s:.1f}" width="{usable_w*(pct/100.0):.1f}" height="{max(12, 16*s):.1f}" rx="7" fill="{_e(pal["accent"] if idx%2==0 else pal["secondary"])}"/>')

    # Sources bar
    src_y = bot_y - src_h + 12 * s
    parts.append(f'<line x1="{pad_x:.1f}" y1="{src_y - 10*s:.1f}" x2="{w - pad_x:.1f}" y2="{src_y - 10*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
    src_text = "Sources: " + " · ".join(info.get("sources") or [])
    src_lines = _wrap(src_text, max(36, int(usable_w / (18*s*0.5))), 2)
    parts.append(_tspans(src_lines, pad_x, src_y + 14*s, 22*s, max(14, 18*s), pal["muted"], weight=600))

    return _sanitize_svg_for_raster(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f'{backdrop}{"".join(parts)}{chrome}'
        f'</svg>'
    )
