"""Unified Python Studio engine for block-based decks/infographics, themes, and covers."""

from .aspect import ASPECT_PRESETS, AspectSpec, resolve_aspect
from .catalog_data import (
    CATEGORIES,
    COVER_STYLES,
    INFOGRAPHIC_VARIANTS,
    KEYWORD_LIST,
    PPT_VARIANTS,
    build_topic_payload,
    detect_keyword_from_topic,
    export_catalog_json,
    get_keyword_spec,
)
from .themes import BUILTIN_THEMES, encode_image_data_uri, get_theme_preset, resolve_theme_tokens
from .svg_renderer import render_cover_svg
from .blocks import render_block_deck_svgs, render_block_slide_svg
from .exporter import export_svgs

__all__ = [
    "ASPECT_PRESETS",
    "AspectSpec",
    "resolve_aspect",
    "CATEGORIES",
    "KEYWORD_LIST",
    "PPT_VARIANTS",
    "INFOGRAPHIC_VARIANTS",
    "COVER_STYLES",
    "detect_keyword_from_topic",
    "get_keyword_spec",
    "build_topic_payload",
    "export_catalog_json",
    "BUILTIN_THEMES",
    "encode_image_data_uri",
    "get_theme_preset",
    "resolve_theme_tokens",
    "render_cover_svg",
    "render_block_slide_svg",
    "render_block_deck_svgs",
    "export_svgs",
]
