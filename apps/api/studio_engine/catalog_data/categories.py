"""Canonical 5-Category / 37-Keyword Catalog, Auto-Matcher, and 10-20 Slide Topic Builder.

Single source of truth shared between Python CLI/FastAPI and Next.js TypeScript via catalog.json.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


CATEGORIES: List[Dict[str, str]] = [
    {"slug": "understanding", "name": "Understanding a topic", "description": "Clarity-first explainers, mechanisms, glossaries, FAQs, and cheat sheets."},
    {"slug": "data-evidence", "name": "Data & evidence", "description": "Charts, statistics, causal breakdowns, myth-busting, rankings, and comparisons."},
    {"slug": "change-over-time", "name": "Change over time", "description": "Chronologies, before/after contrasts, long-horizon shifts, roadmaps, and current state."},
    {"slug": "people-interpretation", "name": "People, institutions & interpretation", "description": "Second-order insights, stakes, winners vs losers, case studies, profiles, and deep dives."},
    {"slug": "practical", "name": "Practical", "description": "Actionable policy primers, budget breakdowns, cost math, checklists, maps, and quizzes."},
]

