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
        "theme_config": {"pattern": "orb-glow", "scrimOpacity": 0.4},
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
        "theme_config": {"pattern": "swiss-dots", "scrimOpacity": 0.08},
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
        "theme_config": {"pattern": "masthead-lines", "scrimOpacity": 0.05},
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
        "theme_config": {"pattern": "orb-glow", "scrimOpacity": 0.1},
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
        "theme_config": {"pattern": "soft-arcs", "scrimOpacity": 0.38},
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
        "theme_config": {"pattern": "swiss-dots", "scrimOpacity": 0.08},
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
        "theme_config": {"pattern": "soft-arcs", "scrimOpacity": 0.09},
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
            "accent": "#DB2777",
            "secondary": "#059669",
            "gold": "#D97706",
            "hairline": "rgba(46, 16, 101, 0.14)",
            "footerBg": "#2E1065",
            "footerInk": "#F5F3FF",
        },
        "theme_config": {"pattern": "orb-glow", "scrimOpacity": 0.08},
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


def resolve_theme_tokens(
    *,
    theme_key: Optional[str] = None,
    bg_bytes: Optional[bytes] = None,
    bg_color: Optional[str] = None,
    polarity: str = "auto",
    accent_override: Optional[str] = None,
    ink_override: Optional[str] = None,
    background_enabled: bool = True,
) -> Dict[str, Any]:
    """Build final contrast-safe color & surface tokens from preset, uploaded BG, or overrides."""
    preset = get_theme_preset(theme_key)
    pal = dict(preset["palette"])
    cfg = dict(preset.get("theme_config") or {})

    luma = 240.0 if preset["polarity"] == "light" else 30.0
    if bg_bytes:
        luma = measure_image_luma(bg_bytes)
    elif bg_color and bg_color.startswith("#"):
        luma = _hex_luma(bg_color)
        pal["canvasBg"] = bg_color
        pal["canvasBgAlt"] = bg_color

    if polarity == "light":
        is_dark = False
    elif polarity == "dark":
        is_dark = True
    elif bg_bytes or (bg_color and bg_color.startswith("#")):
        is_dark = luma < 140.0
    else:
        is_dark = preset["polarity"] == "dark"

    # When an image overrides polarity vs the chosen preset, adapt ink/surface cleanly
    if (bg_bytes or bg_color) and is_dark != (preset["polarity"] == "dark"):
        if is_dark:
            pal.update({
                "surfaceBg": "rgba(12, 24, 42, 0.72)",
                "surfaceBorder": "rgba(255, 255, 255, 0.16)",
                "ink": "#FFFFFF",
                "inkStrong": "#FFFFFF",
                "body": "#E2E8F0",
                "muted": "#94A3B8",
                "accent": pal.get("accent") if _hex_luma(pal.get("accent", "#FF8547")) > 110 else "#FF8547",
                "secondary": "#34D399",
                "hairline": "rgba(255, 255, 255, 0.18)",
                "footerBg": "#070E1A",
                "footerInk": "#F8FAFC",
            })
        else:
            pal.update({
                "surfaceBg": "rgba(255, 255, 255, 0.86)",
                "surfaceBorder": "rgba(15, 23, 42, 0.14)",
                "ink": "#0F2342",
                "inkStrong": "#09172E",
                "body": "#243247",
                "muted": "#526277",
                "accent": "#D9480F",
                "secondary": "#116924",
                "hairline": "rgba(15, 35, 66, 0.16)",
                "footerBg": "#0F2342",
                "footerInk": "#FAF5EB",
            })

    if not background_enabled:
        pal["canvasBg"] = "#FFFFFF" if not is_dark else "#0B1120"
        pal["canvasBgAlt"] = pal["canvasBg"]
        cfg["pattern"] = "none"

    if accent_override:
        pal["accent"] = accent_override
    if ink_override:
        pal["ink"] = ink_override
        pal["inkStrong"] = ink_override

    return {
        "brand_key": preset["brand_key"],
        "is_dark": is_dark,
        "palette": pal,
        "pattern": cfg.get("pattern", "radial-swoosh"),
        "scrimOpacity": float(cfg.get("scrimOpacity", 0.2)),
    }
