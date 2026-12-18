"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


def _e(val: Any) -> str:
    return html.escape(str(val or ""), quote=True)


def _trunc(text: Any, max_len: int) -> str:
    s = " ".join(str(text or "").split())
    if len(s) <= max_len:
        return s
    return f"{s[:max(4, max_len - 1)].rstrip()}…"


