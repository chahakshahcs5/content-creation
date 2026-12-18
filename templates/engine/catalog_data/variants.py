"""Canonical 5-Category / 37-Keyword Catalog, Auto-Matcher, and 10-20 Slide Topic Builder.

Single source of truth shared between Python CLI/FastAPI and Next.js TypeScript via catalog.json.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


PPT_VARIANTS: List[Dict[str, str]] = [
    {"key": "editorial-signature", "name": "Editorial Signature", "description": "Magazine-style storytelling deck with bespoke SVG diagrams and bold typography."},
    {"key": "data-visual-grid", "name": "Visual Data & Charts", "description": "Chart-dense modular visual sequence highlighting metrics, bars, and flows."},
    {"key": "executive-brief", "name": "Executive Brief", "description": "High-contrast scannable briefing structure built for quick reading across any ratio."},
]

INFOGRAPHIC_VARIANTS: List[Dict[str, str]] = [
    {"key": "broadsheet", "name": "Broadsheet Poster", "description": "Editorial masthead with focal diagram, insight column, and verified source strip."},
    {"key": "bento", "name": "Modular Bento Grid", "description": "Structured multi-tile grid displaying key numbers, steps, and takeaways cleanly."},
    {"key": "split", "name": "Split Spotlight", "description": "Two-zone asymmetric visual layout that adapts between vertical and widescreen ratios."},
    {"key": "dashboard", "name": "KPI Dashboard", "description": "Metric-first control panel pairing hero numbers, motif diagram, and a scored bar strip."},
    {"key": "matrix", "name": "Spec Matrix", "description": "Columned reference matrix indexing every core idea beside key figures for fast scanning."},
]

COVER_STYLES: List[Dict[str, str]] = [
    {"key": "hero", "name": "Minimal Title", "description": "Airy presentation title slide with commanding typography, generous breathing room, and pure atmosphere."},
    {"key": "split", "name": "Two-Tone Split", "description": "Vibrant gradient poster panel paired with clean editorial contrast and architectural geometry."},
    {"key": "spotlight", "name": "Framed Poster", "description": "Gallery-matte poster frame with focused headline, crisp subtitle, and subtle abstract motif."},
    {"key": "diagonal", "name": "Diagonal Slash", "description": "Dynamic angled color band across the lower canvas framing crisp upper typography and showcase motif."},
    {"key": "sidebar", "name": "Editorial Rail", "description": "Structural left spine dock carrying vertical category metadata beside a wide typographic stage."},
    {"key": "journal", "name": "Broadsheet Front", "description": "Double-ruled front-page masthead layout with split summary brief and bordered schematic figure."},
    {"key": "badge", "name": "Keynote Card", "description": "Centered keynote typography paired with an elevated showcase medallion and subtle triad chrome."},
    {"key": "masthead", "name": "Editorial Masthead", "description": "Front-page magazine masthead paired with a dedicated keyword-specific feature emblem plate."},
    {"key": "monograph", "name": "Bold Monograph", "description": "High-contrast monograph cover with crisp structural framing and luminous keyword centerpiece."},
    {"key": "blueprint", "name": "Keyword Plate", "description": "Precision exhibition plate with corner registration brackets, spine index, and secondary keyword artwork."},
    {"key": "dashboard", "name": "Metric Dashboard", "description": "Data-room cover with KPI chips, a mini chart strip, and a clean telemetry header."},
    {"key": "index", "name": "Index Ledger", "description": "Editorial index plate listing every core idea with numbered rows and a metric footer strip."},
    {"key": "frame", "name": "Architect Frame", "description": "Full-bleed double frame with corner registration ticks and a centered typographic stage."},
    {"key": "quote-card", "name": "Pull-Quote Card", "description": "Editorial quote card with oversized quotation mark, serif headline, and a metric footer row."},
]

KEYWORD_COVER_EDITIONS: Dict[str, Dict[str, Dict[str, str]]] = {
    "explainer": {
        "masthead": {"name": "Field Gazette", "badge": "WALKTHROUGH EDITION", "description": "Front-page walkthrough edition with z-fold narrative brochure visual for Explainer decks."},
        "monograph": {"name": "Reader's Monograph", "badge": "PLAIN BRIEF", "description": "High-contrast nested overview cover communicating plain-language clarity at a glance."},
        "blueprint": {"name": "Concept Plate", "badge": "MECHANISM PLATE", "description": "Structured concept-block plate mapping core ideas cleanly for Explainer presentations."},
    },
    "what-is-this": {
        "masthead": {"name": "Lexicon Front", "badge": "CORE DEFINITION", "description": "Dictionary headword masthead centered on defining the concept clearly before context."},
        "monograph": {"name": "Term Specimen", "badge": "SPECIMEN BRIEF", "description": "High-contrast aperture cover spotlighting the core term inside an editorial frame."},
        "blueprint": {"name": "Boundary Plate", "badge": "TAXONOMY PLATE", "description": "Structural boundary plate separating what the concept is from adjacent noise."},
    },
    "how-it-works": {
        "masthead": {"name": "System Broadsheet", "badge": "FLOW ENGINE", "description": "Process-oriented front page showing staged mechanism progression cleanly."},
        "monograph": {"name": "Circuit Monograph", "badge": "PIPELINE SPEC", "description": "High-contrast mechanical emblem framing a step-by-step system presentation."},
        "blueprint": {"name": "Schematic Plate", "badge": "SYSTEM BLUEPRINT", "description": "Precision orthogonal node schematic tuned specifically for How It Works walkthroughs."},
    },
    "simplified": {
        "masthead": {"name": "Plain-English Digest", "badge": "PLAIN ENGLISH", "description": "Tangled complexity unknotted into one clear arrow on a breathable digest cover."},
        "monograph": {"name": "Distilled Monograph", "badge": "DISTILLED VIEW", "description": "High-contrast clarity emblem distilling layered jargon down to one essence."},
        "blueprint": {"name": "Analogy Plate", "badge": "EVERYDAY ANALOGY", "description": "Architectural bridge plate linking complex concepts to everyday intuition."},
    },
    "knowledge": {
        "masthead": {"name": "Encyclopedia Front", "badge": "ARCHIVE BRIEF", "description": "Foundational anthology cover pairing classical folio spines with crisp evergreen typography."},
        "monograph": {"name": "Canon Monograph", "badge": "FOUNDATION", "description": "Timeless high-contrast reference book aesthetic built for enduring Knowledge briefings."},
        "blueprint": {"name": "Foundation Plate", "badge": "CORE PILLARS", "description": "Tri-pillar architectural keystone plate built for foundational explainer decks."},
    },
    "glossary": {
        "masthead": {"name": "Directory Broadsheet", "badge": "A–Z DIRECTORY", "description": "Stepped A–Z dictionary tab masthead tailored for multi-term glossary decks."},
        "monograph": {"name": "Lexicon Monograph", "badge": "TERM DECODER", "description": "Typographic specimen tiles spotlighting decoded terminology on high-contrast stock."},
        "blueprint": {"name": "Cross-Ref Plate", "badge": "LEXICON GRID", "description": "Connected vocabulary branch diagram framing structured term lookups."},
    },
    "faq": {
        "masthead": {"name": "Reader Q&A Front", "badge": "TOP QUESTIONS", "description": "Front-page Q&A queue highlighting real audience doubts and crisp answers."},
        "monograph": {"name": "Inquiry Monograph", "badge": "DIRECT ANSWERS", "description": "Bold high-contrast question-to-answer split cover with zero clutter."},
        "blueprint": {"name": "Clarifier Plate", "badge": "DOUBT CLEARING", "description": "Structured branching plate resolving one core question into clear takeaways."},
    },
    "cheat-sheet": {
        "masthead": {"name": "Pocket Broadsheet", "badge": "RAPID SUMMARY", "description": "Dog-eared quick-reference sheet styling made for high-retention Cheat Sheets."},
        "monograph": {"name": "Digest Monograph", "badge": "HIGH-DENSITY", "description": "High-contrast modular tile block capturing full-topic compression cleanly."},
        "blueprint": {"name": "Matrix Plate", "badge": "MASTER MATRIX", "description": "Perforated pegboard index grid tailored specifically for rapid revision decks."},
    },
    "data": {
        "masthead": {"name": "Chart Gazette", "badge": "EVIDENCE REPORT", "description": "Editorial data cover led by clean stepped trend geometry and crisp hierarchy."},
        "monograph": {"name": "Empirical Monograph", "badge": "CHART ARCHIVE", "description": "High-contrast bilateral bar composition evoking quantitative rigor without clutter."},
        "blueprint": {"name": "Telemetry Plate", "badge": "AXIS SPECIMEN", "description": "Precision XY scatter specimen frame built for metric-driven Data presentations."},
    },
    "statistics": {
        "masthead": {"name": "Census Broadsheet", "badge": "AGGREGATE STATS", "description": "Clean segmented survey gauge masthead suited for official statistics reports."},
        "monograph": {"name": "Survey Monograph", "badge": "SAMPLE CENSUS", "description": "High-contrast distribution curve emblem highlighting population benchmarks."},
        "blueprint": {"name": "Distribution Plate", "badge": "CENSUS GRID", "description": "Grouped dot-matrix census plate signaling official survey figures cleanly."},
    },
    "analytical": {
        "masthead": {"name": "Causal Front", "badge": "FACTOR ANALYSIS", "description": "Stepped bridge composition emphasizing causal drivers and net movement."},
        "monograph": {"name": "Synthesis Monograph", "badge": "ROOT CAUSE", "description": "High-contrast analytical matrix spotlighting diagonal factor relationships."},
        "blueprint": {"name": "Driver Plate", "badge": "DRIVER TREE", "description": "Structured causal vector diagram designed specifically for Analytical breakdowns."},
    },
    "facts": {
        "masthead": {"name": "Record Gazette", "badge": "VERIFIED RECORD", "description": "Official ledger front stamped with verification checks for fact-first decks."},
        "monograph": {"name": "Registry Monograph", "badge": "ZERO OPINION", "description": "Stark high-contrast hexagonal seal framing verified claim presentations."},
        "blueprint": {"name": "Proof Plate", "badge": "CLAIM LEDGER", "description": "Structured claim verification plate signaling primary-record rigor."},
    },
    "myth-vs-fact": {
        "masthead": {"name": "Debunk Broadsheet", "badge": "FACT OVER MYTH", "description": "High-contrast cleave cover contrasting crossed misconception against verified reality."},
        "monograph": {"name": "Rebuttal Monograph", "badge": "MYTH BUSTED", "description": "Dramatic stacked contrast cover putting misconception on notice and truth in front."},
        "blueprint": {"name": "Verdict Plate", "badge": "TRUTH AUDIT", "description": "Filter aperture plate passing verified fact cleanly past blocked noise."},
    },
    "fact-check": {
        "masthead": {"name": "Audit Gazette", "badge": "CLAIM VERDICT", "description": "Front-page verdict gauge built specifically for viral claim verification decks."},
        "monograph": {"name": "Forensic Monograph", "badge": "PRIMARY DATA", "description": "High-contrast scanner beam cover inspecting headline assertions against evidence."},
        "blueprint": {"name": "Traceability Plate", "badge": "SOURCE TRACE", "description": "Precision trace-back diagram linking an audited claim to grounded sources."},
    },
    "one-number-decoded": {
        "masthead": {"name": "Spotlight Front", "badge": "FIGURE UNPACKED", "description": "Target bullseye masthead decomposing one headline figure into counts vs caveats."},
        "monograph": {"name": "Anatomy Monograph", "badge": "DEEP DISSECT", "description": "Exploded square-layer cover dissecting headline figures on high-contrast matte."},
        "blueprint": {"name": "Denominator Plate", "badge": "NUMERATOR / DENOM", "description": "Fraction-bar specimen plate built for unpacking what a single number hides."},
    },
    "paradox": {
        "masthead": {"name": "Friction Broadsheet", "badge": "DUAL REALITY", "description": "Sharp angular infinity bands expressing two true contradictions cleanly."},
        "monograph": {"name": "Divergence Monograph", "badge": "TENSION STUDY", "description": "High-contrast crossing vector study framing counter-intuitive findings."},
        "blueprint": {"name": "Tension Plate", "badge": "OPPOSING VECTORS", "description": "Symmetrical opposing peak diagram anchored around a sharp center fulcrum."},
    },
    "ranking-top-n": {
        "masthead": {"name": "Leaderboard Front", "badge": "ORDERED RANK", "description": "Ordered league bar masthead crowned cleanly with an unmistakable #1 mark."},
        "monograph": {"name": "Apex Monograph", "badge": "APEX TIER", "description": "High-contrast ascending terrace cover leading up to a top-rank crest."},
        "blueprint": {"name": "Tier Plate", "badge": "TIER MATRIX", "description": "Tiered hierarchy pyramid plate tailored for Top-N ranked decks."},
    },
    "comparison": {
        "masthead": {"name": "Scorecard Gazette", "badge": "REGIME AUDIT", "description": "Side-by-side editorial scorecard masthead weighing multiple models cleanly."},
        "monograph": {"name": "Dialectic Monograph", "badge": "DUAL BENCHMARK", "description": "High-contrast paired horizontal benchmark cover built for structured comparisons."},
        "blueprint": {"name": "Matrix Plate", "badge": "FEATURE GRID", "description": "Crisp 3×3 benchmark matrix plate built for direct entity comparisons."},
    },
    "timeline": {
        "masthead": {"name": "Chronicle Front", "badge": "ERA CHRONICLE", "description": "Vertical spine broadsheet alternating milestone flagstones across historical eras."},
        "monograph": {"name": "Annals Monograph", "badge": "DECADE ARCHIVE", "description": "Museum-grade stepped cascade cover tracing key milestones from origin to now."},
        "blueprint": {"name": "Era Plate", "badge": "DATE SPINE PLATE", "description": "Graduated ruler plate highlighting inflection dates along a chronological track."},
    },
    "before-after": {
        "masthead": {"name": "Shift Broadsheet", "badge": "TWO STATES", "description": "Clean vertical bisect comparing fractured old state against cohesive new state."},
        "monograph": {"name": "Delta Monograph", "badge": "STATE CHANGE", "description": "High-contrast two-band transformation cover moving from fragmented to unified."},
        "blueprint": {"name": "Transition Plate", "badge": "DELTA SPEC", "description": "Diagonal architectural state-shift plate contrasting legacy vs upgraded geometry."},
    },
    "then-vs-now": {
        "masthead": {"name": "Horizon Gazette", "badge": "LONG HORIZON", "description": "Cross-trajectory masthead tracking long-run metric divergence from Then to Now."},
        "monograph": {"name": "Epoch Monograph", "badge": "EPOCH SHIFT", "description": "Nested concentric expansion squares capturing multi-decade transformation."},
        "blueprint": {"name": "Slope Plate", "badge": "LONG-TERM DELTA", "description": "Precision slopegraph plate comparing historical baseline to modern reality."},
    },
    "roadmap": {
        "masthead": {"name": "Horizon Front", "badge": "FUTURE TARGETS", "description": "Multi-lane Gantt runway cover marching forward to upcoming target gates."},
        "monograph": {"name": "Trajectory Monograph", "badge": "2026+ OUTLOOK", "description": "High-contrast ascending chevron path pointing decisively to a milestone beacon."},
        "blueprint": {"name": "Milestone Plate", "badge": "TARGET GATES", "description": "Dual-track checkpoint blueprint leading to an explicit target finish banner."},
    },
    "state-of-play": {
        "masthead": {"name": "Dispatch Broadsheet", "badge": "LIVE BRIEFING", "description": "Current-status dispatch cover led by a live beacon and status signal bars."},
        "monograph": {"name": "Baseline Monograph", "badge": "TODAY'S REALITY", "description": "Crisp present-day snapshot monograph bisecting current reality cleanly."},
        "blueprint": {"name": "Diagnostic Plate", "badge": "SYSTEM SNAPSHOT", "description": "Four-quadrant sector diagnostic plate highlighting where things stand right now."},
    },
    "insights": {
        "masthead": {"name": "Strategic Front", "badge": "SECOND-ORDER READ", "description": "Iceberg prism broadsheet revealing deep structural currents beneath surface news."},
        "monograph": {"name": "Thesis Monograph", "badge": "STRATEGIC LENS", "description": "High-contrast converging lens rays focusing signal into strategic insight."},
        "blueprint": {"name": "Cascade Plate", "badge": "CAUSAL DEPTH", "description": "Stepped second-order ripple diagram tracing knock-on strategic effects."},
    },
    "why-it-matters": {
        "masthead": {"name": "Impact Broadsheet", "badge": "REAL-WORLD STAKES", "description": "Transmission wave front page connecting macro events directly to daily life."},
        "monograph": {"name": "Stakes Monograph", "badge": "EVERYDAY LENS", "description": "High-contrast telescoping square zoom framing public policy through daily stakes."},
        "blueprint": {"name": "Transmission Plate", "badge": "IMPACT PATH", "description": "Expanding fan-ray blueprint tracing real-world impact across everyday touchpoints."},
    },
    "winners-losers": {
        "masthead": {"name": "Payoff Gazette", "badge": "WHO GAINS / PAYS", "description": "Tilted seesaw fulcrum cover highlighting stark upside vs downside divergence."},
        "monograph": {"name": "Asymmetry Monograph", "badge": "ASYMMETRY", "description": "High-contrast zero-axis bar split showing positive gainers vs negative losers."},
        "blueprint": {"name": "Stakeholder Plate", "badge": "STAKEHOLDER MAP", "description": "Directional opposing diamond vectors tailored for Winners & Losers analysis."},
    },
    "case-study": {
        "masthead": {"name": "Field Dossier Front", "badge": "CASE REPORT", "description": "Archival binder broadsheet built for single-entity Case Study deep investigations."},
        "monograph": {"name": "Lens Monograph", "badge": "SINGLE LENS", "description": "High-contrast 3×3 matrix spotlighting one standout subject inside the wider field."},
        "blueprint": {"name": "Specimen Plate", "badge": "ANATOMY OF ONE", "description": "Architectural specimen bracket pulling one concrete case into focus."},
    },
    "profile": {
        "masthead": {"name": "Portrait Gazette", "badge": "INSTITUTIONAL BIO", "description": "Editorial magazine portrait layout centered on institutional or leader heritage."},
        "monograph": {"name": "Lineage Monograph", "badge": "ENTITY DOSSIER", "description": "High-contrast civic shield monograph designed cleanly for Profiles."},
        "blueprint": {"name": "Org-Chart Plate", "badge": "STRUCTURE BRIEF", "description": "Apex-to-pillar organizational diagram plate for institutional Profile decks."},
    },
    "quote": {
        "masthead": {"name": "Statement Broadsheet", "badge": "PRIMARY RECORD", "description": "Primary-record pull-quote masthead with bold architectural rule anchoring attribution."},
        "monograph": {"name": "Verbatim Monograph", "badge": "ON THE RECORD", "description": "Museum-framed typographic monograph centered purely on primary-source authority."},
        "blueprint": {"name": "Citation Plate", "badge": "SOURCE VERBATIM", "description": "Speech-slab and official seal plate built specifically for Quote breakdowns."},
    },
    "counterpoint": {
        "masthead": {"name": "Dissent Gazette", "badge": "CONTRARY THESIS", "description": "Rebuttal broadsheet breaking forward from muted consensus rows cleanly."},
        "monograph": {"name": "Challenge Monograph", "badge": "STRESS TEST", "description": "High-contrast wedge confrontation layout testing a prevailing mainstream claim."},
        "blueprint": {"name": "Rebuttal Plate", "badge": "OBJECTION MAP", "description": "Forking trajectory blueprint breaking sharply away from baseline consensus."},
    },
    "deep-dive": {
        "masthead": {"name": "Longform Broadsheet", "badge": "EXHAUSTIVE BRIEF", "description": "Bathymetric sounding scale masthead inviting readers into comprehensive analysis."},
        "monograph": {"name": "Abyssal Monograph", "badge": "FULL ANALYSIS", "description": "Nested telescoping depth-frame cover built for long-form analytical decks."},
        "blueprint": {"name": "Strata Plate", "badge": "STRATA SECTION", "description": "Geological cross-section plate slicing through foundational layers."},
    },
    "policy-primer": {
        "masthead": {"name": "Statute Gazette", "badge": "LAW & SCHEME", "description": "Official statutory scroll & seal masthead tailored for Policy Primer decks."},
        "monograph": {"name": "Civic Monograph", "badge": "POLICY FRAMEWORK", "description": "High-contrast civic rotunda arch framing public schemes and regulatory briefs."},
        "blueprint": {"name": "Compliance Plate", "badge": "ELIGIBILITY GATE", "description": "Three-pillar statutory architecture plate mapping scope, eligibility, and action."},
    },
    "budget-breakdown": {
        "masthead": {"name": "Fiscal Broadsheet", "badge": "ALLOCATION LEDGER", "description": "Proportional compartment bar & ledger rules showing clean fiscal structure."},
        "monograph": {"name": "Treasury Monograph", "badge": "WHERE MONEY GOES", "description": "High-contrast thick-ring treasury allocation emblem on rich contrast ground."},
        "blueprint": {"name": "Outlay Plate", "badge": "FISCAL SANKEY", "description": "Stepped branching fiscal flow plate built for Budget Breakdowns."},
    },
    "cost-of-x": {
        "masthead": {"name": "Ledger Gazette", "badge": "TRUE PRICE TAG", "description": "Perforated thermal-receipt masthead spotlighting cumulative headline cost."},
        "monograph": {"name": "Valuation Monograph", "badge": "HIDDEN COSTS", "description": "High-contrast cost-iceberg cover contrasting sticker price vs hidden layers."},
        "blueprint": {"name": "Breakdown Plate", "badge": "UNIT ECONOMICS", "description": "Stacked unit-cost equation sheet designed for Cost of X analyses."},
    },
    "checklist": {
        "masthead": {"name": "Action Broadsheet", "badge": "VERIFY BEFORE", "description": "Actionable front-page queue anchored by progress and check status marks."},
        "monograph": {"name": "Protocol Monograph", "badge": "STEP VERIFY", "description": "High-contrast 2×2 verification stamp grid built for step-by-step Checklists."},
        "blueprint": {"name": "Sign-Off Plate", "badge": "AUDIT PROTOCOL", "description": "Vertical verification rail branching into clean audit sign-off checkpoints."},
    },
    "map": {
        "masthead": {"name": "Atlas Front", "badge": "GEOGRAPHY BRIEF", "description": "Graticule meridian globe & pin masthead built specifically for geographic Map decks."},
        "monograph": {"name": "Atlas Monograph", "badge": "TERRITORY LENS", "description": "High-contrast regional hex-tile cluster framing spatial patterns cleanly."},
        "blueprint": {"name": "Corridor Plate", "badge": "SPATIAL MATRIX", "description": "Compass survey cross and connected corridor beacons for regional analysis."},
    },
    "quiz": {
        "masthead": {"name": "Challenge Broadsheet", "badge": "SELF TEST", "description": "Stacked question flashcard front inviting interaction before answer reveal."},
        "monograph": {"name": "Arena Monograph", "badge": "SCORE CHECK", "description": "High-contrast segmented wheel + bold '?' centerpiece for interactive Quizzes."},
        "blueprint": {"name": "Answer-Key Plate", "badge": "QUIZ SPECIMEN", "description": "Precision OMR optical answer grid plate built specifically for Quiz decks."},
    },
}


