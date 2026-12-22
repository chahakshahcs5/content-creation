"""Block surface shell and domain renderer dispatcher."""

from __future__ import annotations

from typing import Any, Dict

from ...svg_renderer.primitives import (
    _e,
    _font_family,
    _render_styled_card,
    _short_svg_id,
)
from ..palette import _resolve_block_palette
from .charts import render_chart_block
from .compare import render_compare_block
from .flows import render_flow_block
from .media import render_media_block
from .structure import render_structure_block
from .typography import render_typography_block

_TYPOGRAPHY = {"headline", "pull_quote", "callout_banner", "rich_bullets", "glossary_rows", "source_strip", "data_table", "footnote_key", "mini_card_stack"}
_CHARTS = {
    "hero_stat", "stacked_stats_card", "kpi_strip", "donut_chart", "bar_chart", "stacked_bar", "gauge_dial",
    "waffle_grid", "trend_line", "waterfall_chart", "treemap_grid", "pictograph_units",
    "slope_chart", "progress_bars_card", "ratio_compare",
}
_COMPARE = {"versus_split", "myth_fact", "winners_losers", "venn_diagram", "spectrum_slider", "delta_arrow_strip"}
_FLOWS = {"process_flow", "timeline_track", "mind_map", "swot_grid", "countdown_milestone"}
_MEDIA = {"checklist", "quiz_card", "social_cta_card", "image_frame", "poll_card", "headline_card"}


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
    pad = max(2.0, 6.0 * s) if (bpal["bg"] is None and bpal["border"] is None) else max(14.0, min(34.0, 28.0 * s, w * 0.085, h * 0.14))
    defs = f'<clipPath id="{clip_id}"><rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}"/></clipPath>'
    shell = ""
    style = block.get("style") or {}
    accent_bar = style.get("accentBar") or "none"
    if bpal["useThemeCard"] and bpal["bg"] is not None:
        shell = _render_styled_card(
            x=x, y=y, w=w, h=h, rx=max(6.0, rx),
            stroke_color=bpal["border"] or tokens["palette"]["surfaceBorder"],
            stroke_width=bpal["borderW"],
            accent_bar_color=bpal["accent"],
            top_bar=(accent_bar == "top"),
            pal={**tokens["palette"], "surfaceBg": bpal["bg"]},
            tokens=tokens, s=s,
        )
    elif bpal["bg"] is not None or bpal["border"] is not None:
        if bpal["shadowOff"] > 0:
            off = bpal["shadowOff"] * s
            shell += f'<rect x="{x+off:.1f}" y="{y+off:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{_e(bpal["shadowCol"])}"/>'
        elif (not bool(tokens.get("is_dark", False))) and bpal["bg"] is not None and bpal["fillOp"] >= 1.0:
            shell += f'<rect x="{x:.1f}" y="{y+6*s:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="#0F172A" fill-opacity="0.06"/>'
            shell += f'<rect x="{x:.1f}" y="{y+2.5*s:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="#0F172A" fill-opacity="0.04"/>'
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
    if accent_bar == "left":
        bw_bar = max(7.0, 10.0 * s)
        shell += f'<rect x="{x:.1f}" y="{y:.1f}" width="{bw_bar:.1f}" height="{h:.1f}" rx="{bw_bar*0.5:.1f}" fill="{_e(bpal["accent"])}"/>'
    elif accent_bar == "bottom":
        shell += f'<rect x="{x:.1f}" y="{y+h-max(4.0,6*s):.1f}" width="{w:.1f}" height="{max(4.0,6*s):.1f}" rx="2" fill="{_e(bpal["accent"])}"/>'

    left_extra = 12.0 * s if accent_bar == "left" else 0.0
    ix, iy, iw, ih = x + pad + left_extra, y + pad, max(24.0, w - 2 * pad - left_extra), max(24.0, h - 2 * pad)
    t_font = _font_family("title", tokens)
    l_font = _font_family("label", tokens)
    ref_bg = bpal["bg"] or tokens["palette"]["canvasBg"]
    btype = str(block.get("type") or "headline")
    v = str(block.get("variant") or "")
    d = block.get("data") or {}

    ctx: Dict[str, Any] = {
        "btype": btype,
        "v": v,
        "d": d,
        "bpal": bpal,
        "tokens": tokens,
        "s": s,
        "ix": ix,
        "iy": iy,
        "iw": iw,
        "ih": ih,
        "clip_id": clip_id,
        "t_font": t_font,
        "l_font": l_font,
        "ref_bg": ref_bg,
    }
    if btype in _TYPOGRAPHY:
        parts, extra_defs = render_typography_block(ctx)
    elif btype in _CHARTS:
        parts, extra_defs = render_chart_block(ctx)
    elif btype in _COMPARE:
        parts, extra_defs = render_compare_block(ctx)
    elif btype in _FLOWS:
        parts, extra_defs = render_flow_block(ctx)
    elif btype in _MEDIA:
        parts, extra_defs = render_media_block(ctx)
    else:
        parts, extra_defs = render_structure_block(ctx)

    defs += extra_defs
    return f'<defs>{defs}</defs>{shell}<g clip-path="url(#{clip_id})">{"".join(parts)}</g>'
