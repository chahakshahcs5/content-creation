"""Modular cover_art package (split from cover_art.py)."""

from .vibe import KEYWORD_VIBE_META, get_keyword_vibe, KEYWORD_EDITION_BADGES, get_keyword_edition_badge  # noqa: F401
from .shared import _e, _trunc  # noqa: F401
from .decor import render_cover_decor  # noqa: F401
from .masthead import _render_masthead_keyword_art  # noqa: F401
from .monograph import _render_monograph_keyword_art  # noqa: F401
from .blueprint import _render_blueprint_keyword_art  # noqa: F401
from .abstract import render_cover_abstract_art  # noqa: F401
from .keyword import render_keyword_cover_art  # noqa: F401

__all__ = [
    "KEYWORD_VIBE_META",
    "get_keyword_vibe",
    "KEYWORD_EDITION_BADGES",
    "get_keyword_edition_badge",
    "_e",
    "_trunc",
    "render_cover_decor",
    "_render_masthead_keyword_art",
    "_render_monograph_keyword_art",
    "_render_blueprint_keyword_art",
    "render_cover_abstract_art",
    "render_keyword_cover_art",
]
