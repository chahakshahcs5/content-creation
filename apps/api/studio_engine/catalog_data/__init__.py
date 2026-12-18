"""Modular catalog_data package (split from catalog_data.py)."""

from .categories import CATEGORIES  # noqa: F401
from .variants import PPT_VARIANTS, INFOGRAPHIC_VARIANTS, COVER_STYLES, KEYWORD_COVER_EDITIONS  # noqa: F401
from .keywords import _k, KEYWORD_LIST  # noqa: F401
from .payload import get_keyword_spec, detect_keyword_from_topic, _expand_slides_for_keyword, build_topic_payload  # noqa: F401
from .manifest import build_full_catalog_manifest, export_catalog_json  # noqa: F401

__all__ = [
    "CATEGORIES",
    "PPT_VARIANTS",
    "INFOGRAPHIC_VARIANTS",
    "COVER_STYLES",
    "KEYWORD_COVER_EDITIONS",
    "_k",
    "KEYWORD_LIST",
    "get_keyword_spec",
    "detect_keyword_from_topic",
    "_expand_slides_for_keyword",
    "build_topic_payload",
    "build_full_catalog_manifest",
    "export_catalog_json",
]
