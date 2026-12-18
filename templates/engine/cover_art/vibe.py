"""Keyword-bespoke cover atmosphere and interactive-style SVG artwork for all 37 keywords."""

from __future__ import annotations

import html
import math
from typing import Any, Dict, List


KEYWORD_VIBE_META: Dict[str, Dict[str, Any]] = {
    "explainer": {"badgeTag": "FIELD GUIDE", "serifTitle": False, "composition": "hero-editorial", "decor": "chapters"},
    "what-is-this": {"badgeTag": "DEFINITION", "serifTitle": True, "composition": "hero-editorial", "decor": "lexicon"},
    "how-it-works": {"badgeTag": "MECHANISM", "serifTitle": False, "composition": "kinetic-track", "decor": "blueprint"},
    "simplified": {"badgeTag": "ZERO JARGON", "serifTitle": False, "composition": "tactile-cards", "decor": "clouds"},
    "knowledge": {"badgeTag": "ARCHIVE BRIEF", "serifTitle": True, "composition": "centered-serif", "decor": "broadsheet"},
    "glossary": {"badgeTag": "A–Z GLOSSARY", "serifTitle": False, "composition": "tactile-cards", "decor": "az-index"},
    "faq": {"badgeTag": "Q & A", "serifTitle": False, "composition": "tactile-cards", "decor": "watermark-q"},
    "cheat-sheet": {"badgeTag": "1-PAGE CHEAT SHEET", "serifTitle": False, "composition": "tactile-cards", "decor": "perforated"},
    "data": {"badgeTag": "DATA PLATE", "serifTitle": False, "composition": "monument-stat", "decor": "chart-grid"},
    "statistics": {"badgeTag": "OFFICIAL STATS", "serifTitle": False, "composition": "monument-stat", "decor": "waffle-ticks"},
    "analytical": {"badgeTag": "CAUSAL ANALYSIS", "serifTitle": False, "composition": "kinetic-track", "decor": "crosshair"},
    "facts": {"badgeTag": "VERIFIED FACTS", "serifTitle": False, "composition": "hero-editorial", "decor": "wire-seal"},
    "myth-vs-fact": {"badgeTag": "MYTH VS FACT", "serifTitle": False, "composition": "color-clash", "decor": "myth-split"},
    "fact-check": {"badgeTag": "FACT CHECK", "serifTitle": False, "composition": "monument-stat", "decor": "audit-reticle"},
    "one-number-decoded": {"badgeTag": "NUMBER DECODED", "serifTitle": False, "composition": "monument-stat", "decor": "caliper"},
    "paradox": {"badgeTag": "PARADOX", "serifTitle": True, "composition": "monument-stat", "decor": "tension-slash"},
    "ranking-top-n": {"badgeTag": "TOP RANKING", "serifTitle": False, "composition": "monument-stat", "decor": "podium-lines"},
    "comparison": {"badgeTag": "SIDE-BY-SIDE", "serifTitle": False, "composition": "color-clash", "decor": "versus-split"},
    "timeline": {"badgeTag": "CHRONOLOGY", "serifTitle": True, "composition": "kinetic-track", "decor": "ruler-spine"},
    "before-after": {"badgeTag": "BEFORE / AFTER", "serifTitle": False, "composition": "color-clash", "decor": "curtain-shift"},
    "then-vs-now": {"badgeTag": "THEN VS NOW", "serifTitle": True, "composition": "kinetic-track", "decor": "slope-frame"},
    "roadmap": {"badgeTag": "ROADMAP", "serifTitle": False, "composition": "kinetic-track", "decor": "horizon-rays"},
    "state-of-play": {"badgeTag": "LIVE SNAPSHOT", "serifTitle": False, "composition": "kinetic-track", "decor": "radar-corner"},
    "insights": {"badgeTag": "STRATEGIC READ", "serifTitle": True, "composition": "centered-serif", "decor": "ripple-corner"},
    "why-it-matters": {"badgeTag": "DAILY IMPACT", "serifTitle": True, "composition": "centered-serif", "decor": "target-halo"},
    "winners-losers": {"badgeTag": "WINNERS & LOSERS", "serifTitle": False, "composition": "color-clash", "decor": "ticker-wedges"},
    "case-study": {"badgeTag": "CASE DOSSIER", "serifTitle": True, "composition": "centered-serif", "decor": "folder-tab"},
    "profile": {"badgeTag": "PROFILE", "serifTitle": True, "composition": "centered-serif", "decor": "portrait-frame"},
    "quote": {"badgeTag": "PRIMARY QUOTE", "serifTitle": True, "composition": "centered-serif", "decor": "quote-marks"},
    "counterpoint": {"badgeTag": "COUNTERPOINT", "serifTitle": True, "composition": "color-clash", "decor": "rebuttal-stripes"},
    "deep-dive": {"badgeTag": "DEEP DIVE", "serifTitle": True, "composition": "centered-serif", "decor": "depth-strata"},
    "policy-primer": {"badgeTag": "POLICY PRIMER", "serifTitle": True, "composition": "hero-editorial", "decor": "gazette-pediment"},
    "budget-breakdown": {"badgeTag": "BUDGET LEDGER", "serifTitle": False, "composition": "monument-stat", "decor": "ledger-rules"},
    "cost-of-x": {"badgeTag": "PRICE RECEIPT", "serifTitle": False, "composition": "monument-stat", "decor": "receipt-edges"},
    "checklist": {"badgeTag": "AUDIT CHECKLIST", "serifTitle": False, "composition": "tactile-cards", "decor": "clipboard-ring"},
    "map": {"badgeTag": "GEO MAP", "serifTitle": False, "composition": "kinetic-track", "decor": "meridians"},
    "quiz": {"badgeTag": "QUIZ CHALLENGE", "serifTitle": False, "composition": "tactile-cards", "decor": "arcade-quiz"},
}


def get_keyword_vibe(slug: str) -> Dict[str, Any]:
    return KEYWORD_VIBE_META.get(
        slug,
        {"badgeTag": str(slug or "BRIEF").upper(), "serifTitle": False, "composition": "hero-editorial", "decor": "chapters"},
    )


KEYWORD_EDITION_BADGES: Dict[str, Dict[str, str]] = {
    "explainer": {"masthead": "WALKTHROUGH EDITION", "monograph": "PLAIN BRIEF", "blueprint": "MECHANISM PLATE"},
    "what-is-this": {"masthead": "CORE DEFINITION", "monograph": "SPECIMEN BRIEF", "blueprint": "TAXONOMY PLATE"},
    "how-it-works": {"masthead": "FLOW ENGINE", "monograph": "PIPELINE SPEC", "blueprint": "SYSTEM BLUEPRINT"},
    "simplified": {"masthead": "PLAIN ENGLISH", "monograph": "DISTILLED VIEW", "blueprint": "EVERYDAY ANALOGY"},
    "knowledge": {"masthead": "ARCHIVE BRIEF", "monograph": "FOUNDATION", "blueprint": "CORE PILLARS"},
    "glossary": {"masthead": "A–Z DIRECTORY", "monograph": "TERM DECODER", "blueprint": "LEXICON GRID"},
    "faq": {"masthead": "TOP QUESTIONS", "monograph": "DIRECT ANSWERS", "blueprint": "DOUBT CLEARING"},
    "cheat-sheet": {"masthead": "RAPID SUMMARY", "monograph": "HIGH-DENSITY", "blueprint": "MASTER MATRIX"},
    "data": {"masthead": "EVIDENCE REPORT", "monograph": "CHART ARCHIVE", "blueprint": "AXIS SPECIMEN"},
    "statistics": {"masthead": "AGGREGATE STATS", "monograph": "SAMPLE CENSUS", "blueprint": "CENSUS GRID"},
    "analytical": {"masthead": "FACTOR ANALYSIS", "monograph": "ROOT CAUSE", "blueprint": "DRIVER TREE"},
    "facts": {"masthead": "VERIFIED RECORD", "monograph": "ZERO OPINION", "blueprint": "CLAIM LEDGER"},
    "myth-vs-fact": {"masthead": "FACT OVER MYTH", "monograph": "MYTH BUSTED", "blueprint": "TRUTH AUDIT"},
    "fact-check": {"masthead": "CLAIM VERDICT", "monograph": "PRIMARY DATA", "blueprint": "SOURCE TRACE"},
    "one-number-decoded": {"masthead": "FIGURE UNPACKED", "monograph": "DEEP DISSECT", "blueprint": "NUMERATOR / DENOM"},
    "paradox": {"masthead": "DUAL REALITY", "monograph": "TENSION STUDY", "blueprint": "OPPOSING VECTORS"},
    "ranking-top-n": {"masthead": "ORDERED RANK", "monograph": "APEX TIER", "blueprint": "TIER MATRIX"},
    "comparison": {"masthead": "REGIME AUDIT", "monograph": "DUAL BENCHMARK", "blueprint": "FEATURE GRID"},
    "timeline": {"masthead": "ERA CHRONICLE", "monograph": "DECADE ARCHIVE", "blueprint": "DATE SPINE PLATE"},
    "before-after": {"masthead": "TWO STATES", "monograph": "STATE CHANGE", "blueprint": "DELTA SPEC"},
    "then-vs-now": {"masthead": "LONG HORIZON", "monograph": "EPOCH SHIFT", "blueprint": "LONG-TERM DELTA"},
    "roadmap": {"masthead": "FUTURE TARGETS", "monograph": "2026+ OUTLOOK", "blueprint": "TARGET GATES"},
    "state-of-play": {"masthead": "LIVE BRIEFING", "monograph": "TODAY'S REALITY", "blueprint": "SYSTEM SNAPSHOT"},
    "insights": {"masthead": "SECOND-ORDER READ", "monograph": "STRATEGIC LENS", "blueprint": "CAUSAL DEPTH"},
    "why-it-matters": {"masthead": "REAL-WORLD STAKES", "monograph": "EVERYDAY LENS", "blueprint": "IMPACT PATH"},
    "winners-losers": {"masthead": "WHO GAINS / PAYS", "monograph": "ASYMMETRY", "blueprint": "STAKEHOLDER MAP"},
    "case-study": {"masthead": "CASE REPORT", "monograph": "SINGLE LENS", "blueprint": "ANATOMY OF ONE"},
    "profile": {"masthead": "INSTITUTIONAL BIO", "monograph": "ENTITY DOSSIER", "blueprint": "STRUCTURE BRIEF"},
    "quote": {"masthead": "PRIMARY RECORD", "monograph": "ON THE RECORD", "blueprint": "SOURCE VERBATIM"},
    "counterpoint": {"masthead": "CONTRARY THESIS", "monograph": "STRESS TEST", "blueprint": "OBJECTION MAP"},
    "deep-dive": {"masthead": "EXHAUSTIVE BRIEF", "monograph": "FULL ANALYSIS", "blueprint": "STRATA SECTION"},
    "policy-primer": {"masthead": "LAW & SCHEME", "monograph": "POLICY FRAMEWORK", "blueprint": "ELIGIBILITY GATE"},
    "budget-breakdown": {"masthead": "ALLOCATION LEDGER", "monograph": "WHERE MONEY GOES", "blueprint": "FISCAL SANKEY"},
    "cost-of-x": {"masthead": "TRUE PRICE TAG", "monograph": "HIDDEN COSTS", "blueprint": "UNIT ECONOMICS"},
    "checklist": {"masthead": "VERIFY BEFORE", "monograph": "STEP VERIFY", "blueprint": "AUDIT PROTOCOL"},
    "map": {"masthead": "GEOGRAPHY BRIEF", "monograph": "TERRITORY LENS", "blueprint": "SPATIAL MATRIX"},
    "quiz": {"masthead": "SELF TEST", "monograph": "SCORE CHECK", "blueprint": "QUIZ SPECIMEN"},
}


def get_keyword_edition_badge(slug: str, style_key: str) -> str:
    ed = KEYWORD_EDITION_BADGES.get(slug)
    if ed and style_key in ("masthead", "monograph", "blueprint"):
        return ed[style_key]
    return str(get_keyword_vibe(slug)["badgeTag"])


