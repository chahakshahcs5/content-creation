"""Curated theme presets, background styling, and adaptive luminance token builder."""

from __future__ import annotations

import base64
import io
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np
from PIL import Image


def _hex_luma(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return 240.0
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def encode_image_data_uri(image_bytes: bytes, ext: str = "png") -> str:
    b64 = base64.b64encode(image_bytes).decode("ascii")
    clean_ext = ext.lower().lstrip(".") or "png"
    mime = "image/jpeg" if clean_ext in {"jpg", "jpeg"} else ("image/svg+xml" if clean_ext == "svg" else f"image/{clean_ext}")
    return f"data:{mime};base64,{b64}"


def measure_image_luma(image_bytes: bytes) -> float:
    """Estimate median canvas luminance (0..255) from raster image bytes."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as im:
            rgb = im.convert("RGB").resize((120, 150), Image.Resampling.BILINEAR)
            arr = np.asarray(rgb, dtype=np.float32)
            luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
            return float(np.median(luma))
    except Exception:
        return 240.0


BUILTIN_THEMES: List[Dict[str, Any]] = [
    {
        "brand_key": "warm-parchment",
        "name": "Warm Editorial Parchment",
        "description": "Signature ivory parchment radial glow with deep navy ink and warm saffron accents.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["explainer", "what-is-this", "policy-primer", "knowledge", "glossary"],
        "palette": {
            "canvasBg": "#FAF5EB",
            "canvasBgAlt": "#F2E6CE",
            "surfaceBg": "#FFFDF9",
            "surfaceBorder": "#DFD5C3",
            "ink": "#0F2342",
            "inkStrong": "#09172E",
            "body": "#253041",
            "muted": "#526277",
            "accent": "#D9480F",
            "secondary": "#116924",
            "gold": "#C27D12",
            "hairline": "rgba(15, 35, 66, 0.16)",
            "footerBg": "#0F2342",
            "footerInk": "#FAF5EB",
        },
        "theme_config": {"pattern": "radial-swoosh", "scrimOpacity": 0.12},
    },
    {
        "brand_key": "midnight-navy-gold",
        "name": "Midnight Navy & Gold",
        "description": "Luxury high-contrast dark slate-navy canvas with burnished gold highlights.",
        "style_family": "luxury",
        "polarity": "dark",
        "recommended_keywords": ["insights", "deep-dive", "profile", "quote", "paradox"],
        "palette": {
            "canvasBg": "#0B192E",
            "canvasBgAlt": "#13294B",
            "surfaceBg": "#12243F",
            "surfaceBorder": "rgba(245, 208, 138, 0.28)",
            "ink": "#FFFFFF",
            "inkStrong": "#FFFFFF",
            "body": "#DCE5F2",
            "muted": "#9FB2CC",
            "accent": "#F5D08A",
            "secondary": "#38BDF8",
            "gold": "#FBBF24",
            "hairline": "rgba(245, 208, 138, 0.22)",
            "footerBg": "#07101F",
            "footerInk": "#F5D08A",
        },
        "theme_config": {"pattern": "orb-glow", "scrimOpacity": 0.45},
    },
    {
        "brand_key": "broadsheet-newsprint",
        "name": "Financial Broadsheet",
        "description": "Crisp salmon-tinted paper broadsheet inspired by classic economic journalism.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["data", "statistics", "analytical", "budget-breakdown", "cost-of-x"],
        "palette": {
            "canvasBg": "#FFF1E5",
            "canvasBgAlt": "#FBE3CF",
            "surfaceBg": "#FFF9F4",
            "surfaceBorder": "#E4CBB8",
            "ink": "#1D1B1A",
            "inkStrong": "#000000",
            "body": "#33302E",
            "muted": "#66605C",
            "accent": "#990F3D",
            "secondary": "#0D7680",
            "gold": "#B5651D",
            "hairline": "rgba(29, 27, 26, 0.16)",
            "footerBg": "#1D1B1A",
            "footerInk": "#FFF1E5",
        },
        "theme_config": {"pattern": "masthead-lines", "scrimOpacity": 0.08},
    },
    {
        "brand_key": "blueprint-grid",
        "name": "Technical Blueprint",
        "description": "Engineering grid backdrop with cyan vector lines for mechanisms and systems.",
        "style_family": "blueprint",
        "polarity": "dark",
        "recommended_keywords": ["how-it-works", "cheat-sheet", "roadmap", "map", "comparison"],
        "palette": {
            "canvasBg": "#0A1F38",
            "canvasBgAlt": "#0E2D4F",
            "surfaceBg": "#102C4D",
            "surfaceBorder": "rgba(56, 189, 248, 0.30)",
            "ink": "#F0F9FF",
            "inkStrong": "#FFFFFF",
            "body": "#CFE7F7",
            "muted": "#7FB3D5",
            "accent": "#38BDF8",
            "secondary": "#34D399",
            "gold": "#FCD34D",
            "hairline": "rgba(56, 189, 248, 0.22)",
            "footerBg": "#061526",
            "footerInk": "#7DD3FC",
        },
        "theme_config": {"pattern": "blueprint-grid", "scrimOpacity": 0.35},
    },
    {
        "brand_key": "emerald-civic",
        "name": "Emerald Civic Ledger",
        "description": "Clean mint-ivory civic palette for public policy, sustainability, and checklists.",
        "style_family": "civic",
        "polarity": "light",
        "recommended_keywords": ["policy-primer", "checklist", "facts", "state-of-play", "why-it-matters"],
        "palette": {
            "canvasBg": "#F2F7F4",
            "canvasBgAlt": "#E1EFE7",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#C6DFD0",
            "ink": "#0B2E22",
            "inkStrong": "#061D15",
            "body": "#24473A",
            "muted": "#4E6E61",
            "accent": "#0F766E",
            "secondary": "#C2410C",
            "gold": "#B45309",
            "hairline": "rgba(11, 46, 34, 0.14)",
            "footerBg": "#0B2E22",
            "footerInk": "#ECFDF5",
        },
        "theme_config": {"pattern": "soft-arcs", "scrimOpacity": 0.1},
    },
    {
        "brand_key": "charcoal-signal",
        "name": "Obsidian Signal",
        "description": "Ultra-modern obsidian dark deck with electric coral and emerald data cues.",
        "style_family": "modern",
        "polarity": "dark",
        "recommended_keywords": ["fact-check", "myth-vs-fact", "counterpoint", "winners-losers", "quiz"],
        "palette": {
            "canvasBg": "#11131A",
            "canvasBgAlt": "#1A1E29",
            "surfaceBg": "#1B1F2C",
            "surfaceBorder": "rgba(255, 255, 255, 0.12)",
            "ink": "#F8FAFC",
            "inkStrong": "#FFFFFF",
            "body": "#CBD5E1",
            "muted": "#94A3B8",
            "accent": "#FB7185",
            "secondary": "#34D399",
            "gold": "#FBBF24",
            "hairline": "rgba(255, 255, 255, 0.14)",
            "footerBg": "#090A0F",
            "footerInk": "#F1F5F9",
        },
        "theme_config": {"pattern": "diagonal-mesh", "scrimOpacity": 0.45},
    },
    {
        "brand_key": "minimal-studio-white",
        "name": "Minimal Studio White",
        "description": "Pure distraction-free white canvas with Swiss grid precision and cobalt accent.",
        "style_family": "minimal",
        "polarity": "light",
        "recommended_keywords": ["simplified", "one-number-decoded", "ranking-top-n", "faq", "comparison"],
        "palette": {
            "canvasBg": "#FFFFFF",
            "canvasBgAlt": "#F4F5F7",
            "surfaceBg": "#F8FAFC",
            "surfaceBorder": "#E2E8F0",
            "ink": "#0F172A",
            "inkStrong": "#020617",
            "body": "#334155",
            "muted": "#64748B",
            "accent": "#2563EB",
            "secondary": "#059669",
            "gold": "#D97706",
            "hairline": "rgba(15, 23, 42, 0.12)",
            "footerBg": "#0F172A",
            "footerInk": "#F8FAFC",
        },
        "theme_config": {"pattern": "swiss-dots", "scrimOpacity": 0.05},
    },
    {
        "brand_key": "terracotta-warmth",
        "name": "Terracotta & Sand",
        "description": "Earthy warm clay and sandstone hues crafted for human stories and case studies.",
        "style_family": "warm",
        "polarity": "light",
        "recommended_keywords": ["case-study", "profile", "before-after", "then-vs-now", "timeline"],
        "palette": {
            "canvasBg": "#FBF4EE",
            "canvasBgAlt": "#F4E3D4",
            "surfaceBg": "#FFFDFB",
            "surfaceBorder": "#E8CEB8",
            "ink": "#3B1D12",
            "inkStrong": "#240F08",
            "body": "#573223",
            "muted": "#7D5645",
            "accent": "#C2410C",
            "secondary": "#15803D",
            "gold": "#B45309",
            "hairline": "rgba(59, 29, 18, 0.14)",
            "footerBg": "#3B1D12",
            "footerInk": "#FEF3C7",
        },
        "theme_config": {"pattern": "radial-swoosh", "scrimOpacity": 0.1},
    },
    {
        "brand_key": "royal-indigo",
        "name": "Royal Indigo",
        "description": "Deep violet-indigo gradient backdrop with crisp lavender and amber signals.",
        "style_family": "modern",
        "polarity": "dark",
        "recommended_keywords": ["roadmap", "insights", "analytical", "quiz", "knowledge"],
        "palette": {
            "canvasBg": "#141132",
            "canvasBgAlt": "#211B52",
            "surfaceBg": "#1D1847",
            "surfaceBorder": "rgba(167, 139, 250, 0.28)",
            "ink": "#F5F3FF",
            "inkStrong": "#FFFFFF",
            "body": "#DDD6FE",
            "muted": "#A78BFA",
            "accent": "#F472B6",
            "secondary": "#2DD4BF",
            "gold": "#FBBF24",
            "hairline": "rgba(196, 181, 253, 0.2)",
            "footerBg": "#0C0A21",
            "footerInk": "#DDD6FE",
        },
        "theme_config": {"pattern": "aurora-mesh", "scrimOpacity": 0.4},
    },
    {
        "brand_key": "sage-botanical",
        "name": "Sage Botanical",
        "description": "Calming sage paper tone with forest green ink and muted brass accents.",
        "style_family": "warm",
        "polarity": "light",
        "recommended_keywords": ["simplified", "glossary", "checklist", "why-it-matters", "timeline"],
        "palette": {
            "canvasBg": "#F3F6F1",
            "canvasBgAlt": "#E5ECE1",
            "surfaceBg": "#FCFDFB",
            "surfaceBorder": "#CDD9C6",
            "ink": "#1C2E20",
            "inkStrong": "#101E13",
            "body": "#324737",
            "muted": "#5E7463",
            "accent": "#2E6F40",
            "secondary": "#B45309",
            "gold": "#A16207",
            "hairline": "rgba(28, 46, 32, 0.14)",
            "footerBg": "#1C2E20",
            "footerInk": "#F3F6F1",
        },
        "theme_config": {"pattern": "soft-arcs", "scrimOpacity": 0.1},
    },
    {
        "brand_key": "nordic-slate",
        "name": "Nordic Cool Slate",
        "description": "Crisp glacial slate canvas with maritime navy typography and teal highlights.",
        "style_family": "minimal",
        "polarity": "light",
        "recommended_keywords": ["statistics", "comparison", "state-of-play", "map", "policy-primer"],
        "palette": {
            "canvasBg": "#F1F5F9",
            "canvasBgAlt": "#E2E8F0",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#CBD5E1",
            "ink": "#0F172A",
            "inkStrong": "#020617",
            "body": "#334155",
            "muted": "#64748B",
            "accent": "#0284C7",
            "secondary": "#0F766E",
            "gold": "#B45309",
            "hairline": "rgba(15, 23, 42, 0.14)",
            "footerBg": "#0F172A",
            "footerInk": "#E0F2FE",
        },
        "theme_config": {"pattern": "iso-diamonds", "scrimOpacity": 0.08},
    },
    {
        "brand_key": "monochrome-brutalist",
        "name": "Monochrome Press",
        "description": "Bold black-on-chalk editorial print contrast with razor-sharp vermilion callouts.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["fact-check", "counterpoint", "quote", "facts", "paradox"],
        "palette": {
            "canvasBg": "#F7F7F5",
            "canvasBgAlt": "#EAEAE6",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#171717",
            "ink": "#171717",
            "inkStrong": "#000000",
            "body": "#262626",
            "muted": "#525252",
            "accent": "#DC2626",
            "secondary": "#16A34A",
            "gold": "#CA8A04",
            "hairline": "rgba(23, 23, 23, 0.22)",
            "footerBg": "#171717",
            "footerInk": "#FFFFFF",
        },
        "theme_config": {"pattern": "halftone-wave", "scrimOpacity": 0.05},
    },
    {
        "brand_key": "carbon-emerald",
        "name": "Carbon & Mint Terminal",
        "description": "Dark quantitative terminal theme built for high-clarity charts and rankings.",
        "style_family": "blueprint",
        "polarity": "dark",
        "recommended_keywords": ["data", "ranking-top-n", "budget-breakdown", "one-number-decoded", "statistics"],
        "palette": {
            "canvasBg": "#0B1211",
            "canvasBgAlt": "#111F1C",
            "surfaceBg": "#13221F",
            "surfaceBorder": "rgba(52, 211, 153, 0.26)",
            "ink": "#ECFDF5",
            "inkStrong": "#FFFFFF",
            "body": "#D1FAE5",
            "muted": "#6EE7B7",
            "accent": "#10B981",
            "secondary": "#F59E0B",
            "gold": "#FDE68A",
            "hairline": "rgba(52, 211, 153, 0.2)",
            "footerBg": "#050A09",
            "footerInk": "#A7F3D0",
        },
        "theme_config": {"pattern": "blueprint-grid", "scrimOpacity": 0.4},
    },
    {
        "brand_key": "sunset-gradient",
        "name": "Warm Horizon Glow",
        "description": "Soft amber-rose gradient backdrop designed for accessible consumer explainers.",
        "style_family": "warm",
        "polarity": "light",
        "recommended_keywords": ["explainer", "why-it-matters", "faq", "cheat-sheet", "before-after"],
        "palette": {
            "canvasBg": "#FFF5F0",
            "canvasBgAlt": "#FFE4D6",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#FECDD3",
            "ink": "#311022",
            "inkStrong": "#1F0714",
            "body": "#4C2338",
            "muted": "#7C4C63",
            "accent": "#E11D48",
            "secondary": "#EA580C",
            "gold": "#D97706",
            "hairline": "rgba(49, 16, 34, 0.14)",
            "footerBg": "#311022",
            "footerInk": "#FFE4E6",
        },
        "theme_config": {"pattern": "warm-gradient-wash", "scrimOpacity": 0.1},
    },
    {
        "brand_key": "ocean-teal-deep",
        "name": "Deep Ocean Teal",
        "description": "Rich maritime dark teal palette ideal for global trade, maps, and case studies.",
        "style_family": "civic",
        "polarity": "dark",
        "recommended_keywords": ["map", "case-study", "state-of-play", "then-vs-now", "winners-losers"],
        "palette": {
            "canvasBg": "#082026",
            "canvasBgAlt": "#0E343D",
            "surfaceBg": "#0D2D35",
            "surfaceBorder": "rgba(45, 212, 191, 0.25)",
            "ink": "#F0FDFA",
            "inkStrong": "#FFFFFF",
            "body": "#CCFBF1",
            "muted": "#5EEAD4",
            "accent": "#F97316",
            "secondary": "#2DD4BF",
            "gold": "#FCD34D",
            "hairline": "rgba(94, 234, 212, 0.22)",
            "footerBg": "#041317",
            "footerInk": "#99F6E4",
        },
        "theme_config": {"pattern": "topographic", "scrimOpacity": 0.38},
    },
    {
        "brand_key": "ivory-classic",
        "name": "Ivory Classic Serif",
        "description": "Timeless museum-grade ivory palette suited for quotes, profiles, and timelines.",
        "style_family": "luxury",
        "polarity": "light",
        "recommended_keywords": ["quote", "profile", "timeline", "deep-dive", "knowledge"],
        "palette": {
            "canvasBg": "#FBF9F4",
            "canvasBgAlt": "#EFE9DC",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#DCD3BF",
            "ink": "#1E293B",
            "inkStrong": "#0F172A",
            "body": "#334155",
            "muted": "#64748B",
            "accent": "#9A3412",
            "secondary": "#1E40AF",
            "gold": "#A16207",
            "hairline": "rgba(30, 41, 59, 0.15)",
            "footerBg": "#1E293B",
            "footerInk": "#FBF9F4",
        },
        "theme_config": {"pattern": "masthead-lines", "scrimOpacity": 0.08},
    },
    {
        "brand_key": "plum-noir",
        "name": "Plum Noir",
        "description": "Deep aubergine dark theme with luminous peach and mint contrasting highlights.",
        "style_family": "luxury",
        "polarity": "dark",
        "recommended_keywords": ["paradox", "counterpoint", "quote", "insights", "deep-dive"],
        "palette": {
            "canvasBg": "#1C1024",
            "canvasBgAlt": "#2B1938",
            "surfaceBg": "#261532",
            "surfaceBorder": "rgba(251, 146, 60, 0.28)",
            "ink": "#FAF5FF",
            "inkStrong": "#FFFFFF",
            "body": "#E9D5FF",
            "muted": "#C084FC",
            "accent": "#FB923C",
            "secondary": "#4ADE80",
            "gold": "#FDE047",
            "hairline": "rgba(233, 213, 255, 0.2)",
            "footerBg": "#110917",
            "footerInk": "#F3E8FF",
        },
        "theme_config": {"pattern": "diagonal-mesh", "scrimOpacity": 0.42},
    },
    {
        "brand_key": "amber-ledger",
        "name": "Amber Fiscal Ledger",
        "description": "Warm saffron-gold cream theme tailored to budgets, costs, and rankings.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["budget-breakdown", "cost-of-x", "ranking-top-n", "data", "one-number-decoded"],
        "palette": {
            "canvasBg": "#FFFBEB",
            "canvasBgAlt": "#FEF3C7",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#FDE68A",
            "ink": "#271A0C",
            "inkStrong": "#140B02",
            "body": "#452E15",
            "muted": "#78572A",
            "accent": "#B45309",
            "secondary": "#047857",
            "gold": "#D97706",
            "hairline": "rgba(39, 26, 12, 0.14)",
            "footerBg": "#271A0C",
            "footerInk": "#FEF3C7",
        },
        "theme_config": {"pattern": "iso-diamonds", "scrimOpacity": 0.08},
    },
    {
        "brand_key": "cobalt-civic",
        "name": "Cobalt Civic Studio",
        "description": "Vibrant cobalt-blue dark canvas with crisp white typography for modern tech decks.",
        "style_family": "modern",
        "polarity": "dark",
        "recommended_keywords": ["how-it-works", "what-is-this", "roadmap", "faq", "cheat-sheet"],
        "palette": {
            "canvasBg": "#0A1B47",
            "canvasBgAlt": "#122C6E",
            "surfaceBg": "#102761",
            "surfaceBorder": "rgba(147, 197, 253, 0.28)",
            "ink": "#EFF6FF",
            "inkStrong": "#FFFFFF",
            "body": "#DBEAFE",
            "muted": "#93C5FD",
            "accent": "#FBBF24",
            "secondary": "#34D399",
            "gold": "#FDE047",
            "hairline": "rgba(191, 219, 254, 0.22)",
            "footerBg": "#06102B",
            "footerInk": "#DBEAFE",
        },
        "theme_config": {"pattern": "blueprint-grid", "scrimOpacity": 0.36},
    },
    {
        "brand_key": "clean-plain-neutral",
        "name": "Pure Unbranded Minimal",
        "description": "Ultra-clean neutral canvas with zero decorative clutter — pure content focus.",
        "style_family": "minimal",
        "polarity": "light",
        "recommended_keywords": ["facts", "glossary", "checklist", "comparison", "quiz"],
        "palette": {
            "canvasBg": "#FAFAFA",
            "canvasBgAlt": "#F4F4F5",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#E4E4E7",
            "ink": "#18181B",
            "inkStrong": "#09090B",
            "body": "#3F3F46",
            "muted": "#71717A",
            "accent": "#18181B",
            "secondary": "#059669",
            "gold": "#D97706",
            "hairline": "rgba(24, 24, 27, 0.14)",
            "footerBg": "#18181B",
            "footerInk": "#FAFAFA",
        },
        "theme_config": {"pattern": "none", "scrimOpacity": 0.0},
    },
    {
        "brand_key": "golden-hour-editorial",
        "name": "Golden Hour Magazine",
        "description": "Sunlit champagne cream backdrop with espresso ink and burnt copper highlights.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["insights", "why-it-matters", "case-study", "profile"],
        "palette": {
            "canvasBg": "#FDF6E9",
            "canvasBgAlt": "#F7E6C4",
            "surfaceBg": "#FFFDF8",
            "surfaceBorder": "#E8D3A8",
            "ink": "#2C1810",
            "inkStrong": "#1A0D08",
            "body": "#4A2C20",
            "muted": "#7C5B4D",
            "accent": "#B84A14",
            "secondary": "#156E42",
            "gold": "#B7791F",
            "hairline": "rgba(44, 24, 16, 0.15)",
            "footerBg": "#2C1810",
            "footerInk": "#FDF6E9",
        },
        "theme_config": {"pattern": "editorial-frame", "scrimOpacity": 0.09},
    },
    {
        "brand_key": "graphite-pro",
        "name": "Graphite Executive",
        "description": "Sleek brushed-graphite dark deck with cool silver text and electric sky accents.",
        "style_family": "minimal",
        "polarity": "dark",
        "recommended_keywords": ["analytical", "comparison", "deep-dive", "roadmap"],
        "palette": {
            "canvasBg": "#18181B",
            "canvasBgAlt": "#27272A",
            "surfaceBg": "#222226",
            "surfaceBorder": "rgba(255, 255, 255, 0.12)",
            "ink": "#FAFAFA",
            "inkStrong": "#FFFFFF",
            "body": "#D4D4D8",
            "muted": "#A1A1AA",
            "accent": "#38BDF8",
            "secondary": "#4ADE80",
            "gold": "#FACC15",
            "hairline": "rgba(255, 255, 255, 0.14)",
            "footerBg": "#09090B",
            "footerInk": "#E4E4E7",
        },
        "theme_config": {"pattern": "swiss-dots", "scrimOpacity": 0.35},
    },
    {
        "brand_key": "crimson-crimson-dark",
        "name": "Crimson Debate",
        "description": "High-stakes dark burgundy canvas built for counterpoints, paradoxes, and fact checks.",
        "style_family": "editorial",
        "polarity": "dark",
        "recommended_keywords": ["counterpoint", "myth-vs-fact", "fact-check", "paradox", "winners-losers"],
        "palette": {
            "canvasBg": "#1F0D14",
            "canvasBgAlt": "#331420",
            "surfaceBg": "#2A111B",
            "surfaceBorder": "rgba(251, 113, 133, 0.28)",
            "ink": "#FFF1F2",
            "inkStrong": "#FFFFFF",
            "body": "#FFE4E6",
            "muted": "#FDA4AF",
            "accent": "#FB7185",
            "secondary": "#34D399",
            "gold": "#FDE047",
            "hairline": "rgba(253, 164, 175, 0.22)",
            "footerBg": "#12060B",
            "footerInk": "#FFE4E6",
        },
        "theme_config": {"pattern": "masthead-lines", "scrimOpacity": 0.4},
    },
    {
        "brand_key": "lavender-studio",
        "name": "Soft Lavender Studio",
        "description": "Modern soft-lilac canvas with deep plum typography for guides, FAQs, and quizzes.",
        "style_family": "modern",
        "polarity": "light",
        "recommended_keywords": ["faq", "quiz", "simplified", "glossary", "cheat-sheet"],
        "palette": {
            "canvasBg": "#F5F3FF",
            "canvasBgAlt": "#EDE9FE",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#DDD6FE",
            "ink": "#2E1065",
            "inkStrong": "#1E0945",
            "body": "#4C1D95",
            "muted": "#6D28D9",
            "accent": "#4F46E5",
            "secondary": "#059669",
            "gold": "#D97706",
            "hairline": "rgba(46, 16, 101, 0.14)",
            "footerBg": "#2E1065",
            "footerInk": "#F5F3FF",
        },
        "theme_config": {"pattern": "orb-glow", "scrimOpacity": 0.08},
    },
    {
        "brand_key": "aurora-prism",
        "name": "Aurora Glass Prism",
        "description": "Luminous deep indigo-to-violet gradient wash with iridescent cyan & orchid highlights.",
        "style_family": "modern",
        "polarity": "dark",
        "recommended_keywords": ["how-it-works", "insights", "deep-dive", "roadmap"],
        "palette": {
            "canvasBg": "#12082E",
            "canvasBgAlt": "#2A1263",
            "surfaceBg": "rgba(28, 16, 72, 0.84)",
            "surfaceBorder": "rgba(167, 139, 250, 0.34)",
            "ink": "#F5F3FF",
            "inkStrong": "#FFFFFF",
            "body": "#DDD6FE",
            "muted": "#C4B5FD",
            "accent": "#22D3EE",
            "secondary": "#E879F9",
            "gold": "#FDE047",
            "hairline": "rgba(196, 181, 253, 0.25)",
            "footerBg": "#0A041C",
            "footerInk": "#EDE9FE",
        },
        "theme_config": {"pattern": "aurora-mesh", "scrimOpacity": 0.32},
    },
    {
        "brand_key": "neo-terracotta-sunset",
        "name": "Vermilion Sunset Gradient",
        "description": "Full-bleed warm apricot-to-coral gradient poster with bold espresso ink & vermilion punch.",
        "style_family": "warm",
        "polarity": "light",
        "recommended_keywords": ["before-after", "why-it-matters", "cheat-sheet", "simplified"],
        "palette": {
            "canvasBg": "#FFE4CE",
            "canvasBgAlt": "#F9B895",
            "surfaceBg": "#FFFBF7",
            "surfaceBorder": "#F49F75",
            "ink": "#2D1206",
            "inkStrong": "#180802",
            "body": "#4F2310",
            "muted": "#8A4322",
            "accent": "#D92D20",
            "secondary": "#0F766E",
            "gold": "#D97706",
            "hairline": "rgba(45, 18, 6, 0.16)",
            "footerBg": "#2D1206",
            "footerInk": "#FFE4CE",
        },
        "theme_config": {"pattern": "warm-gradient-wash", "scrimOpacity": 0.12},
    },
    {
        "brand_key": "matcha-editorial",
        "name": "Matcha & Espresso",
        "description": "Rich botanical pistachio-green paper with modernist Bauhaus geometry and burnt orange accents.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["glossary", "checklist", "case-study", "knowledge"],
        "palette": {
            "canvasBg": "#DCEAD4",
            "canvasBgAlt": "#C4DAB8",
            "surfaceBg": "#F7FBF4",
            "surfaceBorder": "#8BB585",
            "ink": "#102819",
            "inkStrong": "#07170D",
            "body": "#21422D",
            "muted": "#426B50",
            "accent": "#D9531E",
            "secondary": "#0F766E",
            "gold": "#B45309",
            "hairline": "rgba(16, 40, 25, 0.18)",
            "footerBg": "#102819",
            "footerInk": "#DCEAD4",
        },
        "theme_config": {"pattern": "bauhaus-blocks", "scrimOpacity": 0.12},
    },
    {
        "brand_key": "electric-cobalt-poster",
        "name": "Electric Klein Cobalt",
        "description": "Iconic saturated cobalt-blue museum poster with blazing white type and solar yellow highlights.",
        "style_family": "bold",
        "polarity": "dark",
        "recommended_keywords": ["what-is-this", "faq", "quiz", "explainer"],
        "palette": {
            "canvasBg": "#1638D6",
            "canvasBgAlt": "#0F269E",
            "surfaceBg": "#1D44ED",
            "surfaceBorder": "rgba(255, 255, 255, 0.30)",
            "ink": "#FFFFFF",
            "inkStrong": "#FFFFFF",
            "body": "#E0E7FF",
            "muted": "#BFD0FF",
            "accent": "#FACC15",
            "secondary": "#34D399",
            "gold": "#FDE047",
            "hairline": "rgba(255, 255, 255, 0.25)",
            "footerBg": "#0A1B73",
            "footerInk": "#FFFFFF",
        },
        "theme_config": {"pattern": "bauhaus-blocks", "scrimOpacity": 0.26},
    },
    {
        "brand_key": "deep-forest-brass",
        "name": "Botanical Brass Pine",
        "description": "Deep hunter-green canvas textured with topographic contours and warm antique brass accents.",
        "style_family": "editorial",
        "polarity": "dark",
        "recommended_keywords": ["map", "policy-primer", "facts", "state-of-play"],
        "palette": {
            "canvasBg": "#08241C",
            "canvasBgAlt": "#113D30",
            "surfaceBg": "#0F3127",
            "surfaceBorder": "rgba(234, 179, 8, 0.32)",
            "ink": "#ECFDF5",
            "inkStrong": "#FFFFFF",
            "body": "#D1FAE5",
            "muted": "#86EFAC",
            "accent": "#EAB308",
            "secondary": "#34D399",
            "gold": "#FACC15",
            "hairline": "rgba(167, 243, 208, 0.20)",
            "footerBg": "#041611",
            "footerInk": "#FEF3C7",
        },
        "theme_config": {"pattern": "topographic", "scrimOpacity": 0.32},
    },
    {
        "brand_key": "cyber-synth-grid",
        "name": "Cyber Neon Matrix",
        "description": "Pitch obsidian canvas with glowing dual neon cyber-grid lines in electric magenta & cyan.",
        "style_family": "tech",
        "polarity": "dark",
        "recommended_keywords": ["data", "statistics", "analytical", "ranking-top-n"],
        "palette": {
            "canvasBg": "#070414",
            "canvasBgAlt": "#170B3B",
            "surfaceBg": "#120A2B",
            "surfaceBorder": "rgba(34, 211, 238, 0.34)",
            "ink": "#F8FAFC",
            "inkStrong": "#FFFFFF",
            "body": "#E2E8F0",
            "muted": "#94A3B8",
            "accent": "#FF2E88",
            "secondary": "#00F0FF",
            "gold": "#FDE047",
            "hairline": "rgba(0, 240, 255, 0.22)",
            "footerBg": "#03010A",
            "footerInk": "#00F0FF",
        },
        "theme_config": {"pattern": "cyber-grid", "scrimOpacity": 0.38},
    },
    {
        "brand_key": "swiss-vermilion",
        "name": "Swiss Bauhaus Poster",
        "description": "Museum-grade archival bone backdrop anchored by bold modernist red geometry & jet ink.",
        "style_family": "minimal",
        "polarity": "light",
        "recommended_keywords": ["comparison", "counterpoint", "fact-check", "myth-vs-fact"],
        "palette": {
            "canvasBg": "#F1ECE1",
            "canvasBgAlt": "#E5DDD0",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#141414",
            "ink": "#141414",
            "inkStrong": "#000000",
            "body": "#262626",
            "muted": "#525252",
            "accent": "#E11D48",
            "secondary": "#0284C7",
            "gold": "#D97706",
            "hairline": "rgba(20, 20, 20, 0.22)",
            "footerBg": "#141414",
            "footerInk": "#F1ECE1",
        },
        "theme_config": {"pattern": "bauhaus-blocks", "scrimOpacity": 0.1},
    },
    {
        "brand_key": "rose-quartz-magazine",
        "name": "Burgundy & Bone",
        "description": "Authoritative warm bone paper framed in deep wine burgundy and slate teal accents.",
        "style_family": "editorial",
        "polarity": "light",
        "recommended_keywords": ["counterpoint", "myth-vs-fact", "policy-primer", "case-study"],
        "palette": {
            "canvasBg": "#FAF6F3",
            "canvasBgAlt": "#EFE7E0",
            "surfaceBg": "#FFFFFF",
            "surfaceBorder": "#D6C5BC",
            "ink": "#3B0A18",
            "inkStrong": "#22040D",
            "body": "#4E1C2A",
            "muted": "#7D4856",
            "accent": "#9F1239",
            "secondary": "#0F766E",
            "gold": "#B45309",
            "hairline": "rgba(59, 10, 24, 0.16)",
            "footerBg": "#2A0812",
            "footerInk": "#FAF6F3",
        },
        "theme_config": {"pattern": "editorial-frame", "scrimOpacity": 0.1},
    },
]


def get_theme_preset(brand_key: Optional[str]) -> Dict[str, Any]:
    """Return matching built-in theme preset or fall back to warm-parchment."""
    if not brand_key:
        return BUILTIN_THEMES[0]
    key = brand_key.strip().lower()
    for t in BUILTIN_THEMES:
        if t["brand_key"] == key:
            return t
    return BUILTIN_THEMES[0]


def _mix_hex_py(hex_a: str, hex_b: str, t: float) -> str:
    def _p(h: str) -> Optional[tuple[int, int, int]]:
        c = str(h or "").strip().lstrip("#")
        if len(c) == 3:
            c = "".join(ch * 2 for ch in c)
        if len(c) != 6:
            return None
        try:
            return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
        except ValueError:
            return None
    a, b = _p(hex_a), _p(hex_b)
    if not a or not b:
        return hex_a
    r = max(0, min(255, round(a[0] + (b[0] - a[0]) * t)))
    g = max(0, min(255, round(a[1] + (b[1] - a[1]) * t)))
    bl = max(0, min(255, round(a[2] + (b[2] - a[2]) * t)))
    return f"#{r:02x}{g:02x}{bl:02x}"


def resolve_theme_tokens(
    *,
    theme_key: Optional[str] = None,
    bg_bytes: Optional[bytes] = None,
    bg_color: Optional[str] = None,
    polarity: str = "auto",
    accent_override: Optional[str] = None,
    secondary_override: Optional[str] = None,
    gold_override: Optional[str] = None,
    ink_override: Optional[str] = None,
    background_enabled: bool = True,
) -> Dict[str, Any]:
    """Build final contrast-safe color & surface tokens from preset, uploaded BG, or overrides."""
    preset = get_theme_preset(theme_key)
    pal = dict(preset["palette"])
    cfg = dict(preset.get("theme_config") or {})
    has_bg_color = bool(bg_color and bg_color.startswith("#"))

    luma = 240.0 if preset["polarity"] == "light" else 30.0
    if bg_bytes:
        luma = measure_image_luma(bg_bytes)
    elif has_bg_color and bg_color:
        luma = _hex_luma(bg_color)
        pal["canvasBg"] = bg_color
        pal["canvasBgAlt"] = _mix_hex_py(bg_color, "#FFFFFF" if luma < 140.0 else "#000000", 0.06)

    if polarity == "light":
        is_dark = False
    elif polarity == "dark":
        is_dark = True
    elif bg_bytes or has_bg_color:
        is_dark = luma < 140.0
    else:
        is_dark = preset["polarity"] == "dark"

    # When an image or custom base color overrides polarity vs the preset, adapt ink/surface cleanly
    if (bg_bytes or has_bg_color or polarity != "auto") and is_dark != (preset["polarity"] == "dark"):
        if is_dark:
            pal.update({
                "surfaceBg": _mix_hex_py(bg_color, "#FFFFFF", 0.09) if has_bg_color and bg_color else "#111827",
                "surfaceBorder": _mix_hex_py(bg_color, "#FFFFFF", 0.22) if has_bg_color and bg_color else "#334155",
                "ink": "#FFFFFF",
                "inkStrong": "#FFFFFF",
                "body": "#E2E8F0",
                "muted": "#94A3B8",
                "accent": pal.get("accent") if _hex_luma(pal.get("accent", "#FF8547")) > 110 else "#FF8547",
                "secondary": pal.get("secondary") if _hex_luma(pal.get("secondary", "#34D399")) > 110 else "#34D399",
                "hairline": "#334155",
                "footerBg": "#070E1A",
                "footerInk": "#F8FAFC",
            })
        else:
            pal.update({
                "surfaceBg": "#FFFFFF",
                "surfaceBorder": "#CBD5E1",
                "ink": "#0F2342",
                "inkStrong": "#09172E",
                "body": "#243247",
                "muted": "#526277",
                "accent": pal.get("accent") if _hex_luma(pal.get("accent", "#D9480F")) < 160 else "#D9480F",
                "secondary": pal.get("secondary") if _hex_luma(pal.get("secondary", "#116924")) < 160 else "#116924",
                "hairline": "#CBD5E1",
                "footerBg": "#0F2342",
                "footerInk": "#FAF5EB",
            })
    elif has_bg_color and bg_color and is_dark and not bg_bytes:
        pal["surfaceBg"] = _mix_hex_py(bg_color, "#FFFFFF", 0.08)
        pal["surfaceBorder"] = _mix_hex_py(bg_color, "#FFFFFF", 0.2)

    if not background_enabled:
        pal["canvasBg"] = "#FFFFFF" if not is_dark else "#0B1120"
        pal["canvasBgAlt"] = pal["canvasBg"]
        cfg["pattern"] = "none"

    if accent_override and accent_override.startswith("#"):
        pal["accent"] = accent_override
    if secondary_override and secondary_override.startswith("#"):
        pal["secondary"] = secondary_override
    if gold_override and gold_override.startswith("#"):
        pal["gold"] = gold_override
    has_ink_override = bool(ink_override and ink_override.startswith("#"))
    if has_ink_override and ink_override:
        pal["ink"] = ink_override
        pal["inkStrong"] = ink_override
        pal["body"] = _mix_hex_py(ink_override, pal["canvasBg"], 0.14)
        pal["muted"] = _mix_hex_py(ink_override, pal["canvasBg"], 0.36)

    return {
        "brand_key": preset["brand_key"],
        "is_dark": is_dark,
        "has_ink_override": has_ink_override,
        "palette": pal,
        "pattern": cfg.get("pattern", "radial-swoosh"),
        "scrimOpacity": float(cfg.get("scrimOpacity", 0.2)),
    }
