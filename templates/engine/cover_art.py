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


def _e(val: Any) -> str:
    return html.escape(str(val or ""), quote=True)


def _trunc(text: Any, max_len: int) -> str:
    s = " ".join(str(text or "").split())
    if len(s) <= max_len:
        return s
    return f"{s[:max(4, max_len - 1)].rstrip()}…"


def render_cover_decor(slug: str, w: int, h: int, pal: Dict[str, str], s: float) -> str:
    decor = get_keyword_vibe(slug)["decor"]
    parts: List[str] = []

    if decor == "chapters":
        chapter_cols = [pal["accent"], pal["secondary"], pal.get("gold", pal["accent"]), pal["surfaceBorder"]]
        for i in range(4):
            ty = h * (0.24 + i * 0.12)
            parts.append(f'<rect x="{w - 20*s:.1f}" y="{ty:.1f}" width="{20*s:.1f}" height="{42*s:.1f}" rx="4" fill="{_e(chapter_cols[i])}" fill-opacity="{0.88 if i < 3 else 0.65:.2f}"/>')
    elif decor == "lexicon":
        m = 24 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="8" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        parts.append(f'<text x="{w - 40*s:.1f}" y="{h*0.24:.1f}" font-size="{64*s:.1f}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.13" text-anchor="end">[def.]</text>')
    elif decor == "blueprint":
        step = max(36, int(48 * s))
        gl = [f'<line x1="{gx}" y1="0" x2="{gx}" y2="{h}"/>' for gx in range(step, w, step)]
        gl.extend(f'<line x1="0" y1="{gy}" x2="{w}" y2="{gy}"/>' for gy in range(step, h, step))
        parts.append(f'<g stroke="{_e(pal["accent"])}" stroke-opacity="0.09" stroke-width="1">{"".join(gl)}</g>')
    elif decor == "clouds":
        parts.append(f'<circle cx="{w*0.88:.1f}" cy="{h*0.2:.1f}" r="{120*s:.1f}" fill="{_e(pal["secondary"])}" fill-opacity="0.11"/>')
        parts.append(f'<circle cx="{w*0.14:.1f}" cy="{h*0.72:.1f}" r="{95*s:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.09"/>')
    elif decor == "broadsheet":
        m = 28 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" fill="none" stroke="{_e(pal["ink"])}" stroke-opacity="0.22" stroke-width="2"/>')
        parts.append(f'<rect x="{m + 6*s:.1f}" y="{m + 6*s:.1f}" width="{w - 2*(m + 6*s):.1f}" height="{h - 2*(m + 6*s):.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1"/>')
    elif decor == "az-index":
        for idx, ch in enumerate(["A", "B", "C", "D", "E", "F", "Z"]):
            parts.append(f'<text x="{w - 26*s:.1f}" y="{h*(0.2 + idx*0.085):.1f}" font-size="{16*s:.1f}" font-weight="900" fill="{_e(pal["accent"] if idx == 0 else pal["muted"])}" fill-opacity="0.18" text-anchor="middle" font-family="Segoe UI, sans-serif">{ch}</text>')
    elif decor == "watermark-q":
        parts.append(f'<text x="{w*0.88:.1f}" y="{h*0.36:.1f}" font-size="{270*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.11" text-anchor="end" font-family="Segoe UI, sans-serif">?</text>')
    elif decor == "perforated":
        m = 24 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="12" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="10 8"/>')
    elif decor == "chart-grid":
        for i in range(1, 6):
            gy = h * (0.16 + i * 0.13)
            parts.append(f'<line x1="0" y1="{gy:.1f}" x2="{w}" y2="{gy:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1" stroke-dasharray="4 6"/>')
    elif decor == "waffle-ticks":
        for r in range(3):
            for c in range(6):
                parts.append(f'<circle cx="{w - (36 + c*16)*s:.1f}" cy="{(36 + r*16)*s:.1f}" r="{2.6*s:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.22"/>')
    elif decor == "crosshair":
        cx0, cy0 = w * 0.82, h * 0.24
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{58*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="1.5"/>')
        parts.append(f'<line x1="{cx0 - 76*s:.1f}" y1="{cy0:.1f}" x2="{cx0 + 76*s:.1f}" y2="{cy0:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.2" stroke-width="1.5"/>')
        parts.append(f'<line x1="{cx0:.1f}" y1="{cy0 - 76*s:.1f}" x2="{cx0:.1f}" y2="{cy0 + 76*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.2" stroke-width="1.5"/>')
    elif decor == "wire-seal":
        parts.append(f'<circle cx="{w*0.84:.1f}" cy="{h*0.21:.1f}" r="{48*s:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.25" stroke-width="3" stroke-dasharray="6 4"/>')
        parts.append(f'<text x="{w*0.84:.1f}" y="{h*0.22:.1f}" font-size="{30*s:.1f}" font-weight="900" fill="{_e(pal["secondary"])}" fill-opacity="0.28" text-anchor="middle">✓</text>')
    elif decor == "myth-split":
        parts.append(f'<polygon points="0,0 {w},0 {w},{h*0.48:.1f} 0,{h*0.56:.1f}" fill="#DC2626" fill-opacity="0.06"/>')
        parts.append(f'<polygon points="0,{h*0.56:.1f} {w},{h*0.48:.1f} {w},{h} 0,{h}" fill="#059669" fill-opacity="0.07"/>')
    elif decor == "audit-reticle":
        cx0, cy0 = w * 0.84, h * 0.2
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{44*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.28" stroke-width="4"/>')
        parts.append(f'<line x1="{cx0 + 30*s:.1f}" y1="{cy0 + 30*s:.1f}" x2="{cx0 + 68*s:.1f}" y2="{cy0 + 68*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.28" stroke-width="7" stroke-linecap="round"/>')
    elif decor == "caliper":
        parts.append(f'<text x="{w*0.9:.1f}" y="{h*0.35:.1f}" font-size="{200*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.08" text-anchor="end" font-family="Segoe UI, sans-serif">#1</text>')
    elif decor == "tension-slash":
        parts.append(f'<polygon points="{w*0.55:.1f},0 {w},0 {w},{h*0.42:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.14"/>')
        parts.append(f'<polygon points="0,{h*0.58:.1f} {w*0.45:.1f},{h} 0,{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.14"/>')
    elif decor == "podium-lines":
        parts.append(f'<rect x="0" y="0" width="{w}" height="{12*s:.1f}" fill="{_e(pal.get("gold", pal["accent"]))}"/>')
    elif decor == "versus-split":
        parts.append(f'<rect x="{w*0.5:.1f}" y="0" width="{w*0.5:.1f}" height="{h}" fill="{_e(pal["secondary"])}" fill-opacity="0.045"/>')
    elif decor == "ruler-spine":
        rx = 20 * s
        parts.append(f'<line x1="{rx:.1f}" y1="{60*s:.1f}" x2="{rx:.1f}" y2="{h - 90*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="2.5"/>')
        for i in range(8):
            ty = 90 * s + i * ((h - 200 * s) / 7)
            parts.append(f'<line x1="{rx - 7*s:.1f}" y1="{ty:.1f}" x2="{rx + 7*s:.1f}" y2="{ty:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="2"/>')
    elif decor == "curtain-shift":
        parts.append(f'<rect x="0" y="0" width="{w*0.5:.1f}" height="{h}" fill="{_e(pal["ink"])}" fill-opacity="0.04"/>')
        parts.append(f'<line x1="{w*0.5:.1f}" y1="0" x2="{w*0.5:.1f}" y2="{h}" stroke="{_e(pal["accent"])}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="8 8"/>')
    elif decor == "slope-frame":
        parts.append(f'<line x1="0" y1="{h*0.8:.1f}" x2="{w}" y2="{h*0.25:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.12" stroke-width="{36*s:.1f}"/>')
    elif decor == "horizon-rays":
        parts.append(f'<line x1="{w*0.1:.1f}" y1="{h*0.88:.1f}" x2="{w*0.96:.1f}" y2="{h*0.16:.1f}" stroke="{_e(pal["secondary"])}" stroke-opacity="0.16" stroke-width="3" stroke-dasharray="10 8"/>')
    elif decor == "radar-corner":
        cx0, cy0 = w * 0.85, h * 0.2
        for r in (48, 86, 126):
            parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.18" stroke-width="1.5"/>')
        parts.append(f'<circle cx="{cx0:.1f}" cy="{cy0:.1f}" r="{7*s:.1f}" fill="{_e(pal["secondary"])}" fill-opacity="0.6"/>')
    elif decor == "ripple-corner":
        for r in (70, 120, 175):
            parts.append(f'<circle cx="{w*0.14:.1f}" cy="{h*0.16:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.16" stroke-width="1.8"/>')
    elif decor == "target-halo":
        for r in (180, 120):
            parts.append(f'<circle cx="{w*0.5:.1f}" cy="{h*0.62:.1f}" r="{r*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.11" stroke-width="2"/>')
    elif decor == "ticker-wedges":
        parts.append(f'<polygon points="0,0 {w*0.38:.1f},0 0,{h*0.24:.1f}" fill="#059669" fill-opacity="0.14"/>')
        parts.append(f'<polygon points="{w},{h} {w*0.62:.1f},{h} {w},{h*0.76:.1f}" fill="#DC2626" fill-opacity="0.14"/>')
    elif decor == "folder-tab":
        parts.append(f'<path d="M{28*s:.1f} {28*s:.1f} L{210*s:.1f} {28*s:.1f} L{238*s:.1f} {52*s:.1f} L{w - 28*s:.1f} {52*s:.1f} L{w - 28*s:.1f} {h - 28*s:.1f} L{28*s:.1f} {h - 28*s:.1f} Z" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.34" stroke-width="2.5"/>')
    elif decor == "portrait-frame":
        m = 22 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{6*s:.1f}"/>')
        parts.append(f'<rect x="{m + 9*s:.1f}" y="{m + 9*s:.1f}" width="{w - 2*(m + 9*s):.1f}" height="{h - 2*(m + 9*s):.1f}" fill="none" stroke="{_e(pal.get("gold", pal["ink"]))}" stroke-opacity="0.4" stroke-width="1.2"/>')
    elif decor == "quote-marks":
        parts.append(f'<text x="{44*s:.1f}" y="{h*0.34:.1f}" font-size="{250*s:.1f}" font-weight="900" font-family="Georgia, serif" fill="{_e(pal["accent"])}" fill-opacity="0.14">“</text>')
    elif decor == "rebuttal-stripes":
        for i in range(4):
            ox = w - (110 - i * 24) * s
            parts.append(f'<line x1="{ox:.1f}" y1="0" x2="{ox + 60*s:.1f}" y2="{95*s:.1f}" stroke="{_e(pal["accent"])}" stroke-opacity="0.22" stroke-width="{8*s:.1f}"/>')
    elif decor == "depth-strata":
        for i in range(4):
            sy = h * (0.58 + i * 0.1)
            parts.append(f'<path d="M0 {sy:.1f} Q{w*0.35:.1f} {sy - 20*s:.1f} {w} {sy + 8*s:.1f} L{w} {h} L0 {h} Z" fill="{_e(pal["accent"])}" fill-opacity="0.045"/>')
    elif decor == "gazette-pediment":
        parts.append(f'<polygon points="{w*0.5:.1f},{16*s:.1f} {w - 40*s:.1f},{44*s:.1f} {40*s:.1f},{44*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.35" stroke-width="2"/>')
    elif decor == "ledger-rules":
        for i in range(1, 7):
            ry = h * (0.2 + i * 0.11)
            parts.append(f'<line x1="{32*s:.1f}" y1="{ry:.1f}" x2="{w - 32*s:.1f}" y2="{ry:.1f}" stroke="{_e(pal.get("gold", pal["accent"]))}" stroke-opacity="0.16" stroke-width="1"/>')
    elif decor == "receipt-edges":
        teeth = 18
        step = w / teeth
        pts = ["0,0"]
        for i in range(teeth):
            pts.append(f"{(i + 0.5)*step:.1f},{12*s:.1f}")
            pts.append(f"{(i + 1)*step:.1f},0")
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.45" stroke-width="2.5"/>')
    elif decor == "clipboard-ring":
        cx0 = w * 0.5
        parts.append(f'<rect x="{cx0 - 56*s:.1f}" y="{10*s:.1f}" width="{112*s:.1f}" height="{22*s:.1f}" rx="10" fill="{_e(pal["accent"])}" fill-opacity="0.32"/>')
        parts.append(f'<line x1="{34*s:.1f}" y1="0" x2="{34*s:.1f}" y2="{h}" stroke="{_e(pal["accent"])}" stroke-opacity="0.18" stroke-width="2"/>')
    elif decor == "meridians":
        cx0, cy0 = w * 0.5, h * 0.54
        parts.append(f'<ellipse cx="{cx0:.1f}" cy="{cy0:.1f}" rx="{w*0.44:.1f}" ry="{h*0.24:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.14" stroke-width="1.5"/>')
        parts.append(f'<ellipse cx="{cx0:.1f}" cy="{cy0:.1f}" rx="{w*0.22:.1f}" ry="{h*0.42:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-opacity="0.12" stroke-width="1.5"/>')
    elif decor == "arcade-quiz":
        m = 22 * s
        parts.append(f'<rect x="{m:.1f}" y="{m:.1f}" width="{w - 2*m:.1f}" height="{h - 2*m:.1f}" rx="24" fill="none" stroke="{_e(pal["accent"])}" stroke-opacity="0.32" stroke-width="3" stroke-dasharray="14 8"/>')
        parts.append(f'<text x="{w - 38*s:.1f}" y="{h*0.25:.1f}" font-size="{86*s:.1f}" font-weight="900" fill="{_e(pal["accent"])}" fill-opacity="0.14" text-anchor="end" font-family="Segoe UI, sans-serif">Q1</text>')

    return "".join(parts)


def _render_masthead_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        pw, gap, ph = bw * 0.25, bw * 0.04, bh * 0.68
        for i in range(3):
            px = bx + bw * 0.1 + i * (pw + gap)
            py = by + bh * (0.14 + (0.08 if i % 2 == 1 else 0.0))
            shapes.append(rc(px, py, pw, ph, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 0 if i == 1 else 2, 12, 0.94))
            shapes.append(rc(px + 12 * s, py + 18 * s, pw - 24 * s, 9 * s, "#FFFFFF" if i == 1 else pal["accent"], "none", 0, 4, 0.85))
            shapes.append(rc(px + 12 * s, py + 38 * s, (pw - 24 * s) * 0.72, 7 * s, "#FFFFFF" if i == 1 else pal["hairline"], "none", 0, 3, 0.7))
        shapes.append(ln(bx + bw * 0.16, by + bh * 0.88, bx + bw * 0.84, by + bh * 0.88, pal["secondary"], 4 * s, 0.85))
    elif slug == "what-is-this":
        shapes.append(rc(bx + bw * 0.08, by + bh * 0.14, bw * 0.84, bh * 0.72, pal["surfaceBg"], pal["accent"], 2.4, 14, 0.95))
        shapes.append(rc(bx + bw * 0.15, by + bh * 0.26, bw * 0.28, 16 * s, pal["accent"], "none", 0, 8, 0.92))
        shapes.append(ln(bx + bw * 0.48, by + bh * 0.29, bx + bw * 0.82, by + bh * 0.29, pal["secondary"], 4 * s, 0.75, "6 5"))
        shapes.append(ln(bx + bw * 0.15, by + bh * 0.48, bx + bw * 0.85, by + bh * 0.48, pal["hairline"], 1.8, 0.9))
        shapes.append(cr(bx + bw * 0.22, by + bh * 0.66, 12 * s, gold, "none", 0, 0.95))
        shapes.append(rc(bx + bw * 0.32, by + bh * 0.62, bw * 0.5, 10 * s, pal["inkStrong"], "none", 0, 5, 0.75))
    elif slug == "how-it-works":
        r = u * 0.24
        shapes.append(rc(bx + bw * 0.06, cy - 22 * s, bw * 0.2, 44 * s, pal["surfaceBg"], pal["secondary"], 2.4, 10, 0.95))
        shapes.append(ln(bx + bw * 0.26, cy, cx - r, cy, pal["secondary"], 4 * s, 0.85))
        shapes.append(cr(cx, cy, r * 1.18, pal["secondary"], "none", 0, 0.14))
        shapes.append(cr(cx, cy, r * 0.84, pal["accent"], "none", 0, 0.95))
        shapes.append(cr(cx, cy, r * 0.34, "#FFFFFF", "none", 0, 0.96))
        shapes.append(ln(cx + r, cy, bx + bw * 0.88, cy, pal["accent"], 5 * s, 0.95))
        shapes.append(pl([(bx + bw * 0.81, cy - 14 * s), (bx + bw * 0.9, cy), (bx + bw * 0.81, cy + 14 * s)], pal["accent"], 5 * s, 0.95))
    elif slug == "simplified":
        shapes.append(pl([(bx + bw * 0.08, cy + 20 * s), (bx + bw * 0.18, cy - 28 * s), (bx + bw * 0.28, cy + 28 * s), (bx + bw * 0.38, cy - 22 * s), (bx + bw * 0.48, cy)], pal["muted"], 4.5 * s, 0.65))
        shapes.append(ln(bx + bw * 0.52, cy, bx + bw * 0.9, cy, pal["accent"], 7 * s, 0.96))
        shapes.append(pl([(bx + bw * 0.8, cy - 16 * s), (bx + bw * 0.92, cy), (bx + bw * 0.8, cy + 16 * s)], pal["accent"], 7 * s, 0.96))
    elif slug == "knowledge":
        sy = by + bh * 0.82
        shapes.append(f'<path d="M{cx - bw*0.28:.1f} {sy - 56*s:.1f} A{bw*0.28:.1f} {bh*0.38:.1f} 0 0 1 {cx + bw*0.28:.1f} {sy - 56*s:.1f} Z" fill="{_e(gold)}" fill-opacity="0.26"/>')
        for i in range(3):
            w0, ry = bw * (0.76 - i * 0.1), sy - (i + 1) * 24 * s
            shapes.append(rc(cx - w0 * 0.5, ry, w0, 18 * s, pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["surfaceBorder"], 1.5, 6, 0.94))
    elif slug == "glossary":
        for idx, ltr in enumerate(("A", "B", "C")):
            w0, h0, px, py = bw * 0.64, bh * 0.54, bx + bw * 0.1 + idx * bw * 0.1, by + bh * 0.12 + idx * bh * 0.11
            front = idx == 2
            shapes.append(rc(px, py, w0, h0, pal["surfaceBg"] if front else pal.get("canvasBgAlt", pal["surfaceBg"]), pal["accent"] if front else pal["surfaceBorder"], 2.5 if front else 1.5, 12, 0.96 if front else 0.8))
            shapes.append(gl(ltr, px + 28 * s, py + 34 * s, 24 * s, pal["accent"] if front else pal["secondary"], 0.95))
            shapes.append(ln(px + 54 * s, py + 26 * s, px + w0 - 20 * s, py + 26 * s, pal["ink"], 4 * s, 0.35))
    elif slug == "faq":
        specs = [
            (bx + bw * 0.06, bw * 0.64, pal["accent"], pal["surfaceBg"], "?"),
            (bx + bw * 0.28, bw * 0.66, pal["secondary"], pal["accent"], "✓"),
            (bx + bw * 0.08, bw * 0.58, gold, pal["surfaceBg"], "?"),
        ]
        for idx, (rx, rw0, col, fill, tag) in enumerate(specs):
            py, mid = by + bh * (0.1 + idx * 0.29), idx == 1
            shapes.append(rc(rx, py, rw0, bh * 0.22, fill, col, 2.2, 14, 0.95))
            shapes.append(cr(rx + 24 * s, py + bh * 0.11, 13 * s, "#FFFFFF" if mid else col, "none", 0, 0.92))
            shapes.append(gl(tag, rx + 24 * s, py + bh * 0.11 + 6 * s, 16 * s, pal["accent"] if mid else "#FFFFFF", 0.98))
            shapes.append(ln(rx + 48 * s, py + bh * 0.11, rx + rw0 - 20 * s, py + bh * 0.11, "#FFFFFF" if mid else pal["ink"], 5 * s, 0.85 if mid else 0.35))
    elif slug == "cheat-sheet":
        cw, ch = bw * 0.72, bh * 0.78
        fx, fy, fold = cx - cw * 0.5, cy - ch * 0.5, 34 * s
        shapes.append(pg([(fx, fy), (fx + cw - fold, fy), (fx + cw, fy + fold), (fx + cw, fy + ch), (fx, fy + ch)], pal["surfaceBg"], pal["accent"], 2.4, 0.95))
        shapes.append(pg([(fx + cw - fold, fy), (fx + cw - fold, fy + fold), (fx + cw, fy + fold)], pal["accent"], "none", 0, 0.35))
        for idx, f in enumerate((0.28, 0.48, 0.68)):
            shapes.append(rc(fx + 20 * s, fy + ch * f, cw * (0.45 if idx == 0 else 0.7), 10 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 5, 0.9 if idx == 0 else 0.38))
    elif slug == "data":
        base, x0, x3 = by + bh * 0.82, bx + bw * 0.1, bx + bw * 0.9
        p1y, p2y, p3y = by + bh * 0.62, by + bh * 0.44, by + bh * 0.22
        midy = by + bh * 0.52
        shapes.append(pg([(x0, base), (x0, p1y), (cx - bw * 0.12, p2y), (cx + bw * 0.14, midy), (x3, p3y), (x3, base)], pal["accent"], "none", 0, 0.18))
        shapes.append(pl([(x0, p1y), (cx - bw * 0.12, p2y), (cx + bw * 0.14, midy), (x3, p3y)], pal["accent"], 5 * s, 0.95))
        shapes.append(cr(x3, p3y, 10 * s, gold, pal["surfaceBg"], 3 * s, 1))
        shapes.append(ln(x0, base, x3, base, pal["ink"], 2.5 * s, 0.45))
    elif slug == "statistics":
        rad = u * 0.36
        circ, sw = 2 * math.pi * rad, rad * 0.34
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{sw:.1f}"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.46:.1f} {circ:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.28:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.49:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(cr(cx, cy, rad * 0.36, gold, "none", 0, 0.85))
    elif slug == "analytical":
        w0, gap, sx = bw * 0.16, bw * 0.05, bx + bw * 0.1
        blocks = [(by + bh * 0.46, bh * 0.36, pal["secondary"]), (by + bh * 0.26, bh * 0.2, "#059669"), (by + bh * 0.26, bh * 0.12, "#DC2626"), (by + bh * 0.38, bh * 0.44, pal["accent"])]
        for i, (ry, rh, col) in enumerate(blocks):
            rx = sx + i * (w0 + gap)
            shapes.append(rc(rx, ry, w0, rh, col, "none", 0, 8, 0.92))
            if i < 3:
                shapes.append(ln(rx + w0, ry, rx + w0 + gap, ry, pal["hairline"], 2, 0.8, "4 4"))
    elif slug == "facts":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.12, bw * 0.8, bh * 0.76, pal["surfaceBg"], pal["secondary"], 2.2, 14, 0.95))
        for f in (0.32, 0.52, 0.72):
            ry = by + bh * f
            shapes.append(cr(bx + bw * 0.22, ry, 11 * s, "#059669", "none", 0, 0.95))
            shapes.append(ln(bx + bw * 0.32, ry, bx + bw * 0.8, ry, pal["inkStrong"], 5 * s, 0.55))
    elif slug == "myth-vs-fact":
        cw, ch = bw * 0.38, bh * 0.6
        ty = cy - ch * 0.5
        shapes.append(rc(bx + bw * 0.08, ty, cw, ch, "#DC2626", "none", 0, 12, 0.18))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.42, cy, "#DC2626", 6 * s, 0.88))
        shapes.append(ln(cx - 10 * s, by + bh * 0.82, cx + 14 * s, by + bh * 0.18, pal["inkStrong"], 5 * s, 0.75))
        shapes.append(rc(bx + bw * 0.54, ty, cw, ch, "#059669", "none", 0, 12, 0.92))
        shapes.append(pl([(bx + bw * 0.64, cy), (bx + bw * 0.71, cy + 12 * s), (bx + bw * 0.83, cy - 14 * s)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "fact-check":
        r, vy = min(bw * 0.36, bh * 0.56), by + bh * 0.76
        shapes.append(f'<path d="M{cx - r:.1f} {vy:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {vy:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{18*s:.1f}" stroke-linecap="round"/>')
        shapes.append(f'<path d="M{cx + r*0.28:.1f} {vy - r*0.95:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {vy:.1f}" fill="none" stroke="#059669" stroke-width="{18*s:.1f}" stroke-linecap="round"/>')
        shapes.append(ln(cx, vy, cx + r * 0.66, vy - r * 0.62, pal["accent"], 6 * s, 0.96))
        shapes.append(cr(cx, vy, 12 * s, pal["inkStrong"], pal["surfaceBg"], 3 * s, 1))
    elif slug == "one-number-decoded":
        rx = bx + bw * 0.28
        shapes.append(cr(rx, cy, u * 0.32, pal["accent"], "none", 0, 0.16))
        shapes.append(cr(rx, cy, u * 0.18, pal["accent"], "none", 0, 0.95))
        shapes.append(pl([(rx + u * 0.18, cy), (cx + bw * 0.04, cy - bh * 0.2), (bx + bw * 0.88, cy - bh * 0.2)], "#059669", 4.5 * s, 0.85))
        shapes.append(pl([(rx + u * 0.18, cy), (cx + bw * 0.04, cy + bh * 0.2), (bx + bw * 0.88, cy + bh * 0.2)], "#DC2626", 4.5 * s, 0.85))
        shapes.append(rc(cx + bw * 0.14, cy - bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal["surfaceBg"], "#059669", 2, 8, 0.95))
        shapes.append(rc(cx + bw * 0.14, cy + bh * 0.2 - 14 * s, bw * 0.28, 28 * s, pal["surfaceBg"], "#DC2626", 2, 8, 0.95))
    elif slug == "paradox":
        dx, dy = bw * 0.34, bh * 0.28
        shapes.append(pg([(cx, cy), (cx - dx, cy - dy), (cx - dx, cy + dy)], pal["accent"], "none", 0, 0.85))
        shapes.append(pg([(cx, cy), (cx + dx, cy - dy), (cx + dx, cy + dy)], pal["secondary"], "none", 0, 0.85))
        shapes.append(cr(cx, cy, 12 * s, pal["surfaceBg"], pal["inkStrong"], 3 * s, 1))
    elif slug == "ranking-top-n":
        for idx, wf in enumerate((0.82, 0.66, 0.5, 0.34)):
            py, rw = by + bh * (0.14 + idx * 0.2), bw * 0.74 * wf
            shapes.append(rc(bx + bw * 0.18, py, rw, 18 * s, pal["accent"] if idx == 0 else (pal["secondary"] if idx == 1 else pal["surfaceBorder"]), "none", 0, 9, 0.96 if idx == 0 else 0.82))
            shapes.append(cr(bx + bw * 0.11, py + 9 * s, 8 * s, gold if idx == 0 else pal["muted"], "none", 0, 1.0 if idx == 0 else 0.5))
    elif slug == "comparison":
        cw, gap = bw * 0.24, bw * 0.05
        sx = cx - (cw * 3 + gap * 2) * 0.5
        for i in range(3):
            px, win = sx + i * (cw + gap), i == 1
            shapes.append(rc(px, by + bh * 0.14, cw, bh * 0.72, pal["accent"] if win else pal["surfaceBg"], pal["accent"] if win else pal["surfaceBorder"], 2, 12, 0.95))
            shapes.append(rc(px + 12 * s, by + bh * 0.24, cw - 24 * s, 10 * s, "#FFFFFF" if win else pal["secondary"], "none", 0, 5, 0.85))
            shapes.append(rc(px + 12 * s, by + bh * 0.44, cw - 24 * s, 8 * s, "#FFFFFF" if win else pal["hairline"], "none", 0, 4, 0.7))
    elif slug == "timeline":
        shapes.append(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal["accent"], 4 * s, 0.85))
        for idx, yf in enumerate((0.2, 0.45, 0.7)):
            ny, left, rw = by + bh * yf, idx % 2 == 0, bw * 0.34
            rx = cx - rw - 16 * s if left else cx + 16 * s
            shapes.append(ln(cx, ny, cx - 16 * s if left else cx + 16 * s, ny, pal["secondary"], 2.5 * s, 0.7))
            shapes.append(rc(rx, ny - 14 * s, rw, 28 * s, pal["accent"] if idx == 2 else pal["surfaceBg"], pal["surfaceBorder"], 1.5, 8, 0.95))
            shapes.append(cr(cx, ny, 9 * s, gold if idx == 2 else pal["accent"], pal["surfaceBg"], 2.5 * s, 1))
    elif slug == "before-after":
        cw = bw * 0.34
        for i in range(3):
            shapes.append(rc(bx + bw * 0.08, by + bh * (0.18 + i * 0.22), cw * (0.7 + (i % 2) * 0.25), 18 * s, "none", pal["muted"], 2, 6, 0.8))
        shapes.append(ln(cx, by + bh * 0.1, cx, by + bh * 0.9, pal["inkStrong"], 3 * s, 0.45, "6 6"))
        shapes.append(rc(bx + bw * 0.58, by + bh * 0.18, cw, bh * 0.64, pal["accent"], "none", 0, 14, 0.94))
    elif slug == "then-vs-now":
        x1, x2 = bx + bw * 0.16, bx + bw * 0.84
        shapes.append(ln(x1, by + bh * 0.16, x1, by + bh * 0.84, pal["hairline"], 2.5, 0.9))
        shapes.append(ln(x2, by + bh * 0.16, x2, by + bh * 0.84, pal["accent"], 3, 0.85))
        shapes.append(ln(x1, by + bh * 0.7, x2, by + bh * 0.26, pal["accent"], 5.5 * s, 0.96))
        shapes.append(ln(x1, by + bh * 0.32, x2, by + bh * 0.66, pal["secondary"], 4 * s, 0.7, "7 5"))
        shapes.append(cr(x2, by + bh * 0.26, 10 * s, gold, "#FFFFFF", 2, 1))
    elif slug == "roadmap":
        finish_x = bx + bw * 0.84
        shapes.append(ln(finish_x, by + bh * 0.12, finish_x, by + bh * 0.88, gold, 3 * s, 0.9, "5 5"))
        for i, (xf, wf, col) in enumerate(((0.1, 0.32, pal["secondary"]), (0.28, 0.36, pal["accent"]), (0.46, 0.38, gold))):
            shapes.append(rc(bx + bw * xf, by + bh * (0.2 + i * 0.24), bw * wf, 22 * s, col, "none", 0, 11, 0.92))
    elif slug == "state-of-play":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.14, bw * 0.8, bh * 0.72, pal["surfaceBg"], pal["secondary"], 2.2, 14, 0.95))
        shapes.append(cr(bx + bw * 0.2, by + bh * 0.28, 9 * s, "#059669", "none", 0, 1))
        shapes.append(rc(bx + bw * 0.28, by + bh * 0.23, bw * 0.26, 10 * s, pal["accent"], "none", 0, 5, 0.9))
        for idx, f in enumerate((0.46, 0.62, 0.76)):
            fw = bw * (0.58 - idx * 0.14)
            shapes.append(rc(bx + bw * 0.18, by + bh * f, bw * 0.62, 10 * s, pal["surfaceBorder"], "none", 0, 5, 0.8))
            shapes.append(rc(bx + bw * 0.18, by + bh * f, fw, 10 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 5, 0.92))
    elif slug == "insights":
        water_y = by + bh * 0.38
        shapes.append(ln(bx + bw * 0.08, water_y, bx + bw * 0.92, water_y, pal["secondary"], 2.5 * s, 0.65, "7 5"))
        shapes.append(pg([(cx, by + bh * 0.14), (cx + bw * 0.12, water_y), (cx - bw * 0.12, water_y)], pal["secondary"], "none", 0, 0.88))
        shapes.append(pg([(cx - bw * 0.16, water_y + 6 * s), (cx + bw * 0.16, water_y + 6 * s), (cx + bw * 0.3, by + bh * 0.86), (cx - bw * 0.3, by + bh * 0.86)], pal["accent"], "none", 0, 0.9))
    elif slug == "why-it-matters":
        lx = bx + bw * 0.2
        shapes.append(rc(lx - 20 * s, cy - 20 * s, 40 * s, 40 * s, pal["accent"], "none", 0, 10, 0.95))
        for idx, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx + 24 * s, cy, bx + bw * 0.76, ty, pal["secondary"], 3.5 * s, 0.7))
            shapes.append(cr(bx + bw * 0.8, ty, 13 * s, gold if idx == 1 else pal["secondary"], pal["surfaceBg"], 2, 0.96))
    elif slug == "winners-losers":
        yl, yr = cy - 24 * s, cy + 24 * s
        shapes.append(pg([(cx, cy + 4 * s), (cx - 22 * s, cy + 40 * s), (cx + 22 * s, cy + 40 * s)], pal["inkStrong"], "none", 0, 0.65))
        shapes.append(ln(bx + bw * 0.14, yl, bx + bw * 0.86, yr, pal["inkStrong"], 5 * s, 0.85))
        shapes.append(rc(bx + bw * 0.14, yl - 44 * s, bw * 0.2, 34 * s, "#059669", "none", 0, 8, 0.94))
        shapes.append(rc(bx + bw * 0.66, yr - 36 * s, bw * 0.2, 26 * s, "#DC2626", "none", 0, 8, 0.82))
    elif slug == "case-study":
        fx, fy, fw, fh = cx - bw * 0.34, cy - bh * 0.38, bw * 0.68, bh * 0.76
        shapes.append(rc(fx, fy, fw, fh, pal["surfaceBg"], pal["accent"], 2.5, 14, 0.95))
        shapes.append(rc(fx + fw - 38 * s, fy - 6 * s, 22 * s, 44 * s, pal["accent"], "none", 0, 5, 0.95))
        for f in (0.3, 0.5, 0.7):
            shapes.append(cr(fx - 4 * s, fy + fh * f, 7 * s, pal["surfaceBg"], pal["accent"], 2.5, 1))
        shapes.append(ln(fx + 26 * s, fy + fh * 0.36, fx + fw * 0.76, fy + fh * 0.36, pal["inkStrong"], 5 * s, 0.7))
        shapes.append(ln(fx + 26 * s, fy + fh * 0.58, fx + fw * 0.62, fy + fh * 0.58, pal["ink"], 4 * s, 0.35))
    elif slug == "profile":
        lw, lh, px = bw * 0.32, bh * 0.72, bx + bw * 0.1
        py = cy - lh * 0.5
        shapes.append(rc(px, py, lw, lh, pal["accent"], "none", 0, 14, 0.92))
        shapes.append(cr(px + lw * 0.5, py + lh * 0.36, u * 0.12, "#FFFFFF", "none", 0, 0.95))
        shapes.append(f'<path d="M{px + lw*0.22:.1f} {py + lh*0.78:.1f} A{lw*0.28:.1f} {lh*0.22:.1f} 0 0 1 {px + lw*0.78:.1f} {py + lh*0.78:.1f} Z" fill="#FFFFFF" fill-opacity="0.88"/>')
        for i, f in enumerate((0.34, 0.5, 0.66)):
            shapes.append(ln(bx + bw * 0.48, by + bh * f, bx + bw * (0.88 if i == 0 else 0.76), by + bh * f, pal["inkStrong"] if i == 0 else pal["hairline"], 6 * s if i == 0 else 4 * s, 0.8 if i == 0 else 0.9))
    elif slug == "quote":
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.16, 10 * s, bh * 0.68, pal["accent"], "none", 0, 5, 0.95))
        for idx, f in enumerate((0.32, 0.48, 0.64)):
            shapes.append(ln(bx + bw * 0.2, by + bh * f, bx + bw * (0.86 - idx * 0.14), by + bh * f, gold if idx == 2 else pal["inkStrong"], 4 * s if idx == 2 else 6 * s, 0.9 if idx == 2 else 0.72))
        shapes.append(gl("”", bx + bw * 0.84, by + bh * 0.84, u * 0.44, pal["accent"], 0.75, True))
    elif slug == "counterpoint":
        for f in (0.2, 0.4, 0.76):
            shapes.append(rc(bx + bw * 0.1, by + bh * f, bw * 0.68, 16 * s, pal["surfaceBg"], pal["surfaceBorder"], 1.5, 8, 0.8))
        shapes.append(rc(bx + bw * 0.22, by + bh * 0.52, bw * 0.7, 26 * s, pal["accent"], "none", 0, 12, 0.96))
    elif slug == "deep-dive":
        gx = bx + bw * 0.16
        shapes.append(ln(gx, by + bh * 0.12, gx, by + bh * 0.88, pal["accent"], 3 * s, 0.85))
        for i, f in enumerate((0.18, 0.38, 0.58, 0.78)):
            y0 = by + bh * f
            shapes.append(ln(gx - 8 * s, y0, gx + 8 * s, y0, pal["accent"], 2.5 * s, 0.9))
            shapes.append(rc(gx + 22 * s, y0 - 11 * s, bw * (0.64 - i * 0.08), 22 * s, pal["accent"], "none", 0, 8, 0.24 + i * 0.24))
    elif slug == "policy-primer":
        cw, ch = bw * 0.66, bh * 0.78
        fx, fy = cx - cw * 0.5, cy - ch * 0.5
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["accent"], 2.2, 12, 0.96))
        for f in (0.28, 0.44):
            shapes.append(ln(fx + 22 * s, fy + ch * f, fx + cw - 22 * s, fy + ch * f, pal["inkStrong"], 4 * s, 0.55))
        shapes.append(cr(fx + cw * 0.72, fy + ch * 0.72, 22 * s, gold, pal["surfaceBg"], 2.5, 0.95))
        shapes.append(ln(fx + 22 * s, fy + ch * 0.74, fx + cw * 0.48, fy + ch * 0.74, pal["secondary"], 4 * s, 0.8))
    elif slug == "budget-breakdown":
        rx, rw = bx + bw * 0.08, bw * 0.84
        cur = rx
        for f, col in zip((0.42, 0.26, 0.18, 0.14), (pal["accent"], pal["secondary"], gold, pal["muted"])):
            seg = max(8.0, rw * f - 4 * s)
            shapes.append(rc(cur, by + bh * 0.24, seg, 34 * s, col, "none", 0, 8, 0.94))
            cur += rw * f
        for f in (0.58, 0.74):
            shapes.append(ln(rx, by + bh * f, rx + rw, by + bh * f, pal["hairline"], 2, 0.9))
    elif slug == "cost-of-x":
        cw, ch = bw * 0.56, bh * 0.78
        fx, fy = cx - cw * 0.5, cy - ch * 0.5
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.96))
        for f in (0.26, 0.44):
            shapes.append(ln(fx + 18 * s, fy + ch * f, fx + cw * 0.56, fy + ch * f, pal["ink"], 3.5 * s, 0.4))
            shapes.append(ln(fx + cw * 0.68, fy + ch * f, fx + cw - 18 * s, fy + ch * f, pal["secondary"], 4 * s, 0.7))
        shapes.append(ln(fx + 18 * s, fy + ch * 0.62, fx + cw - 18 * s, fy + ch * 0.62, pal["hairline"], 1.5, 0.9, "5 4"))
        shapes.append(rc(fx + 18 * s, fy + ch * 0.72, cw - 36 * s, 16 * s, pal["accent"], "none", 0, 6, 0.94))
    elif slug == "checklist":
        for idx, f in enumerate((0.18, 0.44, 0.7)):
            py = by + bh * f
            shapes.append(rc(bx + bw * 0.12, py, bw * 0.76, bh * 0.18, pal["surfaceBg"], pal["secondary"] if idx < 2 else pal["surfaceBorder"], 2, 10, 0.95))
            shapes.append(cr(bx + bw * 0.2, py + bh * 0.09, 10 * s, pal["secondary"] if idx < 2 else "none", pal["secondary"], 2, 0.95 if idx < 2 else 1.0))
            shapes.append(ln(bx + bw * 0.28, py + bh * 0.09, bx + bw * 0.8, py + bh * 0.09, pal["inkStrong"], 4 * s, 0.65 if idx < 2 else 0.28))
    elif slug == "map":
        gr = u * 0.36
        shapes.append(cr(cx, cy, gr, pal["surfaceBg"], pal["secondary"], 2.5, 0.95))
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{gr*0.48:.1f}" ry="{gr:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{gr:.1f}" ry="{gr*0.42:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        shapes.append(cr(cx + gr * 0.32, cy - gr * 0.22, 14 * s, pal["accent"], "none", 0, 0.22))
        shapes.append(cr(cx + gr * 0.32, cy - gr * 0.22, 8 * s, pal["accent"], "#FFFFFF", 2, 1))
    elif slug == "quiz":
        shapes.append(rc(bx + bw * 0.2, by + bh * 0.14, bw * 0.64, bh * 0.66, pal["secondary"], "none", 0, 14, 0.28))
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.2, bw * 0.64, bh * 0.66, pal["accent"], "none", 0, 14, 0.96))
        shapes.append(gl("?", bx + bw * 0.46, cy + 28 * s, u * 0.46, "#FFFFFF", 0.96))
    else:
        shapes.append(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal["surfaceBg"], pal["accent"], 2.4, 14, 0.94))
        shapes.append(cr(cx, cy, u * 0.2, pal["accent"], "none", 0, 0.88))
    return shapes


def _render_monograph_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        for i, f in enumerate((0.86, 0.58, 0.32)):
            w0, h0 = bw * f, bh * f
            shapes.append(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, pal["accent"] if i == 2 else "none", pal["secondary"] if i == 0 else pal["accent"], 2.5, 16 - i * 4, 0.95 if i == 2 else 0.45 + i * 0.22))
    elif slug == "what-is-this":
        d = u * 0.24
        shapes.append(cr(cx, cy, u * 0.38, "none", pal["secondary"], 2, 0.5))
        shapes.append(ln(cx - u * 0.45, cy, cx + u * 0.45, cy, pal["secondary"], 1.5, 0.55))
        shapes.append(ln(cx, cy - u * 0.45, cx, cy + u * 0.45, pal["secondary"], 1.5, 0.55))
        shapes.append(pg([(cx, cy - d), (cx + d, cy), (cx, cy + d), (cx - d, cy)], pal["accent"], "#FFFFFF", 2, 0.96))
    elif slug == "how-it-works":
        r1, r2 = u * 0.24, u * 0.18
        shapes.append(cr(cx - r1 * 0.72, cy, r1, "none", pal["accent"], 8 * s, 0.92))
        shapes.append(cr(cx - r1 * 0.72, cy, r1 * 0.32, pal["accent"], "none", 0, 0.95))
        shapes.append(cr(cx + r1 * 0.86, cy + 8 * s, r2, "none", gold, 7 * s, 0.9))
        shapes.append(cr(cx + r1 * 0.86, cy + 8 * s, r2 * 0.32, gold, "none", 0, 0.95))
    elif slug == "simplified":
        r = u * 0.38
        pts = [(cx + math.cos((math.pi / 3) * i) * r, cy + math.sin((math.pi / 3) * i) * r) for i in range(6)]
        shapes.append(pg(pts, "none", pal["secondary"], 2.5, 0.55))
        shapes.append(cr(cx, cy, u * 0.16, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        shapes.append(cr(cx, cy - u * 0.1, u * 0.24, pal["accent"], gold, 3, 0.92))
        for i in range(3):
            shapes.append(rc(cx - bw * 0.24 + i * bw * 0.19, cy + u * 0.18, bw * 0.1, 28 * s, gold if i == 1 else pal["secondary"], "none", 0, 4, 0.9))
    elif slug == "glossary":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.14, bw * 0.38, bh * 0.72, pal["accent"], "none", 0, 12, 0.95))
        shapes.append(gl("Aa", bx + bw * 0.33, cy + 14 * s, u * 0.34, "#FFFFFF", 0.98, True))
        for i in range(3):
            shapes.append(rc(bx + bw * 0.58, by + bh * (0.18 + i * 0.24), bw * 0.28, 16 * s, gold if i == 0 else pal["secondary"], "none", 0, 6, 0.85))
    elif slug == "faq":
        s0 = u * 0.48
        shapes.append(rc(cx - s0 - 12 * s, cy - s0 * 0.5, s0, s0, "none", pal["secondary"], 3, 14, 0.88))
        shapes.append(gl("?", cx - s0 * 0.5 - 12 * s, cy + s0 * 0.22, s0 * 0.62, gold, 0.98))
        shapes.append(rc(cx + 12 * s, cy - s0 * 0.5, s0, s0, pal["accent"], "none", 0, 14, 0.95))
        shapes.append(pl([(cx + s0 * 0.32, cy), (cx + s0 * 0.52, cy + 14 * s), (cx + s0 * 0.82, cy - 16 * s)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "cheat-sheet":
        g, w0, h0 = 8 * s, bw * 0.76, bh * 0.76
        sx, sy = cx - w0 * 0.5, cy - h0 * 0.5
        shapes.append(rc(sx, sy, w0 * 0.56 - g, h0 * 0.52 - g, pal["accent"], "none", 0, 10, 0.95))
        shapes.append(rc(sx + w0 * 0.56, sy, w0 * 0.44, h0 * 0.52 - g, gold, "none", 0, 10, 0.88))
        shapes.append(rc(sx, sy + h0 * 0.52, w0 * 0.36 - g, h0 * 0.48, pal["secondary"], "none", 0, 10, 0.88))
        shapes.append(rc(sx + w0 * 0.36, sy + h0 * 0.52, w0 * 0.64, h0 * 0.48, pal["surfaceBg"], pal["surfaceBorder"], 2, 10, 0.92))
    elif slug == "data":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal["hairline"], 2, 0.8))
        for idx, f in enumerate((0.24, 0.44, 0.64, 0.82)):
            py, lw, rw = by + bh * f - 8 * s, bw * (0.28 + (idx % 2) * 0.1), bw * (0.36 - idx * 0.05)
            shapes.append(rc(cx - lw - 6 * s, py, lw, 14 * s, pal["secondary"], "none", 0, 7, 0.86))
            shapes.append(rc(cx + 6 * s, py, rw, 14 * s, pal["accent"], "none", 0, 7, 0.94))
    elif slug == "statistics":
        yb = by + bh * 0.78
        shapes.append(f'<path d="M{bx + bw*0.1:.1f} {yb:.1f} C{bx + bw*0.3:.1f} {yb:.1f} {cx - bw*0.14:.1f} {by + bh*0.18:.1f} {cx:.1f} {by + bh*0.18:.1f} C{cx + bw*0.14:.1f} {by + bh*0.18:.1f} {bx + bw*0.7:.1f} {yb:.1f} {bx + bw*0.9:.1f} {yb:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.28" stroke="{_e(pal["accent"])}" stroke-width="4"/>')
        shapes.append(ln(cx, by + bh * 0.14, cx, yb, gold, 3 * s, 0.95, "6 5"))
        shapes.append(ln(bx + bw * 0.08, yb, bx + bw * 0.92, yb, pal["secondary"], 2.5 * s, 0.8))
    elif slug == "analytical":
        cell = u * 0.23
        g = cell * 0.22
        sx, sy = cx - (cell * 3 + g * 2) * 0.5, cy - (cell * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                diag = r == c0
                shapes.append(rc(sx + c0 * (cell + g), sy + r * (cell + g), cell, cell, pal["accent"] if diag else pal["secondary"], "none", 0, 8, 0.96 if diag else 0.28))
    elif slug == "facts":
        r = u * 0.34
        pts = [(cx + math.cos((math.pi / 3) * i - math.pi / 6) * r, cy + math.sin((math.pi / 3) * i - math.pi / 6) * r) for i in range(6)]
        shapes.append(ln(bx + bw * 0.06, cy, cx - r * 1.15, cy, gold, 3, 0.7))
        shapes.append(ln(cx + r * 1.15, cy, bx + bw * 0.94, cy, gold, 3, 0.7))
        shapes.append(pg(pts, pal["secondary"], "#FFFFFF", 2.5, 0.95))
        shapes.append(pl([(cx - r * 0.36, cy), (cx - r * 0.06, cy + r * 0.28), (cx + r * 0.4, cy - r * 0.28)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "myth-vs-fact":
        shapes.append(rc(cx - bw * 0.34, by + bh * 0.16, bw * 0.68, bh * 0.24, "#DC2626", "none", 0, 10, 0.32))
        shapes.append(ln(cx - bw * 0.28, by + bh * 0.28, cx + bw * 0.28, by + bh * 0.28, "#DC2626", 6 * s, 0.9))
        shapes.append(rc(cx - bw * 0.38, by + bh * 0.52, bw * 0.76, bh * 0.32, "#059669", "none", 0, 12, 0.95))
        shapes.append(pl([(cx - 22 * s, by + bh * 0.68), (cx - 4 * s, by + bh * 0.76), (cx + 26 * s, by + bh * 0.6)], "#FFFFFF", 6 * s, 0.98))
    elif slug == "fact-check":
        shapes.append(pg([(cx - bw * 0.08, by + bh * 0.14), (cx + bw * 0.08, by + bh * 0.14), (cx + bw * 0.36, by + bh * 0.78), (cx - bw * 0.36, by + bh * 0.78)], gold, "none", 0, 0.22))
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.64, bw * 0.72, 24 * s, pal["accent"], "none", 0, 12, 0.95))
        shapes.append(cr(cx, by + bh * 0.16, 12 * s, gold, "none", 0, 1))
    elif slug == "one-number-decoded":
        for i in range(3):
            w0, py = bw * 0.58, by + bh * (0.16 + i * 0.24)
            shapes.append(rc(cx - w0 * 0.5 + (i - 1) * 14 * s, py, w0, bh * 0.18, pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold), "none", 0, 10, 0.94))
    elif slug == "paradox":
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.18, bx + bw * 0.82, by + bh * 0.82, pal["accent"], 8 * s, 0.92))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.82, bx + bw * 0.82, by + bh * 0.18, pal["secondary"], 8 * s, 0.92))
        d = 18 * s
        shapes.append(pg([(cx, cy - d), (cx + d, cy), (cx, cy + d), (cx - d, cy)], gold, "#FFFFFF", 2.5, 1))
    elif slug == "ranking-top-n":
        for idx, f in enumerate((0.24, 0.44, 0.64, 0.84)):
            rx, ry = bx + bw * (0.1 + idx * 0.19), by + bh * (0.86 - f * 0.72)
            shapes.append(rc(rx, ry, bw * 0.16, by + bh * 0.86 - ry, pal["accent"] if idx == 3 else pal["secondary"], "none", 0, 8, 0.98 if idx == 3 else 0.45 + idx * 0.15))
        shapes.append(cr(bx + bw * 0.75, by + bh * 0.16, 11 * s, gold, "none", 0, 1))
    elif slug == "comparison":
        for i, f in enumerate((0.24, 0.5, 0.76)):
            py = by + bh * f
            shapes.append(rc(bx + bw * 0.12, py - 14 * s, bw * (0.68 - i * 0.14), 11 * s, pal["accent"], "none", 0, 5, 0.94))
            shapes.append(rc(bx + bw * 0.12, py + 2 * s, bw * (0.42 + i * 0.14), 11 * s, pal["secondary"], "none", 0, 5, 0.88))
    elif slug == "timeline":
        for i in range(4):
            px, py = bx + bw * (0.1 + i * 0.21), by + bh * (0.14 + i * 0.18)
            shapes.append(rc(px, py, bw * 0.22, 24 * s, gold if i == 3 else (pal["secondary"] if i == 0 else pal["accent"]), "none", 0, 8, 0.95))
            if i < 3:
                shapes.append(ln(px + bw * 0.11, py + 24 * s, px + bw * 0.11, py + bh * 0.18 + 12 * s, pal["hairline"], 2.5, 0.85))
    elif slug == "before-after":
        y_top, y_bot = by + bh * 0.26, by + bh * 0.62
        for i in range(3):
            shapes.append(rc(bx + bw * (0.12 + i * 0.27), y_top, bw * 0.21, 24 * s, "none", pal["secondary"], 2.5, 8, 0.78))
        shapes.append(rc(bx + bw * 0.12, y_bot, bw * 0.76, 30 * s, pal["accent"], "none", 0, 12, 0.96))
    elif slug == "then-vs-now":
        shapes.append(rc(cx - u * 0.4, cy - u * 0.4, u * 0.8, u * 0.8, "none", pal["accent"], 4, 18, 0.92))
        shapes.append(rc(cx - u * 0.26, cy - u * 0.26, u * 0.52, u * 0.52, "none", pal["secondary"], 3, 12, 0.68))
        shapes.append(rc(cx - u * 0.12, cy - u * 0.12, u * 0.24, u * 0.24, gold, "none", 0, 8, 0.96))
    elif slug == "roadmap":
        for i in range(3):
            px, py = bx + bw * (0.2 + i * 0.22), by + bh * (0.68 - i * 0.2)
            shapes.append(pl([(px - 18 * s, py - 14 * s), (px + 12 * s, py), (px - 18 * s, py + 14 * s)], gold if i == 2 else pal["accent"], 6 * s, 0.55 + i * 0.2))
        shapes.append(cr(bx + bw * 0.82, by + bh * 0.22, 16 * s, gold, "#FFFFFF", 2.5, 1))
    elif slug == "state-of-play":
        shapes.append(ln(bx + bw * 0.08, cy, bx + bw * 0.92, cy, pal["secondary"], 4 * s, 0.55))
        shapes.append(rc(bx + bw * 0.12, cy - 12 * s, bw * 0.36, 24 * s, pal["accent"], "none", 0, 8, 0.94))
        shapes.append(ln(cx + bw * 0.06, by + bh * 0.14, cx + bw * 0.06, by + bh * 0.86, gold, 5 * s, 0.96))
        shapes.append(cr(cx + bw * 0.06, cy, 14 * s, gold, "#FFFFFF", 3 * s, 1))
    elif slug == "insights":
        lx = cx - bw * 0.06
        for yf in (0.22, 0.5, 0.78):
            shapes.append(ln(bx + bw * 0.1, by + bh * yf, lx, cy, pal["secondary"], 3.5 * s, 0.7))
        shapes.append(cr(lx, cy, u * 0.2, pal["accent"], gold, 3, 0.92))
        shapes.append(ln(lx + u * 0.2, cy, bx + bw * 0.9, cy, gold, 6 * s, 0.98))
    elif slug == "why-it-matters":
        for idx, f in enumerate((0.82, 0.54)):
            shapes.append(rc(cx - u * f * 0.45, cy - u * f * 0.45, u * f * 0.9, u * f * 0.9, "none", pal["secondary"] if idx == 0 else pal["accent"], 3, 14, 0.55 + idx * 0.3))
        shapes.append(cr(cx, cy, u * 0.16, gold, "none", 0, 0.98))
    elif slug == "winners-losers":
        shapes.append(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal["hairline"], 2.5, 0.85))
        for i, xf in enumerate((0.22, 0.38)):
            h0 = bh * (0.36 - i * 0.1)
            shapes.append(rc(bx + bw * xf, cy - h0, bw * 0.11, h0, "#059669", "none", 0, 6, 0.94))
        for i, xf in enumerate((0.54, 0.7)):
            h0 = bh * (0.24 + i * 0.12)
            shapes.append(rc(bx + bw * xf, cy, bw * 0.11, h0, "#DC2626", "none", 0, 6, 0.88))
    elif slug == "case-study":
        cell = u * 0.24
        g = cell * 0.24
        sx, sy = cx - (cell * 3 + g * 2) * 0.5, cy - (cell * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                hit = r == 1 and c0 == 1
                shapes.append(rc(sx + c0 * (cell + g), sy + r * (cell + g), cell, cell, gold if hit else pal["surfaceBg"], gold if hit else pal["secondary"], 2, 8, 1.0 if hit else 0.35))
    elif slug == "profile":
        r = u * 0.34
        shapes.append(f'<path d="M{cx - r:.1f} {cy - r*0.8:.1f} L{cx + r:.1f} {cy - r*0.8:.1f} L{cx + r:.1f} {cy + r*0.12:.1f} Q{cx:.1f} {cy + r*1.05:.1f} {cx - r:.1f} {cy + r*0.12:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.92" stroke="{_e(gold)}" stroke-width="2.5"/>')
        shapes.append(cr(cx, cy - r * 0.12, r * 0.32, gold, "none", 0, 0.96))
    elif slug == "quote":
        w0, h0 = bw * 0.72, bh * 0.72
        shapes.append(rc(cx - w0 * 0.5, cy - h0 * 0.5, w0, h0, "none", gold, 2.5, 10, 0.78))
        shapes.append(gl("“", cx - w0 * 0.28, cy + u * 0.08, u * 0.6, gold, 0.96, True))
        shapes.append(ln(cx - w0 * 0.1, cy - 8 * s, cx + w0 * 0.32, cy - 8 * s, "#FFFFFF", 5 * s, 0.85))
        shapes.append(ln(cx - w0 * 0.1, cy + 16 * s, cx + w0 * 0.22, cy + 16 * s, pal["accent"], 5 * s, 0.95))
    elif slug == "counterpoint":
        shapes.append(rc(bx + bw * 0.12, cy - bh * 0.26, bw * 0.36, bh * 0.52, pal["secondary"], "none", 0, 12, 0.45))
        shapes.append(pg([(bx + bw * 0.86, cy - bh * 0.3), (bx + bw * 0.86, cy + bh * 0.3), (bx + bw * 0.36, cy)], pal["accent"], gold, 2.5, 0.96))
    elif slug == "deep-dive":
        for i in range(4):
            w0, h0 = bw * (0.8 - i * 0.16), bh * 0.16
            shapes.append(rc(cx - w0 * 0.5, by + bh * (0.14 + i * 0.2), w0, h0, pal["accent"], "none", 0, 10, 0.32 + i * 0.22))
    elif slug == "policy-primer":
        cw = bw * 0.72
        fx = cx - cw * 0.5
        shapes.append(f'<path d="M{fx:.1f} {by + bh*0.38:.1f} A{cw*0.5:.1f} {bh*0.28:.1f} 0 0 1 {fx + cw:.1f} {by + bh*0.38:.1f} Z" fill="{_e(gold)}" fill-opacity="0.88"/>')
        for xf in (0.1, 0.34, 0.58, 0.82):
            shapes.append(rc(fx + cw * xf, by + bh * 0.42, cw * 0.09, bh * 0.36, pal["accent"], "none", 0, 4, 0.92))
        shapes.append(rc(fx, by + bh * 0.8, cw, 14 * s, pal["secondary"], "none", 0, 5, 0.9))
    elif slug == "budget-breakdown":
        r = u * 0.36
        circ = 2 * math.pi * r
        sw = r * 0.42
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.44:.1f} {circ:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.28:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.45:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(gold)}" stroke-width="{sw:.1f}" stroke-dasharray="{circ*0.24:.1f} {circ:.1f}" stroke-dashoffset="{-circ*0.74:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
    elif slug == "cost-of-x":
        w_line = by + bh * 0.42
        shapes.append(rc(cx - bw * 0.16, by + bh * 0.14, bw * 0.32, bh * 0.22, gold, "none", 0, 8, 0.96))
        shapes.append(ln(bx + bw * 0.1, w_line, bx + bw * 0.9, w_line, pal["secondary"], 2.5 * s, 0.75, "7 5"))
        for i, yf in enumerate((0.48, 0.68)):
            w0 = bw * (0.56 + i * 0.14)
            shapes.append(rc(cx - w0 * 0.5, by + bh * yf, w0, bh * 0.15, pal["accent"], "none", 0, 8, 0.72 + i * 0.2))
    elif slug == "checklist":
        sz, g = u * 0.34, 14 * s
        sx, sy = cx - (sz * 2 + g) * 0.5, cy - (sz * 2 + g) * 0.5
        for i in range(4):
            px, py, done = sx + (i % 2) * (sz + g), sy + (i // 2) * (sz + g), i < 3
            shapes.append(rc(px, py, sz, sz, pal["accent"] if done else "none", pal["accent"] if done else pal["secondary"], 3, 12, 0.94 if done else 0.85))
            if done:
                shapes.append(pl([(px + sz * 0.28, py + sz * 0.52), (px + sz * 0.44, py + sz * 0.68), (px + sz * 0.74, py + sz * 0.32)], "#FFFFFF", 4.5 * s, 0.98))
    elif slug == "map":
        gr = u * 0.15
        for idx, (hx, hy) in enumerate(((cx - gr * 1.8, cy), (cx, cy - gr * 1.05), (cx, cy + gr * 1.05), (cx + gr * 1.8, cy))):
            pts = [(hx + math.cos((math.pi / 3) * i) * gr, hy + math.sin((math.pi / 3) * i) * gr) for i in range(6)]
            shapes.append(pg(pts, pal["accent"] if idx == 1 else (gold if idx == 3 else pal["secondary"]), "#FFFFFF", 2, 0.98 if idx == 1 else 0.42))
    elif slug == "quiz":
        r = u * 0.38
        circ = 2 * math.pi * r
        for i in range(4):
            col = gold if i == 0 else (pal["accent"] if i % 2 == 1 else pal["secondary"])
            shapes.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(col)}" stroke-width="{16*s:.1f}" stroke-dasharray="{circ*0.21:.1f} {circ:.1f}" stroke-dashoffset="{-circ*i*0.25:.1f}" transform="rotate(-90 {cx:.1f} {cy:.1f})"/>')
        shapes.append(cr(cx, cy, r * 0.46, pal["accent"], "none", 0, 0.95))
        shapes.append(gl("?", cx, cy + r * 0.18, r * 0.56, "#FFFFFF", 0.98))
    else:
        shapes.append(cr(cx, cy, u * 0.34, "none", gold, 3, 0.8))
        shapes.append(cr(cx, cy, u * 0.18, pal["accent"], "none", 0, 0.95))
    return shapes


def _render_blueprint_keyword_art(slug: str, ctx: Dict[str, Any]) -> List[str]:
    cx, cy, bw, bh, bx, by, u, s, pal, gold = ctx["cx"], ctx["cy"], ctx["bw"], ctx["bh"], ctx["bx"], ctx["by"], ctx["u"], ctx["s"], ctx["pal"], ctx["gold"]
    rc, cr, ln, gl, pg, pl = ctx["rc"], ctx["cr"], ctx["ln"], ctx["gl"], ctx["pg"], ctx["pl"]
    shapes: List[str] = []
    if slug == "explainer":
        for i in range(3):
            rx, ry = bx + bw * (0.08 + i * 0.3), by + bh * (0.2 if i == 1 else 0.48)
            shapes.append(rc(rx, ry, bw * 0.24, bh * 0.32, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 2.2, 10, 0.95))
            if i < 2:
                shapes.append(ln(rx + bw * 0.24, ry + bh * 0.16, rx + bw * 0.3, by + bh * (0.36 if i == 0 else 0.64), pal["secondary"], 3 * s, 0.85))
    elif slug == "what-is-this":
        r = u * 0.32
        shapes.append(cr(cx - r * 0.48, cy, r, pal["accent"], pal["accent"], 2.5, 0.22))
        shapes.append(cr(cx - r * 0.48, cy, r * 0.52, pal["accent"], "none", 0, 0.92))
        shapes.append(f'<circle cx="{cx + r*0.52:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="2.5" stroke-dasharray="8 6"/>')
    elif slug == "how-it-works":
        cw, ch = bw * 0.24, bh * 0.26
        pts = [(bx + bw * 0.14, by + bh * 0.18), (bx + bw * 0.62, by + bh * 0.18), (bx + bw * 0.62, by + bh * 0.56), (bx + bw * 0.14, by + bh * 0.56)]
        shapes.append(pl([(pts[0][0] + cw, pts[0][1] + ch * 0.5), (pts[1][0], pts[1][1] + ch * 0.5), (pts[1][0] + cw * 0.5, pts[1][1] + ch), (pts[2][0] + cw * 0.5, pts[2][1]), (pts[3][0] + cw, pts[3][1] + ch * 0.5)], pal["accent"], 3.5 * s, 0.85))
        for i, (px, py) in enumerate(pts):
            shapes.append(rc(px, py, cw, ch, pal["accent"] if i == 2 else pal["surfaceBg"], pal["secondary"], 2, 8, 0.96))
    elif slug == "simplified":
        shapes.append(rc(bx + bw * 0.08, cy - 26 * s, bw * 0.26, 52 * s, pal["surfaceBg"], pal["muted"], 2, 8, 0.9))
        shapes.append(f'<path d="M{bx + bw*0.34:.1f} {cy:.1f} Q{cx:.1f} {by + bh*0.14:.1f} {bx + bw*0.78:.1f} {cy:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{4.5*s:.1f}"/>')
        shapes.append(cr(bx + bw * 0.82, cy, 22 * s, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, 24 * s, gold, "none", 0, 8, 0.92))
        for i, xf in enumerate((0.18, 0.44, 0.7)):
            shapes.append(rc(bx + bw * xf, by + bh * 0.34, bw * 0.12, bh * 0.44, pal["accent"] if i == 1 else pal["surfaceBg"], pal["secondary"], 2, 6, 0.95))
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.8, bw * 0.76, 12 * s, pal["secondary"], "none", 0, 4, 0.88))
    elif slug == "glossary":
        lx = bx + bw * 0.14
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx + 42 * s, cy, bx + bw * 0.54, ty, pal["secondary"], 2.5 * s, 0.75))
            shapes.append(rc(bx + bw * 0.54, ty - 14 * s, bw * 0.34, 28 * s, pal["surfaceBg"], pal["accent"] if i == 0 else pal["surfaceBorder"], 2, 8, 0.95))
        shapes.append(rc(lx - 14 * s, cy - 22 * s, 68 * s, 44 * s, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "faq":
        lx = bx + bw * 0.2
        for yf in (0.24, 0.5, 0.76):
            ty = by + bh * yf
            shapes.append(ln(lx + 24 * s, cy, bx + bw * 0.54, ty, pal["accent"], 2.5 * s, 0.7))
            shapes.append(rc(bx + bw * 0.54, ty - 12 * s, bw * 0.34, 24 * s, pal["surfaceBg"], pal["secondary"], 2, 10, 0.95))
        shapes.append(cr(lx, cy, 24 * s, pal["accent"], "none", 0, 0.96))
        shapes.append(gl("?", lx, cy + 10 * s, 26 * s, "#FFFFFF", 0.98))
    elif slug == "cheat-sheet":
        cols, rows = 3, 2
        cw, ch = (bw * 0.8 - 20 * s) / cols, (bh * 0.72 - 12 * s) / rows
        sx, sy = bx + bw * 0.1, by + bh * 0.18
        for r in range(rows):
            for c0 in range(cols):
                hit = r == 0 and c0 == 0
                shapes.append(rc(sx + c0 * (cw + 10 * s), sy + r * (ch + 12 * s), cw, ch, pal["accent"] if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.8, 10, 0.95))
    elif slug == "data":
        ax_x, ax_y = bx + bw * 0.16, by + bh * 0.82
        shapes.append(ln(ax_x, by + bh * 0.14, ax_x, ax_y, pal["inkStrong"], 2.5, 0.6))
        shapes.append(ln(ax_x, ax_y, bx + bw * 0.88, ax_y, pal["inkStrong"], 2.5, 0.6))
        for xf, yf, rad, col in ((0.32, 0.64, 12, pal["secondary"]), (0.48, 0.44, 16, pal["accent"]), (0.64, 0.56, 10, gold), (0.78, 0.28, 22, pal["accent"])):
            shapes.append(cr(bx + bw * xf, by + bh * yf, rad * s, col, pal["surfaceBg"], 2, 0.9))
    elif slug == "statistics":
        for r, yf in enumerate((0.24, 0.42, 0.6, 0.78)):
            py, active = by + bh * yf, 5 - (r % 3)
            shapes.append(ln(bx + bw * 0.12, py, bx + bw * 0.88, py, pal["hairline"], 2, 0.7))
            for i in range(6):
                shapes.append(cr(bx + bw * (0.22 + i * 0.11), py, 8 * s, (pal["accent"] if r == 0 else pal["secondary"]) if i < active else pal["surfaceBorder"], "none", 0, 0.94))
    elif slug == "analytical":
        sx1, sx2 = bx + bw * 0.1, bx + bw * 0.74
        shapes.append(ln(sx1, cy, sx2, cy, pal["accent"], 4 * s, 0.9))
        for xf in (0.26, 0.5):
            sx = bx + bw * xf
            shapes.append(ln(sx - 28 * s, by + bh * 0.2, sx, cy, pal["secondary"], 3 * s, 0.85))
            shapes.append(ln(sx - 28 * s, by + bh * 0.8, sx, cy, gold, 3 * s, 0.85))
        shapes.append(rc(sx2, cy - 22 * s, 44 * s, 44 * s, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "facts":
        for yf in (0.24, 0.5, 0.76):
            py = by + bh * yf
            shapes.append(rc(bx + bw * 0.1, py - 14 * s, bw * 0.8, 28 * s, pal["surfaceBg"], pal["secondary"], 1.8, 8, 0.95))
            shapes.append(cr(bx + bw * 0.18, py, 8 * s, "#059669", "none", 0, 1))
            shapes.append(ln(bx + bw * 0.26, py, bx + bw * 0.82, py, pal["ink"], 4 * s, 0.45))
    elif slug == "myth-vs-fact":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.36, pal["inkStrong"], 4 * s, 0.7))
        shapes.append(ln(cx, by + bh * 0.64, cx, by + bh * 0.88, pal["inkStrong"], 4 * s, 0.7))
        shapes.append(cr(bx + bw * 0.24, by + bh * 0.26, 12 * s, "#DC2626", "none", 0, 0.85))
        shapes.append(ln(bx + bw * 0.18, cy, bx + bw * 0.82, cy, "#059669", 6 * s, 0.96))
        shapes.append(pl([(bx + bw * 0.74, cy - 12 * s), (bx + bw * 0.84, cy), (bx + bw * 0.74, cy + 12 * s)], "#059669", 6 * s, 0.96))
    elif slug == "fact-check":
        shapes.append(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.34, 44 * s, pal["accent"], "none", 0, 10, 0.96))
        for yf in (0.24, 0.5, 0.76):
            py = by + bh * yf
            shapes.append(ln(bx + bw * 0.42, cy, bx + bw * 0.68, py, pal["secondary"], 2.5 * s, 0.75, "5 4"))
            shapes.append(rc(bx + bw * 0.68, py - 12 * s, bw * 0.2, 24 * s, pal["surfaceBg"], "#059669", 2, 6, 0.95))
    elif slug == "one-number-decoded":
        shapes.append(rc(bx + bw * 0.22, by + bh * 0.18, bw * 0.56, 30 * s, pal["accent"], "none", 0, 10, 0.96))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal["inkStrong"], 4 * s, 0.85))
        shapes.append(rc(bx + bw * 0.18, cy + bh * 0.16, bw * 0.3, 24 * s, "#059669", "none", 0, 8, 0.88))
        shapes.append(rc(bx + bw * 0.52, cy + bh * 0.16, bw * 0.3, 24 * s, pal["secondary"], "none", 0, 8, 0.88))
    elif slug == "paradox":
        shapes.append(ln(bx + bw * 0.1, cy, bx + bw * 0.9, cy, pal["inkStrong"], 3, 0.75))
        shapes.append(pg([(bx + bw * 0.2, cy), (bx + bw * 0.36, by + bh * 0.16), (bx + bw * 0.52, cy)], pal["accent"], "none", 0, 0.92))
        shapes.append(pg([(bx + bw * 0.48, cy), (bx + bw * 0.64, by + bh * 0.84), (bx + bw * 0.8, cy)], pal["secondary"], "none", 0, 0.92))
    elif slug == "ranking-top-n":
        for i, wf in enumerate((0.24, 0.44, 0.64, 0.84)):
            py, rw = by + bh * (0.14 + i * 0.19), bw * 0.78 * wf
            shapes.append(rc(cx - rw * 0.5, py, rw, 20 * s, gold if i == 0 else (pal["accent"] if i == 1 else pal["secondary"]), "none", 0, 8, 0.96 if i < 2 else 0.72 - i * 0.1))
    elif slug == "comparison":
        cw, g = bw * 0.22, 10 * s
        sx = cx - (cw * 3 + g * 2) * 0.5
        for r in range(3):
            for c0 in range(3):
                py, hit = by + bh * (0.18 + r * 0.24), (r + c0) % 2 == 0
                shapes.append(rc(sx + c0 * (cw + g), py, cw, 20 * s, (pal["accent"] if c0 == 0 else pal["secondary"]) if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.5, 6, 0.94))
    elif slug == "timeline":
        yr = by + bh * 0.66
        shapes.append(ln(bx + bw * 0.1, yr, bx + bw * 0.9, yr, pal["inkStrong"], 3 * s, 0.85))
        for idx, xf in enumerate((0.2, 0.4, 0.62, 0.84)):
            tx, h0 = bx + bw * xf, bh * (0.18 + (0.26 if idx % 2 == 1 else 0.12) + (0.14 if idx == 3 else 0.0))
            shapes.append(ln(tx, yr, tx, yr - h0, pal["accent"] if idx == 3 else pal["secondary"], 4 * s, 0.92))
            shapes.append(cr(tx, yr - h0, 11 * s if idx == 3 else 7 * s, gold if idx == 3 else pal["accent"], pal["surfaceBg"], 2, 1))
    elif slug == "before-after":
        shapes.append(rc(bx + bw * 0.12, by + bh * 0.16, bw * 0.76, bh * 0.68, pal["surfaceBg"], pal["surfaceBorder"], 2, 14, 0.92))
        shapes.append(pg([(bx + bw * 0.12, by + bh * 0.84), (bx + bw * 0.88, by + bh * 0.16), (bx + bw * 0.88, by + bh * 0.84)], pal["accent"], "none", 0, 0.9))
    elif slug == "then-vs-now":
        lx, rx = bx + bw * 0.2, bx + bw * 0.8
        shapes.append(ln(lx, by + bh * 0.14, lx, by + bh * 0.86, pal["hairline"], 2.5, 0.9))
        shapes.append(ln(rx, by + bh * 0.14, rx, by + bh * 0.86, pal["accent"], 3, 0.9))
        for y1f, y2f, col in ((0.68, 0.22, pal["accent"]), (0.44, 0.42, gold), (0.26, 0.72, pal["secondary"])):
            shapes.append(ln(lx, by + bh * y1f, rx, by + bh * y2f, col, 4.5 * s, 0.9))
            shapes.append(cr(lx, by + bh * y1f, 6 * s, col, "none", 0, 1))
            shapes.append(cr(rx, by + bh * y2f, 8 * s, col, "#FFFFFF", 2, 1))
    elif slug == "roadmap":
        for row, yf in enumerate((0.34, 0.66)):
            py = by + bh * yf
            shapes.append(ln(bx + bw * 0.12, py, bx + bw * 0.86, py, pal["accent"] if row == 0 else pal["secondary"], 3.5 * s, 0.85))
            for idx, xf in enumerate((0.24, 0.52, 0.8)):
                shapes.append(cr(bx + bw * xf, py, 11 * s if idx == 2 else 8 * s, gold if idx == 2 else pal["surfaceBg"], pal["accent"] if row == 0 else pal["secondary"], 3, 1))
    elif slug == "state-of-play":
        r = u * 0.36
        shapes.append(cr(cx, cy, r, pal["surfaceBg"], pal["surfaceBorder"], 2.2, 0.95))
        shapes.append(f'<path d="M{cx:.1f} {cy:.1f} L{cx:.1f} {cy - r:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {cy:.1f} Z" fill="{_e(pal["accent"])}" fill-opacity="0.92"/>')
        shapes.append(ln(cx - r, cy, cx + r, cy, pal["hairline"], 1.8, 0.9))
        shapes.append(ln(cx, cy - r, cx, cy + r, pal["hairline"], 1.8, 0.9))
    elif slug == "insights":
        for i in range(3):
            rx = bx + bw * (0.14 + i * 0.28)
            shapes.append(rc(rx, by + bh * (0.28 - i * 0.06), bw * 0.16, bh * (0.48 + i * 0.08), pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["accent"], 2, 10, 0.95))
    elif slug == "why-it-matters":
        shapes.append(pg([(bx + bw * 0.14, cy), (bx + bw * 0.84, by + bh * 0.18), (bx + bw * 0.84, by + bh * 0.82)], pal["accent"], "none", 0, 0.18))
        shapes.append(cr(bx + bw * 0.14, cy, 16 * s, pal["accent"], "none", 0, 0.96))
        for yf in (0.24, 0.5, 0.76):
            shapes.append(cr(bx + bw * 0.84, by + bh * yf, 9 * s, gold, "none", 0, 0.95))
    elif slug == "winners-losers":
        shapes.append(pg([(cx - bw * 0.22, by + bh * 0.18), (cx - bw * 0.04, by + bh * 0.74), (cx - bw * 0.4, by + bh * 0.74)], "#059669", "none", 0, 0.9))
        shapes.append(pg([(cx + bw * 0.04, by + bh * 0.26), (cx + bw * 0.4, by + bh * 0.26), (cx + bw * 0.22, by + bh * 0.82)], "#DC2626", "none", 0, 0.82))
    elif slug == "case-study":
        shapes.append(rc(bx + bw * 0.14, by + bh * 0.16, bw * 0.72, bh * 0.68, pal["surfaceBg"], pal["surfaceBorder"], 2, 12, 0.9))
        sw, sh = bw * 0.36, bh * 0.34
        shapes.append(rc(cx - sw * 0.5, cy - sh * 0.5, sw, sh, pal["accent"], "none", 0, 10, 0.96))
        shapes.append(rc(cx - sw * 0.5 + 12 * s, cy - 4 * s, sw - 24 * s, 8 * s, "#FFFFFF", "none", 0, 4, 0.9))
    elif slug == "profile":
        shapes.append(rc(cx - bw * 0.14, by + bh * 0.14, bw * 0.28, 28 * s, pal["accent"], "none", 0, 8, 0.96))
        for i, xf in enumerate((0.2, 0.5, 0.8)):
            px = bx + bw * xf
            shapes.append(ln(cx, by + bh * 0.28, px, by + bh * 0.6, pal["secondary"], 2.5 * s, 0.8))
            shapes.append(rc(px - bw * 0.11, by + bh * 0.6, bw * 0.22, bh * 0.24, pal["surfaceBg"], pal["accent"] if i == 1 else pal["secondary"], 2, 8, 0.95))
    elif slug == "quote":
        shapes.append(rc(bx + bw * 0.1, by + bh * 0.16, bw * 0.8, bh * 0.44, pal["surfaceBg"], pal["accent"], 2.2, 12, 0.96))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.32, bx + bw * 0.82, by + bh * 0.32, pal["inkStrong"], 5 * s, 0.7))
        shapes.append(ln(bx + bw * 0.18, by + bh * 0.46, bx + bw * 0.64, by + bh * 0.46, pal["ink"], 4 * s, 0.35))
        shapes.append(cr(bx + bw * 0.2, by + bh * 0.76, 16 * s, gold, "none", 0, 0.95))
        shapes.append(ln(bx + bw * 0.28, by + bh * 0.76, bx + bw * 0.68, by + bh * 0.76, pal["accent"], 4 * s, 0.85))
    elif slug == "counterpoint":
        shapes.append(ln(bx + bw * 0.1, by + bh * 0.72, bx + bw * 0.88, by + bh * 0.72, pal["muted"], 4 * s, 0.65, "8 6"))
        shapes.append(pl([(bx + bw * 0.1, by + bh * 0.72), (cx, by + bh * 0.72), (bx + bw * 0.86, by + bh * 0.2)], pal["accent"], 6 * s, 0.96))
        shapes.append(cr(bx + bw * 0.86, by + bh * 0.2, 10 * s, gold, "none", 0, 1))
    elif slug == "deep-dive":
        for i, yf in enumerate((0.18, 0.4, 0.62)):
            shapes.append(rc(bx + bw * 0.12, by + bh * yf, bw * 0.76, 20 * s, pal["accent"] if i == 2 else (pal["secondary"] if i == 1 else pal["surfaceBg"]), pal["surfaceBorder"], 1.5, 6, 0.9))
        shapes.append(ln(bx + bw * 0.36, by + bh * 0.12, bx + bw * 0.64, by + bh * 0.88, gold, 4.5 * s, 0.95))
    elif slug == "policy-primer":
        for i in range(3):
            rx = bx + bw * (0.1 + i * 0.28)
            shapes.append(rc(rx, by + bh * 0.24, bw * 0.24, bh * 0.58, pal["accent"] if i == 1 else pal["surfaceBg"], pal["accent"], 2, 10, 0.95))
            shapes.append(rc(rx + 12 * s, by + bh * 0.34, bw * 0.24 - 24 * s, 10 * s, "#FFFFFF" if i == 1 else gold, "none", 0, 5, 0.9))
        shapes.append(ln(bx + bw * 0.1, by + bh * 0.14, bx + bw * 0.9, by + bh * 0.14, pal["inkStrong"], 4 * s, 0.7))
    elif slug == "budget-breakdown":
        shapes.append(rc(bx + bw * 0.08, by + bh * 0.28, bw * 0.2, bh * 0.44, pal["accent"], "none", 0, 10, 0.95))
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            col = pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold)
            shapes.append(ln(bx + bw * 0.28, cy, bx + bw * 0.58, ty, col, (6 - i) * s, 0.88))
            shapes.append(rc(bx + bw * 0.58, ty - 14 * s, bw * (0.3 - i * 0.04), 28 * s, col, "none", 0, 8, 0.94))
    elif slug == "cost-of-x":
        for i, yf in enumerate((0.54, 0.36, 0.18)):
            shapes.append(rc(bx + bw * 0.16, by + bh * yf, bw * 0.34, 22 * s, (pal["secondary"], gold, pal["accent"])[i], "none", 0, 6, 0.92))
        shapes.append(ln(bx + bw * 0.54, cy, bx + bw * 0.62, cy, pal["inkStrong"], 4 * s, 0.8))
        shapes.append(rc(bx + bw * 0.66, by + bh * 0.18, bw * 0.22, bh * 0.64, pal["accent"], "none", 0, 10, 0.96))
    elif slug == "checklist":
        vx = bx + bw * 0.2
        shapes.append(ln(vx, by + bh * 0.16, vx, by + bh * 0.84, pal["secondary"], 3.5 * s, 0.85))
        for i, yf in enumerate((0.24, 0.5, 0.76)):
            py = by + bh * yf
            shapes.append(cr(vx, py, 11 * s, "#059669" if i < 2 else pal["surfaceBg"], pal["secondary"], 2.5, 1))
            shapes.append(rc(vx + 22 * s, py - 12 * s, bw * (0.64 - i * 0.1), 24 * s, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 8, 0.95))
    elif slug == "map":
        shapes.append(ln(cx, by + bh * 0.12, cx, by + bh * 0.88, pal["hairline"], 2, 0.85))
        shapes.append(ln(bx + bw * 0.12, cy, bx + bw * 0.88, cy, pal["hairline"], 2, 0.85))
        p1, p2, p3 = (bx + bw * 0.28, by + bh * 0.34), (bx + bw * 0.66, by + bh * 0.28), (bx + bw * 0.62, by + bh * 0.68)
        shapes.append(pl([p1, p2, p3], pal["accent"], 3 * s, 0.85, "6 4"))
        for i, (px, py) in enumerate((p1, p2, p3)):
            shapes.append(cr(px, py, 14 * s, pal["accent"] if i == 1 else pal["secondary"], "none", 0, 0.22))
            shapes.append(cr(px, py, 8 * s, pal["accent"] if i == 1 else pal["secondary"], "#FFFFFF", 2, 1))
    elif slug == "quiz":
        for r, yf in enumerate((0.24, 0.42, 0.6, 0.78)):
            py, pick = by + bh * yf, (r + 1) % 4
            for c0 in range(4):
                hit = c0 == pick
                shapes.append(cr(bx + bw * (0.24 + c0 * 0.17), py, 11 * s, pal["accent"] if hit else pal["surfaceBg"], pal["accent"] if hit else pal["surfaceBorder"], 2.2, 0.96))
    else:
        shapes.append(rc(bx + bw * 0.16, by + bh * 0.2, bw * 0.68, bh * 0.6, pal["surfaceBg"], pal["accent"], 2, 12, 0.95))
        shapes.append(cr(cx, cy, u * 0.16, pal["accent"], "none", 0, 0.95))
    return shapes


def render_cover_abstract_art(
    *,
    slug: str = "explainer",
    composition: str = "hero-editorial",
    variant: str = "classic",
    x: float,
    y: float,
    w: float,
    h: float,
    pal: Dict[str, str],
    s: float,
    opacity: float = 1.0,
) -> str:
    """Pure vector keyword-authentic emblems for covers (zero data tables or crowded bullet boxes)."""
    cx = x + w * 0.5
    cy = y + h * 0.5
    bw = max(60.0, min(w * 0.88, 520.0 * s))
    bh = max(60.0, min(h * 0.88, 340.0 * s))
    bx = cx - bw * 0.5
    by = cy - bh * 0.5
    u = min(bw, bh)
    gold = pal.get("gold", pal["accent"])
    shapes: List[str] = []

    def rc(rx: float, ry: float, rw: float, rh: float, fill: str = "", stroke: str = "", sw: float = 2.0, r: int = 12, op: float = 1.0) -> str:
        fc = fill or pal["surfaceBg"]
        sc = stroke if stroke else pal["surfaceBorder"]
        s_attr = 'stroke="none" stroke-width="0"' if sc == "none" else f'stroke="{_e(sc)}" stroke-width="{sw}"'
        return f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{max(1.0, rw):.1f}" height="{max(1.0, rh):.1f}" rx="{r}" fill="{_e(fc)}" fill-opacity="{op}" {s_attr}/>'

    def cr(ccx: float, ccy: float, rad: float, fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        f_attr = 'fill="none" fill-opacity="1"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<circle cx="{ccx:.1f}" cy="{ccy:.1f}" r="{max(1.0, rad):.1f}" {f_attr} {s_attr}/>'

    def ln(x1: float, y1: float, x2: float, y2: float, stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"{d_attr}/>'

    def gl(txt_str: str, tx: float, ty: float, sz: float, fill: str = "", op: float = 1.0, serif: bool = False) -> str:
        fc = fill or pal["accent"]
        ff = "Georgia, serif" if serif else "Segoe UI, sans-serif"
        return f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{sz:.1f}" font-weight="900" fill="{_e(fc)}" fill-opacity="{op}" text-anchor="middle" font-family="{ff}">{_e(txt_str)}</text>'

    def pg(pts: List[tuple], fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        p_str = " ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
        f_attr = 'fill="none"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<polygon points="{p_str}" {f_attr} {s_attr} stroke-linejoin="round"/>'

    def pl(pts: List[tuple], stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        p_str = " ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<polyline points="{p_str}" fill="none" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{d_attr}/>'

    if variant != "classic":
        ctx = {"cx": cx, "cy": cy, "bw": bw, "bh": bh, "bx": bx, "by": by, "u": u, "s": s, "pal": pal, "gold": gold, "rc": rc, "cr": cr, "ln": ln, "gl": gl, "pg": pg, "pl": pl}
        alt_shapes = (
            _render_masthead_keyword_art(slug, ctx)
            if variant == "masthead"
            else (_render_monograph_keyword_art(slug, ctx) if variant == "monograph" else _render_blueprint_keyword_art(slug, ctx))
        )
        inner = "".join(alt_shapes)
        return f'<g opacity="{opacity:.2f}">{inner}</g>' if opacity < 1.0 else inner

    def cr(ccx: float, ccy: float, rad: float, fill: str = "", stroke: str = "none", sw: float = 0.0, op: float = 1.0) -> str:
        fc = fill or pal["accent"]
        f_attr = 'fill="none" fill-opacity="1"' if fc == "none" else f'fill="{_e(fc)}" fill-opacity="{op}"'
        s_attr = 'stroke="none" stroke-width="0"' if stroke == "none" else f'stroke="{_e(stroke)}" stroke-width="{sw}"'
        return f'<circle cx="{ccx:.1f}" cy="{ccy:.1f}" r="{rad:.1f}" {f_attr} {s_attr}/>'

    def ln(x1: float, y1: float, x2: float, y2: float, stroke: str = "", sw: float = 4.0, op: float = 1.0, dash: str = "") -> str:
        sc = stroke or pal["accent"]
        d_attr = f' stroke-dasharray="{dash}"' if dash else ""
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{_e(sc)}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"{d_attr}/>'

    def gl(txt_str: str, tx: float, ty: float, sz: float, fill: str = "", op: float = 1.0, serif: bool = False) -> str:
        fc = fill or pal["accent"]
        ff = "Georgia, serif" if serif else "Segoe UI, sans-serif"
        return f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{sz:.1f}" font-weight="900" fill="{_e(fc)}" fill-opacity="{op}" text-anchor="middle" font-family="{ff}">{_e(txt_str)}</text>'

    if slug == "explainer":
        for i in range(3):
            px, py, pw, ph = bx + i * bw * 0.08, by + i * bh * 0.09, bw * 0.78, bh * 0.78
            is_f = i == 2
            sheet_stroke = pal["accent"] if is_f else (gold if i == 1 else pal["secondary"])
            shapes.append(rc(px, py, pw, ph, pal["surfaceBg"] if is_f else pal.get("canvasBgAlt", pal["surfaceBg"]), sheet_stroke, 2.6 if is_f else 2.0, 16, 0.97 if is_f else 0.78))
            if is_f:
                shapes.append(rc(px + pw - 22 * s, py + 22 * s, 32 * s, 42 * s, pal["accent"], "none", 0, 8, 0.96))
                shapes.append(rc(px + pw - 22 * s, py + 72 * s, 32 * s, 34 * s, gold, "none", 0, 8, 0.94))
                shapes.append(rc(px + 24 * s, py + 28 * s, pw * 0.44, 12 * s, pal["accent"], "none", 0, 6, 0.9))
                shapes.append(rc(px + 24 * s + pw * 0.48, py + 28 * s, pw * 0.2, 12 * s, gold, "none", 0, 6, 0.88))
                shapes.append(rc(px + 24 * s, py + 56 * s, pw * 0.68, 9 * s, pal["hairline"], "none", 0, 4, 0.9))
                shapes.append(rc(px + 24 * s, py + 76 * s, pw * 0.56, 9 * s, pal["secondary"], "none", 0, 4, 0.72))
    elif slug == "what-is-this":
        k, m = bw * 0.12, bh * 0.16
        pa = f'fill="none" stroke="{_e(pal["accent"])}" stroke-width="{6*s:.1f}" stroke-linecap="round" stroke-linejoin="round"'
        shapes.append(f'<polyline points="{bx + k*1.5:.1f},{by + m:.1f} {bx + k*0.5:.1f},{by + m:.1f} {bx + k*0.5:.1f},{by + bh - m:.1f} {bx + k*1.5:.1f},{by + bh - m:.1f}" {pa}/>')
        shapes.append(f'<polyline points="{bx + bw - k*1.5:.1f},{by + m:.1f} {bx + bw - k*0.5:.1f},{by + m:.1f} {bx + bw - k*0.5:.1f},{by + bh - m:.1f} {bx + bw - k*1.5:.1f},{by + bh - m:.1f}" {pa}/>')
        shapes.append(cr(cx, cy - u * 0.08, u * 0.22, pal["secondary"], "none", 0, 0.22))
        shapes.append(cr(cx, cy - u * 0.08, u * 0.11, pal["accent"], "none", 0, 0.92))
        shapes.append(rc(cx - bw * 0.24, cy + u * 0.24, bw * 0.48, 8 * s, pal["inkStrong"], "none", 0, 4, 0.75))
    elif slug == "how-it-works":
        r = u * 0.13
        xs = (bx + bw * 0.16, cx, bx + bw * 0.84)
        shapes.append(ln(xs[0], cy, xs[2], cy, pal["secondary"], 4 * s, 0.45, "8 8"))
        for i, nx in enumerate(xs):
            col = pal["accent"] if i == 1 else (gold if i == 2 else pal["secondary"])
            shapes.append(cr(nx, cy, r * 1.42, col, "none", 0, 0.16))
            shapes.append(cr(nx, cy, r, pal["accent"] if i == 1 else pal["surfaceBg"], col, 3 * s, 1))
            shapes.append(cr(nx, cy, r * 0.38, "#FFFFFF" if i == 1 else col, "none", 0, 0.95))
    elif slug == "simplified":
        for idx, wf in enumerate((0.86, 0.62, 0.38)):
            rw, ry = bw * wf, by + bh * (0.14 + idx * 0.22)
            shapes.append(rc(cx - rw / 2, ry, rw, 20 * s, pal["accent"] if idx == 2 else pal["secondary"], "none", 0, 10, 0.28 + idx * 0.28))
        shapes.append(cr(cx, by + bh * 0.84, 16 * s, pal["accent"], "none", 0, 0.96))
    elif slug == "knowledge":
        pw, ph, top = bw * 0.42, bh * 0.72, by + bh * 0.14
        shapes.append(rc(cx - pw - 4 * s, top, pw, ph, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.92))
        shapes.append(rc(cx + 4 * s, top, pw, ph, pal["surfaceBg"], pal["accent"], 2.2, 10, 0.92))
        shapes.append(ln(cx, top - 6 * s, cx, top + ph + 6 * s, pal["accent"], 3 * s, 0.8))
        for f in (0.24, 0.42, 0.6):
            shapes.append(ln(cx - pw + 18 * s, top + ph * f, cx - 18 * s, top + ph * f, pal["ink"], 3 * s, 0.3))
            shapes.append(ln(cx + 18 * s, top + ph * f, cx + pw - 18 * s, top + ph * f, pal["ink"], 3 * s, 0.3))
    elif slug == "glossary":
        for i in range(3):
            ry, rw = by + bh * (0.16 + i * 0.24), bw * 0.84
            shapes.append(rc(cx - rw / 2, ry, rw, bh * 0.18, pal["surfaceBg"], pal["surfaceBorder"], 1.5, 10, 0.94))
            shapes.append(rc(cx + rw / 2 - 46 * s, ry + 6 * s, 38 * s, bh * 0.18 - 12 * s, pal["accent"] if i == 0 else (pal["secondary"] if i == 1 else gold), "none", 0, 6, 0.88))
            shapes.append(ln(cx - rw / 2 + 18 * s, ry + bh * 0.09, cx + rw * 0.16, ry + bh * 0.09, pal["ink"], 4 * s, 0.35))
    elif slug == "faq":
        cw, ch = bw * 0.58, bh * 0.46
        shapes.append(rc(bx + bw * 0.06, by + bh * 0.1, cw, ch, pal["accent"], "none", 0, 18, 0.92))
        shapes.append(gl("?", bx + bw * 0.06 + cw * 0.5, by + bh * 0.1 + ch * 0.7, ch * 0.68, "#FFFFFF", 0.96))
        shapes.append(rc(bx + bw * 0.36, by + bh * 0.46, cw, ch, pal["surfaceBg"], pal["secondary"], 2.5, 18, 0.96))
        shapes.append(ln(bx + bw * 0.44, by + bh * 0.65, bx + bw * 0.84, by + bh * 0.65, pal["secondary"], 5 * s, 0.8))
        shapes.append(ln(bx + bw * 0.44, by + bh * 0.76, bx + bw * 0.72, by + bh * 0.76, pal["ink"], 4 * s, 0.35))
    elif slug == "cheat-sheet":
        shapes.append(f'<rect x="{bx + 12*s:.1f}" y="{by + 12*s:.1f}" width="{bw - 24*s:.1f}" height="{bh - 24*s:.1f}" rx="16" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.9" stroke="{_e(pal["accent"])}" stroke-width="2.2" stroke-dasharray="10 6"/>')
        cw, ch = (bw - 64 * s) * 0.5, (bh - 64 * s) * 0.5
        for i in range(4):
            qx, qy = bx + 26 * s + (i % 2) * (cw + 12 * s), by + 26 * s + (i // 2) * (ch + 12 * s)
            shapes.append(rc(qx, qy, cw, ch, pal["accent"] if i == 0 else pal.get("canvasBgAlt", pal["surfaceBg"]), pal["surfaceBorder"], 1.4, 10, 0.86 if i == 0 else 0.9))
    elif slug == "data":
        base_y, left_x = by + bh * 0.84, bx + bw * 0.12
        b_w = (bw * 0.72) / 5.4
        gap_x = b_w * 0.42
        shapes.append(ln(left_x, by + bh * 0.16, left_x, base_y, pal["ink"], 3 * s, 0.45))
        shapes.append(ln(left_x, base_y, bx + bw * 0.88, base_y, pal["ink"], 3 * s, 0.45))
        for idx, hf in enumerate((0.36, 0.62, 0.88, 0.54)):
            bar_h = bh * 0.62 * hf
            rx = left_x + 20 * s + idx * (b_w + gap_x)
            shapes.append(rc(rx, base_y - bar_h, b_w, bar_h, pal["accent"] if idx == 2 else pal["secondary"], "none", 0, 8, 0.94 if idx == 2 else 0.65))
    elif slug == "statistics":
        cols, rows = 5, 3
        cell = min((bw * 0.78) / cols, (bh * 0.78) / rows) * 0.74
        gap = cell * 0.35
        gx0, gy0 = cx - (cols * cell + (cols - 1) * gap) * 0.5, cy - (rows * cell + (rows - 1) * gap) * 0.5
        k = 0
        for r in range(rows):
            for c in range(cols):
                hit = k < 9
                shapes.append(rc(gx0 + c * (cell + gap), gy0 + r * (cell + gap), cell, cell, (pal["accent"] if k < 5 else pal["secondary"]) if hit else pal["surfaceBg"], pal["surfaceBorder"], 1.4, 8, 0.9 if hit else 0.85))
                k += 1
    elif slug == "analytical":
        shapes.append(ln(cx, by + 12 * s, cx, by + bh - 12 * s, pal["accent"], 2 * s, 0.35, "6 6"))
        shapes.append(ln(bx + 16 * s, cy, bx + bw - 16 * s, cy, pal["accent"], 2 * s, 0.35, "6 6"))
        lx, rx = bx + bw * 0.18, bx + bw * 0.82
        for idx, yf in enumerate((0.24, 0.5, 0.76)):
            ty = by + bh * yf
            shapes.append(ln(lx, cy, rx, ty, pal["accent"] if idx == 0 else pal["secondary"], 3.5 * s, 0.75))
            shapes.append(cr(rx, ty, 11 * s, pal["accent"] if idx == 0 else pal["secondary"], "none", 0, 0.92))
        shapes.append(cr(lx, cy, 18 * s, pal["accent"], pal["surfaceBg"], 3 * s, 1))
    elif slug == "facts":
        shapes.append(cr(cx, cy, u * 0.42, pal["secondary"], "none", 0, 0.14))
        shapes.append(cr(cx, cy, u * 0.33, pal["surfaceBg"], pal["secondary"], 3.5 * s, 0.96))
        shapes.append(f'<polyline points="{cx - u*0.14:.1f},{cy + u*0.01:.1f} {cx - u*0.03:.1f},{cy + u*0.13:.1f} {cx + u*0.16:.1f},{cy - u*0.12:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{7.5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "myth-vs-fact":
        cw, ch = (bw - 28 * s) * 0.48, bh * 0.68
        ty, lx, rx = cy - ch * 0.5, cx - cw - 12 * s, cx + 12 * s
        shapes.append(rc(lx, ty, cw, ch, "#DC2626", "none", 0, 16, 0.16))
        shapes.append(ln(lx + cw * 0.32, ty + ch * 0.32, lx + cw * 0.68, ty + ch * 0.68, "#DC2626", 6 * s, 0.85))
        shapes.append(ln(lx + cw * 0.68, ty + ch * 0.32, lx + cw * 0.32, ty + ch * 0.68, "#DC2626", 6 * s, 0.85))
        shapes.append(rc(rx, ty, cw, ch, "#059669", "none", 0, 16, 0.22))
        shapes.append(f'<polyline points="{rx + cw*0.28:.1f},{cy + 2*s:.1f} {rx + cw*0.44:.1f},{cy + 18*s:.1f} {rx + cw*0.74:.1f},{cy - 18*s:.1f}" fill="none" stroke="#059669" stroke-width="{6.5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "fact-check":
        shapes.append(rc(bx + bw * 0.08, cy - 22 * s, bw * 0.72, 44 * s, pal["surfaceBg"], pal["surfaceBorder"], 2, 12, 0.92))
        shapes.append(cr(cx - bw * 0.06, cy, u * 0.3, pal["accent"], "none", 0, 0.14))
        shapes.append(cr(cx - bw * 0.06, cy, u * 0.3, "none", pal["accent"], 5 * s, 0.95))
        shapes.append(ln(cx - bw * 0.06 + u * 0.21, cy + u * 0.21, cx + u * 0.34, cy + u * 0.42, pal["accent"], 9 * s, 0.95))
    elif slug == "one-number-decoded":
        px, d = cx - bw * 0.06, u * 0.32
        shapes.append(ln(bx + 14 * s, cy, px - d * 0.5, cy, pal["accent"], 6 * s, 0.9))
        shapes.append(f'<polygon points="{px:.1f},{cy - d:.1f} {px + d*0.85:.1f},{cy + d*0.65:.1f} {px - d*0.85:.1f},{cy + d*0.65:.1f}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.92" stroke="{_e(pal["accent"])}" stroke-width="{3*s:.1f}"/>')
        for idx, dy in enumerate((-0.28, 0.0, 0.28)):
            shapes.append(ln(px + d * 0.45, cy + dy * d * 0.4, bx + bw - 16 * s, cy + dy * bh * 0.88, pal["accent"] if idx == 0 else (pal["secondary"] if idx == 1 else gold), 4.5 * s, 0.9))
    elif slug == "paradox":
        aw, ah, y_top, y_bot = bw * 0.64, 28 * s, cy - bh * 0.2, cy + bh * 0.2
        shapes.append(ln(cx - aw * 0.45, y_top, cx + aw * 0.45, y_top, pal["accent"], ah * 0.45, 0.9))
        shapes.append(f'<polygon points="{cx - aw*0.55:.1f},{y_top:.1f} {cx - aw*0.32:.1f},{y_top - 22*s:.1f} {cx - aw*0.32:.1f},{y_top + 22*s:.1f}" fill="{_e(pal["accent"])}"/>')
        shapes.append(ln(cx - aw * 0.45, y_bot, cx + aw * 0.45, y_bot, pal["secondary"], ah * 0.45, 0.9))
        shapes.append(f'<polygon points="{cx + aw*0.55:.1f},{y_bot:.1f} {cx + aw*0.32:.1f},{y_bot - 22*s:.1f} {cx + aw*0.32:.1f},{y_bot + 22*s:.1f}" fill="{_e(pal["secondary"])}"/>')
        shapes.append(ln(cx, by + bh * 0.14, cx, by + bh * 0.86, pal["hairline"], 2 * s, 0.65, "6 6"))
    elif slug == "ranking-top-n":
        pw, gap = bw * 0.24, bw * 0.04
        sx, base_y = cx - (pw * 3 + gap * 2) * 0.5, by + bh * 0.86
        for i, (hf, col, op) in enumerate(((0.52, pal["secondary"], 0.72), (0.78, pal["accent"], 0.96), (0.38, pal["surfaceBg"], 0.94))):
            ph, px = bh * hf, sx + i * (pw + gap)
            shapes.append(rc(px, base_y - ph, pw, ph, col, pal["surfaceBorder"], 1.8, 12, op))
            if i == 1:
                shapes.append(cr(px + pw * 0.5, base_y - ph - 22 * s, 11 * s, gold, "none", 0, 0.96))
    elif slug == "comparison":
        cw, ch, top = bw * 0.36, bh * 0.68, by + bh * 0.22
        shapes.append(rc(cx - cw - 16 * s, top, cw, ch, pal["surfaceBg"], pal["accent"], 2.5, 14, 0.95))
        shapes.append(rc(cx + 16 * s, top, cw, ch, pal["surfaceBg"], pal["secondary"], 2.5, 14, 0.95))
        shapes.append(ln(cx - cw * 0.7, top - 16 * s, cx + cw * 0.7, top - 16 * s, pal["inkStrong"], 4 * s, 0.75))
        shapes.append(cr(cx, top - 16 * s, 8 * s, gold, "none", 0, 1))
        shapes.append(rc(cx - cw - 2 * s, top + 20 * s, cw - 28 * s, 10 * s, pal["accent"], "none", 0, 5, 0.85))
        shapes.append(rc(cx + 30 * s, top + 20 * s, cw - 28 * s, 10 * s, pal["secondary"], "none", 0, 5, 0.85))
    elif slug == "timeline":
        x1, x2 = bx + bw * 0.14, bx + bw * 0.86
        shapes.append(ln(x1, cy, x2, cy, pal["accent"], 4 * s, 0.85))
        for idx, f in enumerate((0.0, 0.33, 0.66, 1.0)):
            mx = x1 + (x2 - x1) * f
            up = idx % 2 == 0
            ty = cy - 42 * s if up else cy + 42 * s
            shapes.append(ln(mx, cy, mx, ty, pal["secondary"], 2.5 * s, 0.6))
            shapes.append(rc(mx - 28 * s, ty - 18 * s if up else ty + 4 * s, 56 * s, 14 * s, pal["accent"] if idx == 3 else pal["surfaceBg"], pal["surfaceBorder"], 1.4, 7, 0.92))
            shapes.append(cr(mx, cy, 13 * s if idx == 3 else 9 * s, pal["accent"] if idx == 3 else pal["secondary"], pal["surfaceBg"], 2.5 * s, 1))
    elif slug == "before-after":
        cw, ch, ty = bw * 0.32, bh * 0.62, cy - (bh * 0.62) * 0.5
        shapes.append(f'<rect x="{bx + bw*0.08:.1f}" y="{ty:.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="14" fill="none" stroke="{_e(pal["muted"])}" stroke-width="2.5" stroke-dasharray="9 6"/>')
        shapes.append(ln(cx - 24 * s, cy, cx + 22 * s, cy, pal["accent"], 5 * s, 0.95))
        shapes.append(f'<polyline points="{cx + 10*s:.1f},{cy - 12*s:.1f} {cx + 24*s:.1f},{cy:.1f} {cx + 10*s:.1f},{cy + 12*s:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{5*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        shapes.append(rc(bx + bw * 0.6, ty, cw, ch, pal["accent"], "none", 0, 14, 0.9))
    elif slug == "then-vs-now":
        base_y, lx, rx, cw = by + bh * 0.84, bx + bw * 0.18, bx + bw * 0.62, bw * 0.22
        shapes.append(rc(lx, base_y - bh * 0.26, cw, bh * 0.26, pal["surfaceBg"], pal["surfaceBorder"], 2, 10, 0.88))
        shapes.append(rc(rx, base_y - bh * 0.72, cw, bh * 0.72, pal["accent"], "none", 0, 10, 0.92))
        shapes.append(ln(lx + cw * 0.5, base_y - bh * 0.34, rx + cw * 0.5, base_y - bh * 0.78, gold, 4.5 * s, 0.95))
        shapes.append(cr(rx + cw * 0.5, base_y - bh * 0.78, 9 * s, gold, "none", 0, 1))
    elif slug == "roadmap":
        x1, y1, x2, y2 = bx + bw * 0.12, by + bh * 0.78, bx + bw * 0.88, by + bh * 0.22
        shapes.append(f'<path d="M{x1:.1f} {y1:.1f} C{bx + bw*0.44:.1f} {y1:.1f} {bx + bw*0.56:.1f} {y2:.1f} {x2:.1f} {y2:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="{5.5*s:.1f}" stroke-linecap="round"/>')
        for px, py, r, col in ((x1, y1, 10 * s, pal["secondary"]), (cx, cy, 14 * s, pal["accent"]), (x2, y2, 16 * s, gold)):
            shapes.append(cr(px, py, r * 1.6, col, "none", 0, 0.2))
            shapes.append(cr(px, py, r, col, "none", 0, 1))
    elif slug == "state-of-play":
        for idx, f in enumerate((0.44, 0.3, 0.16)):
            shapes.append(cr(cx, cy, u * f, "none", pal["secondary"] if idx == 0 else pal["accent"], 2 * s, 0.28 + idx * 0.2))
        shapes.append(ln(cx, cy, cx + u * 0.32, cy - u * 0.26, pal["secondary"], 4 * s, 0.9))
        shapes.append(cr(cx, cy, 10 * s, pal["accent"], "#FFFFFF", 2 * s, 1))
    elif slug == "insights":
        for i in range(3):
            ox, hh = bx + bw * (0.2 + i * 0.22), bh * 0.28
            shapes.append(f'<polyline points="{ox:.1f},{cy - hh:.1f} {ox + bw*0.16:.1f},{cy:.1f} {ox:.1f},{cy + hh:.1f}" fill="none" stroke="{_e(pal["accent"] if i == 2 else pal["secondary"])}" stroke-width="{6*s:.1f}" stroke-opacity="{0.4 + i*0.28:.2f}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif slug == "why-it-matters":
        for i, f in enumerate((0.42, 0.28, 0.16)):
            shapes.append(cr(cx, cy, u * f, pal["accent"] if i == 2 else "none", pal["accent"], 2.5 * s, 0.95 if i == 2 else 0.25 + i * 0.22))
    elif slug == "winners-losers":
        uw, uh, lx, rx = bw * 0.28, bh * 0.56, cx - bw * 0.24, cx + bw * 0.24
        shapes.append(f'<polygon points="{lx:.1f},{cy - uh*0.55:.1f} {lx + uw*0.5:.1f},{cy + uh*0.35:.1f} {lx - uw*0.5:.1f},{cy + uh*0.35:.1f}" fill="#059669" fill-opacity="0.88"/>')
        shapes.append(f'<polygon points="{rx - uw*0.5:.1f},{cy - uh*0.35:.1f} {rx + uw*0.5:.1f},{cy - uh*0.35:.1f} {rx:.1f},{cy + uh*0.55:.1f}" fill="#DC2626" fill-opacity="0.72"/>')
        shapes.append(ln(cx - bw * 0.4, cy + 4 * s, cx + bw * 0.4, cy - 4 * s, pal["inkStrong"], 3.5 * s, 0.55))
    elif slug == "case-study":
        fw, fh = bw * 0.82, bh * 0.72
        fx, fy = cx - fw * 0.5, cy - fh * 0.5 + 10 * s
        shapes.append(f'<path d="M{fx:.1f} {fy + 16*s:.1f} L{fx:.1f} {fy - 14*s:.1f} L{fx + fw*0.32:.1f} {fy - 14*s:.1f} L{fx + fw*0.4:.1f} {fy:.1f} L{fx + fw:.1f} {fy:.1f} L{fx + fw:.1f} {fy + fh:.1f} L{fx:.1f} {fy + fh:.1f} Z" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.95" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
        shapes.append(rc(fx + 22 * s, fy + 24 * s, fw * 0.35, 10 * s, pal["accent"], "none", 0, 5, 0.9))
        shapes.append(ln(fx + 22 * s, fy + 56 * s, fx + fw * 0.76, fy + 56 * s, pal["ink"], 4 * s, 0.3))
        shapes.append(ln(fx + 22 * s, fy + 78 * s, fx + fw * 0.58, fy + 78 * s, pal["ink"], 4 * s, 0.22))
    elif slug == "profile":
        pw, ph = bw * 0.58, bh * 0.84
        shapes.append(rc(cx - pw * 0.5, cy - ph * 0.5, pw, ph, pal["surfaceBg"], pal["accent"], 2.5, 16, 0.95))
        shapes.append(cr(cx, cy - ph * 0.14, u * 0.15, pal["accent"], "none", 0, 0.88))
        shapes.append(f'<path d="M{cx - pw*0.28:.1f} {cy + ph*0.28:.1f} A{pw*0.28:.1f} {ph*0.22:.1f} 0 0 1 {cx + pw*0.28:.1f} {cy + ph*0.28:.1f} Z" fill="{_e(pal["secondary"])}" fill-opacity="0.72"/>')
    elif slug == "quote":
        shapes.append(gl("“", cx - bw * 0.16, cy + u * 0.18, u * 0.82, pal["accent"], 0.85, True))
        shapes.append(ln(cx - bw * 0.1, cy + u * 0.28, cx + bw * 0.32, cy + u * 0.28, pal["inkStrong"], 5 * s, 0.65))
        shapes.append(ln(cx - bw * 0.1, cy + u * 0.38, cx + bw * 0.18, cy + u * 0.38, gold, 4 * s, 0.85))
    elif slug == "counterpoint":
        for i, f in enumerate((0.24, 0.42, 0.6, 0.78)):
            shapes.append(rc(bx + bw * 0.12, by + bh * f - 7 * s, bw * 0.76, 14 * s, pal["surfaceBg"] if i % 2 == 0 else pal["secondary"], pal["surfaceBorder"], 1.2, 7, 0.82))
        shapes.append(ln(cx + bw * 0.22, by + bh * 0.1, cx - bw * 0.22, by + bh * 0.9, pal["accent"], 10 * s, 0.96))
    elif slug == "deep-dive":
        for i, f in enumerate((0.18, 0.38, 0.58, 0.78)):
            shapes.append(rc(bx + bw * (0.06 + i * 0.05), by + bh * f - 14 * s, bw * (0.88 - i * 0.1), 28 * s, pal["accent"], "none", 0, 12, 0.24 + i * 0.22))
    elif slug == "policy-primer":
        cw, fx, top, base = bw * 0.78, cx - (bw * 0.78) * 0.5, by + bh * 0.12, by + bh * 0.84
        shapes.append(f'<polygon points="{cx:.1f},{top:.1f} {fx + cw:.1f},{top + bh*0.22:.1f} {fx:.1f},{top + bh*0.22:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.85"/>')
        for xf in (0.16, 0.45, 0.74):
            shapes.append(rc(fx + cw * xf, top + bh * 0.24, cw * 0.1, bh * 0.44, pal["surfaceBg"], pal["accent"], 2, 4, 0.94))
        shapes.append(rc(fx, base - 14 * s, cw, 18 * s, pal["secondary"], "none", 0, 6, 0.88))
    elif slug == "budget-breakdown":
        gap = 8 * s
        left_w, right_w = bw * 0.5 - gap, bw * 0.5
        shapes.append(rc(bx, by + 10 * s, left_w, bh - 20 * s, pal["accent"], "none", 0, 12, 0.88))
        shapes.append(rc(bx + left_w + gap, by + 10 * s, right_w, (bh - 20 * s) * 0.48 - gap, pal["secondary"], "none", 0, 12, 0.82))
        y_low, h_low = by + 10 * s + (bh - 20 * s) * 0.48, (bh - 20 * s) * 0.52
        shapes.append(rc(bx + left_w + gap, y_low, right_w * 0.55 - gap, h_low, gold, "none", 0, 12, 0.88))
        shapes.append(rc(bx + left_w + gap + right_w * 0.55, y_low, right_w * 0.45, h_low, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 12, 0.95))
    elif slug == "cost-of-x":
        tw, th = bw * 0.56, bh * 0.82
        tx, ty, chm = cx - tw * 0.5, cy - th * 0.5, 28 * s
        shapes.append(f'<polygon points="{tx + chm:.1f},{ty:.1f} {tx + tw - chm:.1f},{ty:.1f} {tx + tw:.1f},{ty + chm:.1f} {tx + tw:.1f},{ty + th:.1f} {tx:.1f},{ty + th:.1f} {tx:.1f},{ty + chm:.1f}" fill="{_e(pal["surfaceBg"])}" fill-opacity="0.96" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
        shapes.append(cr(cx, ty + 28 * s, 9 * s, pal["canvasBg"], pal["accent"], 2.5 * s, 1))
        for i, f in enumerate((0.44, 0.62, 0.78)):
            shapes.append(rc(tx + 22 * s, ty + th * f, tw - 44 * s, 12 * s, pal["accent"] if i == 2 else pal["secondary"], "none", 0, 6, 0.9 if i == 2 else 0.45))
    elif slug == "checklist":
        cw, ch = bw * 0.64, bh * 0.84
        fx, fy = cx - cw * 0.5, cy - ch * 0.5 + 8 * s
        shapes.append(rc(fx, fy, cw, ch, pal["surfaceBg"], pal["surfaceBorder"], 2, 16, 0.95))
        shapes.append(rc(cx - cw * 0.24, fy - 12 * s, cw * 0.48, 22 * s, pal["accent"], "none", 0, 10, 0.95))
        for idx, f in enumerate((0.26, 0.5, 0.74)):
            ry = fy + ch * f
            shapes.append(rc(fx + 20 * s, ry - 11 * s, 22 * s, 22 * s, pal["secondary"] if idx < 2 else "none", pal["secondary"], 2.2, 6, 0.92 if idx < 2 else 1.0))
            shapes.append(ln(fx + 54 * s, ry, fx + cw - 22 * s, ry, pal["ink"], 4 * s, 0.42 if idx < 2 else 0.22))
    elif slug == "map":
        mw, mh = bw * 0.8, bh * 0.76
        mx, my = cx - mw * 0.5, cy - mh * 0.5
        shapes.append(rc(mx, my, mw, mh, pal["surfaceBg"], pal["secondary"], 2.2, 18, 0.94))
        shapes.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{mw*0.38:.1f}" ry="{mh*0.22:.1f}" fill="none" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>')
        p1x, p1y, p2x, p2y, p3x, p3y = mx + mw * 0.22, my + mh * 0.66, cx, my + mh * 0.34, mx + mw * 0.78, my + mh * 0.54
        shapes.append(f'<path d="M{p1x:.1f} {p1y:.1f} Q{cx:.1f} {my:.1f} {p3x:.1f} {p3y:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="3" stroke-dasharray="6 5"/>')
        for px0, py0, col in ((p1x, p1y, pal["secondary"]), (p2x, p2y, pal["accent"]), (p3x, p3y, gold)):
            shapes.append(cr(px0, py0, 14 * s, col, "none", 0, 0.22))
            shapes.append(cr(px0, py0, 8 * s, col, "#FFFFFF", 2, 1))
    elif slug == "quiz":
        gw, gh = bw * 0.72, bh * 0.76
        gx, gy = cx - gw * 0.5, cy - gh * 0.5
        cw, ch = (gw - 14 * s) * 0.5, (gh - 14 * s) * 0.5
        for i in range(4):
            qx, qy = gx + (i % 2) * (cw + 14 * s), gy + (i // 2) * (ch + 14 * s)
            hit = i == 1
            shapes.append(rc(qx, qy, cw, ch, pal["accent"] if hit else pal["surfaceBg"], pal["accent"] if hit else pal["surfaceBorder"], 2, 14, 0.95 if hit else 0.92))
            if hit:
                shapes.append(gl("?", qx + cw * 0.5, qy + ch * 0.68, ch * 0.56, "#FFFFFF", 0.96))
            else:
                shapes.append(cr(qx + cw * 0.5, qy + ch * 0.5, 9 * s, pal["hairline"], "none", 0, 0.85))
    else:
        shapes.append(cr(cx + u * 0.16, cy - u * 0.14, u * 0.24, pal["secondary"], "none", 0, 0.35))
        shapes.append(rc(cx - u * 0.32, cy - u * 0.24, u * 0.56, u * 0.68, pal["accent"], "none", 0, int(u * 0.28), 0.76))
        shapes.append(rc(cx - u * 0.12, cy + u * 0.04, u * 0.44, u * 0.38, pal["surfaceBg"], pal["surfaceBorder"], 2, int(u * 0.18), 0.88))
        shapes.append(cr(cx + u * 0.1, cy + u * 0.23, 14 * s, gold, "none", 0, 1))

    inner = "".join(shapes)
    return f'<g opacity="{opacity:.2f}">{inner}</g>' if opacity < 1.0 else inner


def render_keyword_cover_art(
    *,
    payload: Dict[str, Any],
    x: float,
    y: float,
    w: float,
    h: float,
    pal: Dict[str, str],
    s: float,
) -> str:
    slug = payload.get("keywordSlug", "explainer")
    info = payload.get("infographic") or {}
    pillars = list(info.get("pillars") or [])
    steps = list(info.get("steps") or [])
    bars = list(info.get("bars") or [])
    left_col = info.get("leftColumn") or {"heading": "Legacy", "points": []}
    right_col = info.get("rightColumn") or {"heading": "Target", "points": []}
    cov_metrics = (payload.get("cover") or {}).get("metrics") or [{"value": "100%"}]
    hero_m = info.get("heroMetric") or {"value": cov_metrics[0].get("value", "100%"), "label": payload.get("topic", "")}
    cx, cy = x + w / 2, y + h / 2
    gap = max(8.0, 12.0 * s)
    f1 = max(14.0, 19.0 * s)
    f2 = max(16.0, 23.0 * s)
    f0 = max(13.0, 17.0 * s)

    def card(rx: float, ry: float, rw: float, rh: float, fill: str = "", stroke: str = "", sw: float = 1.8, radius: int = 14) -> str:
        fc = fill or pal["surfaceBg"]
        sc = stroke or pal["surfaceBorder"]
        return f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" rx="{radius}" fill="{_e(fc)}" stroke="{_e(sc)}" stroke-width="{sw}"/>'

    def txt(content: str, tx: float, ty: float, sz: float, fill: str = "", wt: int = 700, anchor: str = "start", serif: bool = False) -> str:
        fc = fill or pal["ink"]
        ff = "Georgia, 'Times New Roman', serif" if serif else "Segoe UI, system-ui, sans-serif"
        return f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{sz:.1f}" font-weight="{wt}" fill="{_e(fc)}" text-anchor="{anchor}" font-family="{ff}">{_e(content)}</text>'

    if slug == "explainer":
        items = (steps or pillars)[:3]
        rh = (h - gap * 2) / max(1, len(items))
        out = []
        for i, it in enumerate(items):
            ry = y + i * (rh + gap)
            ox = x + i * (14 * s)
            rw = w - i * (14 * s)
            mid = i == 1
            if i > 0:
                out.append(f'<line x1="{x + 30*s:.1f}" y1="{ry - gap:.1f}" x2="{ox + 30*s:.1f}" y2="{ry:.1f}" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>')
            out.append(card(ox, ry, rw, rh, pal["accent"] if mid else pal["surfaceBg"], pal["accent"] if mid else pal["surfaceBorder"]))
            out.append(f'<circle cx="{ox + 30*s:.1f}" cy="{ry + rh/2:.1f}" r="{17*s:.1f}" fill="{_e("#FFFFFF" if mid else pal["accent"])}"/>')
            out.append(txt(it.get("code") or f"0{i+1}", ox + 30*s, ry + rh/2 + 6*s, f1, pal["accent"] if mid else "#FFFFFF", 900, "middle"))
            out.append(txt(_trunc(it.get("title", ""), max(10, int((rw - 72*s) / (f2 * 0.56)))), ox + 58*s, ry + rh*0.44, f2, "#FFFFFF" if mid else pal["inkStrong"], 800))
            out.append(txt(_trunc(it.get("body", ""), max(12, int((rw - 72*s) / (f0 * 0.52)))), ox + 58*s, ry + rh*0.77, f0, "#FFFFFF" if mid else pal["muted"], 500))
        return "".join(out)

    if slug == "what-is-this":
        items = pillars[:3]
        out = [
            card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2.2, 18),
            f'<rect x="{x + 18*s:.1f}" y="{y + 14*s:.1f}" width="{182*s:.1f}" height="{30*s:.1f}" rx="15" fill="{_e(pal["accent"])}"/>',
            txt("NOUN / CONCEPT", x + 109*s, y + 34*s, f0, "#FFFFFF", 900, "middle"),
            txt(_trunc(f"/{payload.get('keywordName', 'term').lower()}/", 22), x + w - 18*s, y + 36*s, f1, pal["muted"], 600, "end", True),
            f'<line x1="{x + 18*s:.1f}" y1="{y + 56*s:.1f}" x2="{x + w - 18*s:.1f}" y2="{y + 56*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="1.5"/>',
        ]
        row_h = (h - 70 * s) / max(1, len(items))
        for idx, p in enumerate(items):
            ry = y + 62 * s + idx * row_h
            out.append(f'<circle cx="{x + 28*s:.1f}" cy="{ry + row_h*0.45:.1f}" r="{6*s:.1f}" fill="{_e(pal["secondary"])}"/>')
            out.append(txt(_trunc(f'{p.get("title","")}: {p.get("body","")}', max(16, int((w - 58*s) / (f1 * 0.52)))), x + 46*s, ry + row_h*0.52, f1, pal["ink"], 600))
        return "".join(out)

    if slug == "how-it-works":
        items = (steps or pillars)[:4]
        cw = (w - gap * 3) / 4
        nh = min(h * 0.72, 165 * s)
        ny = cy - nh / 2
        out = []
        for idx, st in enumerate(items):
            nx = x + idx * (cw + gap)
            is_final = idx == len(items) - 1
            if idx < len(items) - 1:
                out.append(f'<line x1="{nx + cw:.1f}" y1="{cy:.1f}" x2="{nx + cw + gap:.1f}" y2="{cy:.1f}" stroke="{_e(pal["accent"])}" stroke-width="3"/>')
            out.append(card(nx, ny, cw, nh, pal["accent"] if is_final else pal["surfaceBg"], pal["accent"] if is_final else pal["secondary"], 2, 14))
            out.append(f'<circle cx="{nx + cw/2:.1f}" cy="{ny + 28*s:.1f}" r="{14*s:.1f}" fill="{_e("#FFFFFF" if is_final else pal["accent"])}"/>')
            out.append(txt(str(idx + 1), nx + cw/2, ny + 33*s, f1 * 0.9, pal["accent"] if is_final else "#FFFFFF", 900, "middle"))
            out.append(txt(_trunc(st.get("title", ""), max(8, int(cw / (f1 * 0.6)))), nx + cw/2, ny + nh*0.62, f1 * 0.95, "#FFFFFF" if is_final else pal["inkStrong"], 800, "middle"))
            out.append(txt(_trunc(st.get("tag") or "STEP", 9), nx + cw/2, ny + nh*0.84, f0, "#FFFFFF" if is_final else pal["muted"], 700, "middle"))
        return "".join(out)

    if slug == "simplified":
        items = pillars[:3]
        bw = (w - 56 * s - gap * 2) / 3
        by, bh = y + 48 * s, h - 68 * s
        out = [
            f'<rect x="{x + 14*s:.1f}" y="{y + 12*s:.1f}" width="{w - 28*s:.1f}" height="{h - 24*s:.1f}" rx="24" fill="{_e(pal["secondary"])}" fill-opacity="0.16" transform="rotate(-1.8 {cx:.1f} {cy:.1f})"/>',
            card(x + 10*s, y + 6*s, w - 20*s, h - 12*s, pal["surfaceBg"], pal["accent"], 2.2, 22),
            txt("EXPLAINED WITH ZERO JARGON", cx, y + 34*s, f1 * 0.85, pal["accent"], 900, "middle"),
        ]
        for idx, p in enumerate(items):
            bx = x + 28 * s + idx * (bw + gap)
            out.append(card(bx, by, bw, bh, pal.get("canvasBgAlt", pal["canvasBg"]), pal["surfaceBorder"], 1.5, 16))
            out.append(txt(f"0{idx+1}", bx + bw/2, by + bh*0.36, f2 * 1.4, pal["accent"], 900, "middle"))
            out.append(txt(_trunc(p.get("title", ""), max(10, int(bw / (f1 * 0.56)))), bx + bw/2, by + bh*0.72, f1 * 0.9, pal["inkStrong"], 700, "middle"))
        return "".join(out)

    if slug == "knowledge":
        items = pillars[:2]
        initial = str(payload.get("topic") or "K").strip()[:1].upper() or "K"
        out = [
            card(x, y, w, h, pal["surfaceBg"], pal["ink"], 2, 10),
            f'<rect x="{x + 16*s:.1f}" y="{y + 16*s:.1f}" width="{48*s:.1f}" height="{48*s:.1f}" rx="6" fill="{_e(pal["accent"])}"/>',
            txt(initial, x + 40*s, y + 50*s, 30*s, "#FFFFFF", 900, "middle", True),
            txt("EVERGREEN FOUNDATION BRIEF", x + 78*s, y + 36*s, f1 * 0.9, pal["accent"], 900),
            txt(_trunc(hero_m.get("label", ""), 38), x + 78*s, y + 56*s, f1 * 0.9, pal["muted"], 600, "start", True),
        ]
        bw = (w - 40 * s) / 2
        by = y + 76 * s
        for idx, p in enumerate(items):
            bx = x + 16 * s + idx * (bw + 8 * s)
            out.append(card(bx, by, bw, h - 92*s, pal["canvasBg"], pal["hairline"], 1.2, 8))
            out.append(txt(_trunc(p.get("title", ""), max(10, int(bw / (f1 * 0.55)))), bx + 12*s, by + 26*s, f1, pal["inkStrong"], 800, "start", True))
            out.append(txt(_trunc(p.get("body", ""), max(14, int(bw / (f1 * 0.45)))), bx + 12*s, by + 50*s, f1 * 0.86, pal["body"], 500))
        return "".join(out)

    if slug in ("glossary", "cheat-sheet"):
        items = pillars[:4]
        if slug == "cheat-sheet":
            cw, ch = (w - 28 * s - gap) / 2, (h - 46 * s - gap) / 2
            out = [
                card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2, 14),
                f'<polygon points="{x + w - 34*s:.1f},{y:.1f} {x + w:.1f},{y + 34*s:.1f} {x + w - 34*s:.1f},{y + 34*s:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.3"/>',
                txt("ONE-PAGE REFERENCE MATRIX", x + 16*s, y + 26*s, f1 * 0.85, pal["accent"], 900),
            ]
            for idx, p in enumerate(items):
                bx = x + 14 * s + (idx % 2) * (cw + gap)
                by = y + 38 * s + (idx // 2) * (ch + gap)
                out.append(card(bx, by, cw, ch, pal["canvasBg"], pal["hairline"], 1.2, 8))
                out.append(txt(_trunc(p.get("title", ""), max(10, int((cw - 18*s)/(f1*0.52)))), bx + 10*s, by + ch*0.44, f1 * 0.92, pal["inkStrong"], 800))
                out.append(txt(_trunc(p.get("body", ""), max(12, int((cw - 18*s)/(f1*0.46)))), bx + 10*s, by + ch*0.78, f1 * 0.8, pal["muted"], 500))
            return "".join(out)
        cw, ch = (w - gap) / 2, (h - gap) / 2
        out = []
        for idx, p in enumerate(items):
            bx = x + (idx % 2) * (cw + gap)
            by = y + (idx // 2) * (ch + gap)
            out.append(card(bx, by, cw, ch, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 14))
            out.append(f'<rect x="{bx + 12*s:.1f}" y="{by + 12*s:.1f}" width="{26*s:.1f}" height="{26*s:.1f}" rx="6" fill="{_e(pal["accent"] if idx % 2 == 0 else pal["secondary"])}"/>')
            out.append(txt(["A", "B", "C", "D"][idx], bx + 25*s, by + 30*s, f1 * 0.95, "#FFFFFF", 900, "middle"))
            out.append(txt(_trunc(p.get("title", ""), max(10, int((cw - 56*s)/(f1*0.54)))), bx + 46*s, by + 30*s, f1, pal["inkStrong"], 800))
            out.append(txt(_trunc(p.get("body", ""), max(12, int((cw - 24*s)/(f1*0.46)))), bx + 12*s, by + ch*0.72, f1 * 0.84, pal["muted"], 500))
        return "".join(out)

    if slug == "faq":
        q1 = (pillars[0].get("title", "") if pillars else "How does it work?")
        a1 = (pillars[0].get("body", "") if pillars else hero_m.get("label", ""))
        q2 = (pillars[1].get("title", "") if len(pillars) > 1 else "What to check?")
        bh = (h - gap * 2) / 3
        return "".join([
            card(x, y, w * 0.82, bh, pal["surfaceBg"], pal["accent"], 2, 18),
            txt("Q1:", x + 16*s, y + bh*0.58, f2, pal["accent"], 900),
            txt(_trunc(q1 if q1.endswith("?") else q1 + "?", int((w*0.74)/(f1*0.52))), x + 52*s, y + bh*0.58, f1, pal["inkStrong"], 700),
            card(x + w*0.14, y + bh + gap, w*0.86, bh, pal["accent"], pal["accent"], 2, 18),
            txt("A:", x + w*0.14 + 16*s, y + bh + gap + bh*0.58, f2, "#FFFFFF", 900),
            txt(_trunc(a1, int((w*0.74)/(f1*0.5))), x + w*0.14 + 44*s, y + bh + gap + bh*0.58, f1, "#FFFFFF", 600),
            card(x, y + (bh + gap)*2, w*0.76, bh, pal["surfaceBg"], pal["surfaceBorder"], 1.5, 18),
            txt("Q2:", x + 16*s, y + (bh + gap)*2 + bh*0.58, f2, pal["secondary"], 900),
            txt(_trunc(q2 if q2.endswith("?") else q2 + "?", int((w*0.66)/(f1*0.52))), x + 52*s, y + (bh + gap)*2 + bh*0.58, f1, pal["ink"], 700),
        ])

    if slug == "data":
        vals = (bars or [{"label": "Q1", "pct": 38, "display": "38%"}, {"label": "Q2", "pct": 56, "display": "56%"}, {"label": "Q3", "pct": 74, "display": "74%"}, {"label": "Q4", "pct": 95, "display": "95%"}])[:4]
        base_y, max_h = y + h * 0.82, h * 0.58
        col_w = (w - 40 * s) / max(1, len(vals))
        pts, bp = [], []
        for i, b in enumerate(vals):
            bw = min(54 * s, col_w * 0.58)
            bx = x + 20 * s + i * col_w + (col_w - bw) / 2
            pct = max(15.0, min(100.0, float(b.get("pct", 50)))) / 100.0
            bh = max_h * pct
            pts.append(f"{bx + bw/2:.1f},{base_y - bh - 10*s:.1f}")
            col = pal["accent"] if i == len(vals) - 1 else pal["secondary"]
            op = "1" if i == len(vals) - 1 else "0.65"
            bp.append(f'<rect x="{bx:.1f}" y="{base_y - bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="7" fill="{_e(col)}" fill-opacity="{op}"/>')
            bp.append(txt(_trunc(b.get("display", ""), 10), bx + bw/2, base_y - bh - 16*s, f1*0.88, pal["inkStrong"], 900, "middle"))
            bp.append(txt(_trunc(b.get("label", ""), 11), bx + bw/2, base_y + 20*s, f0, pal["muted"], 600, "middle"))
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 16),
            f'<line x1="{x + 18*s:.1f}" y1="{base_y:.1f}" x2="{x + w - 18*s:.1f}" y2="{base_y:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="2"/>',
            "".join(bp),
            f'<polyline points="{" ".join(pts)}" fill="none" stroke="{_e(pal["inkStrong"])}" stroke-width="2.5" stroke-dasharray="5 4"/>',
        ])

    if slug == "statistics":
        pct = max(12.0, min(96.0, float((bars[0].get("pct", 72) if bars else 72))))
        filled = round((pct / 100.0) * 40)
        gw = w * 0.52
        cx0, cy0 = gw / 10.0, (h - 32 * s) / 4.0
        dots = []
        for i in range(40):
            dx = x + 18 * s + (i % 10) * cx0 + cx0 * 0.4
            dy = y + 18 * s + (i // 10) * cy0 + cy0 * 0.45
            dots.append(f'<circle cx="{dx:.1f}" cy="{dy:.1f}" r="{min(cx0, cy0)*0.32:.1f}" fill="{_e(pal["accent"] if i < filled else pal["surfaceBorder"])}"/>')
        rx = x + w * 0.76
        rr = min(w * 0.16, h * 0.32)
        circ = 2 * math.pi * rr
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 16),
            "".join(dots),
            f'<circle cx="{rx:.1f}" cy="{cy:.1f}" r="{rr:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{12*s:.1f}"/>',
            f'<circle cx="{rx:.1f}" cy="{cy:.1f}" r="{rr:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="{12*s:.1f}" stroke-dasharray="{circ*pct/100:.1f} {circ:.1f}" transform="rotate(-90 {rx:.1f} {cy:.1f})"/>',
            txt(_trunc(hero_m.get("value", ""), 9), rx, cy + 6*s, f2 * 1.15, pal["inkStrong"], 900, "middle"),
        ])

    if slug == "analytical":
        s1 = (steps[0].get("title", "Driver A") if steps else "Primary Driver")
        s2 = (steps[1].get("title", "Driver B") if len(steps) > 1 else "Structural Shift")
        lw, rx, rw = w * 0.42, x + w * 0.58, w * 0.42
        return "".join([
            f'<path d="M{x + lw:.1f} {y + h*0.25:.1f} L{cx:.1f} {cy:.1f} L{rx:.1f} {cy:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="3"/>',
            f'<path d="M{x + lw:.1f} {y + h*0.75:.1f} L{cx:.1f} {cy:.1f}" fill="none" stroke="{_e(pal["secondary"])}" stroke-width="3"/>',
            card(x, y + 6*s, lw, h * 0.4, pal["surfaceBg"], pal["accent"], 1.8, 12),
            txt("DRIVER A", x + 12*s, y + 26*s, f1 * 0.78, pal["accent"], 900),
            txt(_trunc(s1, int(lw/(f1*0.55))), x + 12*s, y + h*0.29, f1 * 0.92, pal["inkStrong"], 700),
            card(x, y + h*0.54, lw, h * 0.4, pal["surfaceBg"], pal["secondary"], 1.8, 12),
            txt("DRIVER B", x + 12*s, y + h*0.54 + 20*s, f1 * 0.78, pal["secondary"], 900),
            txt(_trunc(s2, int(lw/(f1*0.55))), x + 12*s, y + h*0.83, f1 * 0.92, pal["inkStrong"], 700),
            card(rx, y + h*0.18, rw, h * 0.64, pal["accent"], pal["accent"], 2, 16),
            txt("NET OUTCOME", rx + rw/2, y + h*0.38, f1 * 0.8, "#FFFFFF", 800, "middle"),
            txt(_trunc(hero_m.get("value", ""), 12), rx + rw/2, y + h*0.62, f2 * 1.4, "#FFFFFF", 900, "middle"),
        ])

    if slug == "facts":
        items = pillars[:3]
        rh = (h - gap * 2) / max(1, len(items))
        out = []
        for i, it in enumerate(items):
            ry = y + i * (rh + gap)
            out.append(card(x, ry, w, rh, pal["surfaceBg"], pal["secondary"], 1.6, 12))
            out.append(f'<circle cx="{x + 26*s:.1f}" cy="{ry + rh/2:.1f}" r="{13*s:.1f}" fill="#059669"/>')
            out.append(txt("✓", x + 26*s, ry + rh/2 + 5*s, f1, "#FFFFFF", 900, "middle"))
            out.append(txt(_trunc(it.get("title", ""), int((w - 60*s)/(f1*0.55))), x + 48*s, ry + rh*0.46, f1, pal["inkStrong"], 800))
            out.append(txt(_trunc(it.get("body", ""), int((w - 60*s)/(f1*0.48))), x + 48*s, ry + rh*0.78, f1 * 0.86, pal["muted"], 500))
        return "".join(out)

    if slug == "myth-vs-fact":
        myth = (left_col.get("points") or [pillars[0].get("title", "Misconception") if pillars else "Myth"])[0]
        fact = (right_col.get("points") or [pillars[1].get("title", "Reality") if len(pillars) > 1 else "Fact"])[0]
        bw = (w - gap) / 2
        return "".join([
            card(x, y, bw, h, pal["surfaceBg"], "#EF4444", 2.4, 16),
            f'<rect x="{x + 12*s:.1f}" y="{y + 12*s:.1f}" width="{96*s:.1f}" height="{28*s:.1f}" rx="14" fill="#EF4444"/>',
            txt("✗ MYTH", x + 60*s, y + 31*s, f0, "#FFFFFF", 900, "middle"),
            txt(_trunc(myth, int((bw - 24*s)/(f1*0.54))), x + 14*s, y + h*0.56, f1, pal["inkStrong"], 700),
            f'<line x1="{x + 14*s:.1f}" y1="{y + h*0.54:.1f}" x2="{x + bw - 14*s:.1f}" y2="{y + h*0.54:.1f}" stroke="#EF4444" stroke-opacity="0.55" stroke-width="2"/>',
            card(x + bw + gap, y, bw, h, pal["surfaceBg"], "#10B981", 2.4, 16),
            f'<rect x="{x + bw + gap + 12*s:.1f}" y="{y + 12*s:.1f}" width="{96*s:.1f}" height="{28*s:.1f}" rx="14" fill="#059669"/>',
            txt("✓ FACT", x + bw + gap + 60*s, y + 31*s, f0, "#FFFFFF", 900, "middle"),
            txt(_trunc(fact, int((bw - 24*s)/(f1*0.52))), x + bw + gap + 14*s, y + h*0.56, f1, pal["inkStrong"], 800),
        ])

    if slug == "fact-check":
        r = min(w * 0.36, h * 0.62)
        gy = y + h * 0.72
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2, 16),
            f'<path d="M{cx - r:.1f} {gy:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {gy:.1f}" fill="none" stroke="{_e(pal["surfaceBorder"])}" stroke-width="{18*s:.1f}" stroke-linecap="round"/>',
            f'<path d="M{cx + r*0.3:.1f} {gy - r*0.94:.1f} A{r:.1f} {r:.1f} 0 0 1 {cx + r:.1f} {gy:.1f}" fill="none" stroke="#10B981" stroke-width="{18*s:.1f}" stroke-linecap="round"/>',
            f'<line x1="{cx:.1f}" y1="{gy:.1f}" x2="{cx + r*0.62:.1f}" y2="{gy - r*0.58:.1f}" stroke="{_e(pal["accent"])}" stroke-width="5" stroke-linecap="round"/>',
            f'<circle cx="{cx:.1f}" cy="{gy:.1f}" r="{9*s:.1f}" fill="{_e(pal["inkStrong"])}"/>',
            txt("CLAIM AUDIT: VERIFIED", cx, y + h*0.9, f1, "#059669", 900, "middle"),
        ])

    if slug == "one-number-decoded":
        top_h = h * 0.54
        low_h = h - top_h - gap
        cw = (w - gap) / 2
        return "".join([
            card(x, y, w, top_h, pal["accent"], pal["accent"], 2, 16),
            txt(_trunc(hero_m.get("value", ""), 14), cx, y + top_h*0.62, max(30.0, 52.0*s), "#FFFFFF", 900, "middle"),
            txt(_trunc(hero_m.get("label", ""), 42), cx, y + top_h*0.86, f1*0.85, "#FFFFFF", 600, "middle"),
            card(x, y + top_h + gap, cw, low_h, pal["surfaceBg"], "#10B981", 1.8, 12),
            txt("WHAT IT COUNTS", x + 12*s, y + top_h + gap + 22*s, f1*0.78, "#059669", 900),
            txt(_trunc((left_col.get("points") or ["Official base"])[0], int((cw - 24*s)/(f1*0.5))), x + 12*s, y + top_h + gap + low_h*0.72, f1*0.9, pal["ink"], 600),
            card(x + cw + gap, y + top_h + gap, cw, low_h, pal["surfaceBg"], "#EF4444", 1.8, 12),
            txt("WHAT IT HIDES", x + cw + gap + 12*s, y + top_h + gap + 22*s, f1*0.78, "#EF4444", 900),
            txt(_trunc((right_col.get("points") or ["Caveats"])[0], int((cw - 24*s)/(f1*0.5))), x + cw + gap + 12*s, y + top_h + gap + low_h*0.72, f1*0.9, pal["ink"], 600),
        ])

    if slug == "paradox":
        b1 = bars[0] if bars else {"label": "Metric A", "display": "92%"}
        b2 = bars[1] if len(bars) > 1 else {"label": "Metric B", "display": "18%"}
        cw = w * 0.42
        return "".join([
            card(x, y + 10*s, cw, h - 20*s, pal["surfaceBg"], pal["secondary"], 2.2, 16),
            txt(_trunc(b1.get("display", ""), 10), x + cw/2, y + h*0.48, f2*1.6, pal["secondary"], 900, "middle"),
            txt(_trunc(b1.get("label", ""), 18), x + cw/2, y + h*0.74, f1*0.85, pal["body"], 700, "middle"),
            f'<polygon points="{cx:.1f},{cy - 26*s:.1f} {cx + 26*s:.1f},{cy:.1f} {cx:.1f},{cy + 26*s:.1f} {cx - 26*s:.1f},{cy:.1f}" fill="{_e(pal["accent"])}"/>',
            txt("VS", cx, cy + 5*s, f1*0.88, "#FFFFFF", 900, "middle"),
            card(x + w - cw, y + 10*s, cw, h - 20*s, pal["surfaceBg"], pal["accent"], 2.2, 16),
            txt(_trunc(b2.get("display", ""), 10), x + w - cw/2, y + h*0.48, f2*1.6, pal["accent"], 900, "middle"),
            txt(_trunc(b2.get("label", ""), 18), x + w - cw/2, y + h*0.74, f1*0.85, pal["body"], 700, "middle"),
        ])

    if slug == "ranking-top-n":
        items = (bars or [{"label": p.get("title", ""), "display": f"#{i+1}"} for i, p in enumerate(pillars)])[:3]
        pw = (w - gap * 2) / 3
        base = y + h * 0.9
        out = []
        for slot, r_idx in enumerate((1, 0, 2)):
            item = items[r_idx] if r_idx < len(items) else (items[0] if items else {"label": ""})
            px = x + slot * (pw + gap)
            ph = h * (0.72 if r_idx == 0 else (0.54 if r_idx == 1 else 0.40))
            win = r_idx == 0
            out.append(f'<rect x="{px:.1f}" y="{base - ph:.1f}" width="{pw:.1f}" height="{ph:.1f}" rx="12" fill="{_e(pal["accent"] if win else pal["surfaceBg"])}" stroke="{_e(pal["accent"] if win else pal["surfaceBorder"])}" stroke-width="2"/>')
            out.append(txt(f"#{r_idx + 1}", px + pw/2, base - ph + 28*s, f2*1.25, "#FFFFFF" if win else pal["accent"], 900, "middle"))
            out.append(txt(_trunc(item.get("label", ""), max(8, int(pw/(f1*0.56)))), px + pw/2, base - 16*s, f1*0.82, "#FFFFFF" if win else pal["inkStrong"], 700, "middle"))
        return "".join(out)

    if slug in ("comparison", "winners-losers", "before-after", "counterpoint"):
        bw = (w - gap) / 2
        if slug == "winners-losers":
            return "".join([
                card(x, y, bw, h, pal["surfaceBg"], "#059669", 2.2, 16),
                txt("▲ WINNERS", x + 14*s, y + 28*s, f1*0.88, "#059669", 900),
                txt(_trunc((left_col.get("points") or [""])[0], int((bw - 24*s)/(f1*0.52))), x + 14*s, y + h*0.56, f1*0.92, pal["inkStrong"], 700),
                card(x + bw + gap, y, bw, h, pal["surfaceBg"], "#DC2626", 2.2, 16),
                txt("▼ LOSERS", x + bw + gap + 14*s, y + 28*s, f1*0.88, "#DC2626", 900),
                txt(_trunc((right_col.get("points") or [""])[0], int((bw - 24*s)/(f1*0.52))), x + bw + gap + 14*s, y + h*0.56, f1*0.92, pal["inkStrong"], 700),
            ])
        if slug == "before-after":
            return "".join([
                card(x, y + 6*s, w*0.43, h - 12*s, pal["canvasBg"], pal["muted"], 1.8, 14),
                txt("BEFORE", x + 14*s, y + 32*s, f1*0.85, pal["muted"], 900),
                txt(_trunc((left_col.get("points") or [left_col.get("heading", "")])[0], int((w*0.43 - 24*s)/(f1*0.5))), x + 14*s, cy + 12*s, f1*0.92, pal["body"], 600),
                f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{18*s:.1f}" fill="{_e(pal["accent"])}"/>',
                txt("→", cx, cy + 6*s, f2*1.1, "#FFFFFF", 900, "middle"),
                card(x + w*0.57, y + 6*s, w*0.43, h - 12*s, pal["surfaceBg"], pal["accent"], 2.5, 14),
                txt("AFTER", x + w*0.57 + 14*s, y + 32*s, f1*0.85, pal["accent"], 900),
                txt(_trunc((right_col.get("points") or [right_col.get("heading", "")])[0], int((w*0.43 - 24*s)/(f1*0.5))), x + w*0.57 + 14*s, cy + 12*s, f1*0.92, pal["inkStrong"], 800),
            ])
        if slug == "counterpoint":
            return "".join([
                card(x, y, bw, h, pal["surfaceBg"], pal["hairline"], 1.8, 14),
                txt("MAINSTREAM CLAIM", x + 12*s, y + 28*s, f1*0.78, pal["muted"], 900),
                txt(_trunc((left_col.get("points") or [left_col.get("heading", "")])[0], int((bw - 24*s)/(f1*0.52))), x + 12*s, cy + 10*s, f1*0.92, pal["ink"], 600, "start", True),
                card(x + bw + gap, y, bw, h, pal["accent"], pal["accent"], 2, 14),
                txt("COUNTERPOINT", x + bw + gap + 12*s, y + 28*s, f1*0.78, "#FFFFFF", 900),
                txt(_trunc((right_col.get("points") or [right_col.get("heading", "")])[0], int((bw - 24*s)/(f1*0.52))), x + bw + gap + 12*s, cy + 10*s, f1*0.92, "#FFFFFF", 800, "start", True),
            ])
        return "".join([
            card(x, y, bw, h, pal["surfaceBg"], pal["accent"], 2, 16),
            txt(_trunc(left_col.get("heading", "Option A"), 18), x + 14*s, y + 30*s, f1, pal["accent"], 900),
            txt(_trunc((left_col.get("points") or [""])[0], int((bw - 24*s)/(f1*0.52))), x + 14*s, y + h*0.58, f1*0.9, pal["ink"], 600),
            card(x + bw + gap, y, bw, h, pal["surfaceBg"], pal["secondary"], 2, 16),
            txt(_trunc(right_col.get("heading", "Option B"), 18), x + bw + gap + 14*s, y + 30*s, f1, pal["secondary"], 900),
            txt(_trunc((right_col.get("points") or [""])[0], int((bw - 24*s)/(f1*0.52))), x + bw + gap + 14*s, y + h*0.58, f1*0.9, pal["ink"], 600),
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{17*s:.1f}" fill="{_e(pal["inkStrong"])}"/>',
            txt("VS", cx, cy + 5*s, f1*0.85, "#FFFFFF", 900, "middle"),
        ])

    if slug == "timeline":
        items = (steps or pillars)[:4]
        x1, x2 = x + 28 * s, x + w - 28 * s
        out = [card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 16), f'<line x1="{x1:.1f}" y1="{cy:.1f}" x2="{x2:.1f}" y2="{cy:.1f}" stroke="{_e(pal["accent"])}" stroke-width="3.5" stroke-dasharray="6 5"/>']
        for idx, st in enumerate(items):
            px = x1 + (x2 - x1) * (idx / max(1, len(items) - 1))
            above = idx % 2 == 0
            out.append(f'<circle cx="{px:.1f}" cy="{cy:.1f}" r="{12*s:.1f}" fill="{_e(pal["secondary"] if idx == len(items) - 1 else pal["accent"])}" stroke="{_e(pal["surfaceBg"])}" stroke-width="3"/>')
            out.append(txt(_trunc(st.get("code") or f"T{idx+1}", 8), px, cy - 22*s if above else cy + 32*s, f1*0.82, pal["accent"], 900, "middle"))
            out.append(txt(_trunc(st.get("title", ""), 13), px, cy - 40*s if above else cy + 50*s, f1*0.8, pal["inkStrong"], 700, "middle"))
        return "".join(out)

    if slug == "then-vs-now":
        xl, xr = x + w * 0.16, x + w * 0.84
        b0 = bars[0] if bars else {"display": hero_m.get("value", "")}
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 16),
            f'<line x1="{xl:.1f}" y1="{y + 34*s:.1f}" x2="{xl:.1f}" y2="{y + h - 18*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="2"/>',
            f'<line x1="{xr:.1f}" y1="{y + 34*s:.1f}" x2="{xr:.1f}" y2="{y + h - 18*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-width="2"/>',
            txt("THEN", xl, y + 24*s, f1*0.85, pal["muted"], 900, "middle"),
            txt("NOW", xr, y + 24*s, f1*0.85, pal["accent"], 900, "middle"),
            f'<line x1="{xl:.1f}" y1="{y + h*0.72:.1f}" x2="{xr:.1f}" y2="{y + h*0.36:.1f}" stroke="{_e(pal["accent"])}" stroke-width="4"/>',
            f'<circle cx="{xl:.1f}" cy="{y + h*0.72:.1f}" r="{7*s:.1f}" fill="{_e(pal["muted"])}"/>',
            f'<circle cx="{xr:.1f}" cy="{y + h*0.36:.1f}" r="{9*s:.1f}" fill="{_e(pal["accent"])}"/>',
            txt(_trunc(b0.get("display", ""), 14), cx, y + h*0.25, f2, pal["inkStrong"], 900, "middle"),
        ])

    if slug == "roadmap":
        items = (steps or pillars)[:3]
        out = [
            card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 16),
            f'<path d="M{x + 28*s:.1f} {y + h*0.78:.1f} Q{cx:.1f} {y + h*0.65:.1f} {x + w - 28*s:.1f} {y + h*0.24:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="4" stroke-linecap="round"/>',
        ]
        for idx, st in enumerate(items):
            t = idx / max(1, len(items) - 1)
            px = x + 36 * s + (w - 72 * s) * t
            py = y + h * (0.76 - t * 0.5)
            anch = "start" if idx == 0 else ("end" if idx == len(items) - 1 else "middle")
            out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{10*s:.1f}" fill="{_e(pal["secondary"] if idx == len(items) - 1 else pal["accent"])}" stroke="{_e(pal["surfaceBg"])}" stroke-width="3"/>')
            out.append(txt(_trunc(st.get("title", ""), 15), px, py - 18*s, f1*0.85, pal["inkStrong"], 800, anch))
        return "".join(out)

    if slug in ("state-of-play", "insights", "why-it-matters"):
        rc = min(w * 0.16, h * 0.34)
        rx = x + rc + 24 * s
        items = (bars if slug == "state-of-play" else pillars)[:3]
        out = [card(x, y, w, h, pal["surfaceBg"], pal["secondary"] if slug == "state-of-play" else pal["accent"], 2, 16)]
        for mul in (1.0, 0.62, 0.25):
            out.append(f'<circle cx="{rx:.1f}" cy="{cy:.1f}" r="{rc*mul:.1f}" fill="{"none" if mul > 0.3 else _e(pal["accent"])}" stroke="{_e(pal["secondary"] if slug == "state-of-play" else pal["accent"])}" stroke-width="2.5"/>')
        for idx, it in enumerate(items):
            ry = y + 20 * s + idx * ((h - 28 * s) / 3)
            label = it.get("label") or it.get("title") or ""
            out.append(txt(f"• {_trunc(label, max(12, int((w - rc*2 - 64*s)/(f1*0.55))))}", rx + rc + 20*s, ry + 18*s, f1*0.92, pal["inkStrong"], 700))
        return "".join(out)

    if slug == "case-study":
        items = pillars[:3]
        out = [
            f'<path d="M{x:.1f} {y:.1f} L{x + 130*s:.1f} {y:.1f} L{x + 150*s:.1f} {y + 20*s:.1f} L{x + w:.1f} {y + 20*s:.1f} L{x + w:.1f} {y + h:.1f} L{x:.1f} {y + h:.1f} Z" fill="{_e(pal["surfaceBg"])}" stroke="{_e(pal["accent"])}" stroke-width="2.2"/>',
            txt("CASE #01", x + 14*s, y + 15*s, f1*0.78, pal["accent"], 900),
        ]
        for idx, p in enumerate(items):
            ry = y + 36 * s + idx * ((h - 46 * s) / 3)
            out.append(txt(f"• {_trunc(p.get('title', ''), int((w - 32*s)/(f1*0.52)))}", x + 16*s, ry + 16*s, f1*0.92, pal["inkStrong"], 700, "start", True))
        return "".join(out)

    if slug == "profile":
        words = [w0 for w0 in str((payload.get("cover") or {}).get("title") or payload.get("topic") or "PR").split() if w0]
        initials = "".join(w0[0].upper() for w0 in words[:2]) or "PR"
        r = min(w * 0.16, h * 0.34)
        px = x + r + 24 * s
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2.2, 10),
            f'<circle cx="{px:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{_e(pal["accent"])}" fill-opacity="0.14" stroke="{_e(pal["accent"])}" stroke-width="2.5"/>',
            txt(initials, px, cy + 10*s, f2*1.6, pal["accent"], 900, "middle", True),
            txt(_trunc(hero_m.get("value", ""), 22), px + r + 20*s, cy - 10*s, f2*1.15, pal["inkStrong"], 900, "start", True),
            txt(_trunc(hero_m.get("label", ""), 34), px + r + 20*s, cy + 18*s, f1*0.9, pal["body"], 500, "start", True),
        ])

    if slug == "quote":
        qt = (payload.get("cover") or {}).get("title") or payload.get("topic", "")
        return "".join([
            card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2.2, 14),
            f'<rect x="{x + 16*s:.1f}" y="{y + 18*s:.1f}" width="5" height="{h - 36*s:.1f}" rx="2.5" fill="{_e(pal["accent"])}"/>',
            txt(f'“{_trunc(qt, int((w - 58*s)/(f1*0.54)))}”', x + 36*s, cy - 4*s, f2*0.96, pal["inkStrong"], 700, "start", True),
            txt(f'— {_trunc(hero_m.get("value", ""), 34)}', x + 36*s, cy + 28*s, f1*0.88, pal["accent"], 700),
        ])

    if slug == "deep-dive":
        layers = (steps or pillars)[:3]
        rh = (h - gap * 2) / max(1, len(layers))
        out = []
        for idx, it in enumerate(layers):
            ry = y + idx * (rh + gap)
            inset = idx * 14 * s
            last = idx == len(layers) - 1
            out.append(card(x + inset, ry, w - inset*2, rh, pal["accent"] if last else pal["surfaceBg"], pal["accent"], 1.8, 12))
            out.append(txt(["SURFACE", "MECHANISM", "BEDROCK"][idx], x + inset + 14*s, ry + rh*0.6, f1*0.8, "#FFFFFF" if last else pal["accent"], 900))
            out.append(txt(_trunc(it.get("title", ""), int((w - inset*2 - 110*s)/(f1*0.54))), x + inset + 98*s, ry + rh*0.6, f1*0.92, "#FFFFFF" if last else pal["inkStrong"], 700))
        return "".join(out)

    if slug == "policy-primer":
        items = (steps or pillars)[:3]
        cw = (w - gap * 2) / 3
        ped_h = 26 * s
        out = [f'<polygon points="{cx:.1f},{y:.1f} {x + w:.1f},{y + ped_h:.1f} {x:.1f},{y + ped_h:.1f}" fill="{_e(pal["accent"])}"/>']
        for idx, p in enumerate(items):
            bx = x + idx * (cw + gap)
            by = y + ped_h + 8 * s
            out.append(card(bx, by, cw, h - ped_h - 8*s, pal["surfaceBg"], pal["accent"], 1.8, 8))
            out.append(txt(_trunc(p.get("tag") or f"0{idx+1}", 12), bx + cw/2, by + 26*s, f1*0.78, pal["accent"], 900, "middle"))
            out.append(txt(_trunc(p.get("title", ""), max(8, int((cw - 14*s)/(f1*0.54)))), bx + cw/2, by + (h - ped_h)*0.58, f1*0.88, pal["inkStrong"], 700, "middle", True))
        return "".join(out)

    if slug in ("budget-breakdown", "cost-of-x"):
        items = bars[:4]
        colors = [pal["accent"], pal["secondary"], pal.get("gold", pal["ink"]), pal["muted"]]
        if slug == "cost-of-x":
            out = [
                card(x + w*0.08, y, w*0.84, h, pal["surfaceBg"], pal["accent"], 2, 10),
                txt("ITEMIZED COST RECEIPT", cx, y + 26*s, f1*0.8, pal["accent"], 900, "middle"),
                f'<line x1="{x + w*0.14:.1f}" y1="{y + 36*s:.1f}" x2="{x + w*0.86:.1f}" y2="{y + 36*s:.1f}" stroke="{_e(pal["hairline"])}" stroke-dasharray="4 4"/>',
            ]
            for idx, b in enumerate(items[:3]):
                ry = y + 58 * s + idx * ((h - 70 * s) / 3)
                out.append(txt(_trunc(b.get("label", ""), 22), x + w*0.14, ry, f1*0.88, pal["body"], 600))
                out.append(txt(_trunc(b.get("display", ""), 10), x + w*0.86, ry, f1*0.9, pal["inkStrong"], 900, "end"))
            return "".join(out)
        total_pct = max(1.0, sum(max(10.0, float(b.get("pct", 25))) for b in items))
        cur_x = x
        out = [card(x, y, w, h, pal["surfaceBg"], pal["surfaceBorder"], 1.8, 14)]
        for idx, b in enumerate(items):
            sw = (w * max(10.0, float(b.get("pct", 25)))) / total_pct
            out.append(f'<rect x="{cur_x:.1f}" y="{y + 8*s:.1f}" width="{max(4.0, sw - 3):.1f}" height="{24*s:.1f}" rx="6" fill="{_e(colors[idx % len(colors)])}"/>')
            cur_x += sw
        for idx, b in enumerate(items[:3]):
            ry = y + 48 * s + idx * ((h - 54 * s) / 3)
            out.append(f'<circle cx="{x + 14*s:.1f}" cy="{ry + 12*s:.1f}" r="{5*s:.1f}" fill="{_e(colors[idx % len(colors)])}"/>')
            out.append(txt(_trunc(b.get("label", ""), 24), x + 28*s, ry + 16*s, f1*0.9, pal["ink"], 600))
            out.append(txt(_trunc(b.get("display", ""), 12), x + w - 12*s, ry + 16*s, f1*0.9, pal["inkStrong"], 900, "end"))
        return "".join(out)

    if slug == "checklist":
        items = (steps or pillars)[:3]
        rh = (h - 24 * s) / max(1, len(items))
        out = [card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2, 14)]
        for idx, st in enumerate(items):
            ry = y + 14 * s + idx * rh
            fill_box = pal["secondary"] if idx < 2 else "none"
            out.append(f'<rect x="{x + 16*s:.1f}" y="{ry + 6*s:.1f}" width="{22*s:.1f}" height="{22*s:.1f}" rx="6" fill="{_e(fill_box)}" stroke="{_e(pal["secondary"])}" stroke-width="2"/>')
            if idx < 2:
                out.append(txt("✓", x + 27*s, ry + 22*s, f1*0.9, "#FFFFFF", 900, "middle"))
            out.append(txt(_trunc(st.get("title", ""), int((w - 56*s)/(f1*0.54))), x + 48*s, ry + 22*s, f1*0.94, pal["inkStrong"], 700))
        return "".join(out)

    if slug == "map":
        items = pillars[:3]
        pts = [(x + w*0.22, y + h*0.34), (x + w*0.54, y + h*0.62), (x + w*0.78, y + h*0.32)]
        out = [
            card(x, y, w, h, pal["surfaceBg"], pal["secondary"], 1.8, 16),
            f'<polygon points="{x + w*0.12:.1f},{y + h*0.45:.1f} {x + w*0.36:.1f},{y + h*0.16:.1f} {x + w*0.84:.1f},{y + h*0.22:.1f} {x + w*0.9:.1f},{y + h*0.72:.1f} {x + w*0.48:.1f},{y + h*0.84:.1f} {x + w*0.18:.1f},{y + h*0.74:.1f}" fill="{_e(pal.get("canvasBgAlt", pal["canvasBg"]))}" stroke="{_e(pal["surfaceBorder"])}" stroke-width="1.5"/>',
            f'<path d="M{pts[0][0]:.1f} {pts[0][1]:.1f} Q{cx:.1f} {y + 18*s:.1f} {pts[2][0]:.1f} {pts[2][1]:.1f}" fill="none" stroke="{_e(pal["accent"])}" stroke-width="2.5" stroke-dasharray="6 4"/>',
            f'<line x1="{pts[0][0]:.1f}" y1="{pts[0][1]:.1f}" x2="{pts[1][0]:.1f}" y2="{pts[1][1]:.1f}" stroke="{_e(pal["secondary"])}" stroke-width="2.5"/>',
        ]
        for idx, (px, py) in enumerate(pts):
            lbl = items[idx].get("title", f"Hub {idx+1}") if idx < len(items) else f"Hub {idx+1}"
            out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{8*s:.1f}" fill="{_e(pal["accent"])}" stroke="#FFFFFF" stroke-width="2.5"/>')
            out.append(txt(_trunc(lbl, 12), px, py + 22*s, f1*0.78, pal["inkStrong"], 800, "middle"))
        return "".join(out)

    if slug == "quiz":
        items = pillars[:4]
        opt_w, opt_h = (w - 28 * s - gap) / 2, (h - 46 * s - gap) / 2
        out = [
            card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2.2, 16),
            txt("TEST YOUR KNOWLEDGE", x + 16*s, y + 28*s, f0, pal["accent"], 900),
        ]
        for idx, p in enumerate(items):
            bx = x + 14 * s + (idx % 2) * (opt_w + gap)
            by = y + 38 * s + (idx // 2) * (opt_h + gap)
            hit = idx == 1
            out.append(card(bx, by, opt_w, opt_h, pal["accent"] if hit else pal["canvasBg"], pal["accent"] if hit else pal["surfaceBorder"], 1.5, 10))
            out.append(txt(f'{["A","B","C","D"][idx]}. {_trunc(p.get("title",""), max(8, int((opt_w - 36*s)/(f1*0.54))))}', bx + 12*s, by + opt_h*0.62, f1*0.88, "#FFFFFF" if hit else pal["inkStrong"], 800))
        return "".join(out)

    return "".join([
        card(x, y, w, h, pal["surfaceBg"], pal["accent"], 2, 16),
        txt(_trunc(hero_m.get("value", ""), 16), cx, cy, f2*1.6, pal["accent"], 900, "middle"),
        txt(_trunc(hero_m.get("label", ""), 38), cx, cy + 28*s, f1, pal["body"], 600, "middle"),
    ])
