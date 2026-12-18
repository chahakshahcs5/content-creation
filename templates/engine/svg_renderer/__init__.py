"""Modular svg_renderer package (split from svg_renderer.py)."""

from .primitives import _e, _wrap, _tspans, _font_family, _title_char_factor, _render_styled_card, _short_svg_id, _parse_hex_rgb, _hex_luma_255, _contrast_text_on, _mix_hex, _sanitize_svg_for_raster, _render_soft_radial_glow, _render_linear_band_rect, _fit_cover_headline, _render_cover_typography_stack, _render_backdrop, _render_chrome, _motif_diagram  # noqa: F401
from .cover import render_cover_svg  # noqa: F401
from .slides import render_inner_slide_svg, render_closing_slide_svg, render_deck_svgs  # noqa: F401
from .infographic import render_infographic_svg  # noqa: F401

__all__ = [
    "_e",
    "_wrap",
    "_tspans",
    "_font_family",
    "_title_char_factor",
    "_render_styled_card",
    "_short_svg_id",
    "_parse_hex_rgb",
    "_hex_luma_255",
    "_contrast_text_on",
    "_mix_hex",
    "_sanitize_svg_for_raster",
    "_render_soft_radial_glow",
    "_render_linear_band_rect",
    "_fit_cover_headline",
    "_render_cover_typography_stack",
    "_render_backdrop",
    "_render_chrome",
    "_motif_diagram",
    "render_cover_svg",
    "render_inner_slide_svg",
    "render_closing_slide_svg",
    "render_deck_svgs",
    "render_infographic_svg",
]
