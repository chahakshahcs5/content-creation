"""Canonical 5-Category / 37-Keyword Catalog, Auto-Matcher, and 10-20 Slide Topic Builder.

Single source of truth shared between Python CLI/FastAPI and Next.js TypeScript via catalog.json.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


from .keywords import KEYWORD_LIST

def get_keyword_spec(keyword: Optional[str]) -> Dict[str, Any]:
    """Lookup keyword spec by slug or display name; defaults to 'explainer'."""
    if not keyword:
        return KEYWORD_LIST[0]
    norm = re.sub(r"[^a-z0-9]+", "-", keyword.strip().lower()).strip("-")
    for kw in KEYWORD_LIST:
        if kw["slug"] == norm or kw["name"].lower() == keyword.strip().lower():
            return kw
    # Partial trigger match
    for kw in KEYWORD_LIST:
        for trig in kw["triggers"]:
            if trig in keyword.lower():
                return kw
    return KEYWORD_LIST[0]


def detect_keyword_from_topic(topic: str) -> Dict[str, Any]:
    """Detect the best-matching keyword from a topic string."""
    lower = (topic or "").lower()
    best_score = -1
    best_kw = KEYWORD_LIST[0]
    for kw in KEYWORD_LIST:
        score = 0
        if kw["name"].lower() in lower:
            score += 10
        for trig in kw["triggers"]:
            if trig in lower:
                score += 4 + len(trig.split())
        if score > best_score:
            best_score = score
            best_kw = kw
    return best_kw


def _expand_slides_for_keyword(
    kw: Dict[str, Any],
    data: Dict[str, Any],
    target_slides: int,
    include_cover: bool,
    variant_key: str = "editorial-signature",
) -> Tuple[Optional[Dict[str, Any]], List[Dict[str, Any]], Dict[str, Any]]:
    """Produce structured cover + inner slides + closing strictly summing to target_slides (10..20)."""
    target_slides = max(10, min(20, int(target_slides)))
    sample = kw["sampleData"]
    topic = data.get("topic") or data.get("cover", {}).get("title") or sample["topic"]
    cover_in = data.get("cover") or {}
    meta_in = data.get("meta") or {}
    closing_in = data.get("closing") or {}

    cover_subtitle = cover_in.get("subtitle") or sample["cover"]["subtitle"]
    cover: Optional[Dict[str, Any]] = None
    if include_cover:
        cover = {
            "style": cover_in.get("style") or "hero",
            "kicker": cover_in.get("kicker") or sample["cover"]["kicker"],
            "title": cover_in.get("title") or topic,
            "subtitle": cover_subtitle,
            "badge": cover_in.get("badge") or f"{kw['name'].upper()} · {target_slides} SLIDES",
            "metrics": cover_in.get("metrics") or sample["cover"]["metrics"],
        }

    closing = {
        "eyebrow": closing_in.get("eyebrow") or "KEY TAKEAWAY & SOURCES",
        "title": closing_in.get("title") or f"{topic}: What to Remember",
        "takeaway": closing_in.get("takeaway") or cover_subtitle,
        "sources": closing_in.get("sources") or data.get("sources") or sample["sources"],
        "cta": closing_in.get("cta") or f"Save & share this {kw['name']} deck",
    }

    # How many inner slides needed?
    # Total = (1 if include_cover else 0) + len(inner_slides) + 1 (closing)
    needed_inner = target_slides - (2 if include_cover else 1)

    user_slides = list(data.get("slides") or [])
    if user_slides:
        inner = user_slides[:]
    else:
        hero = data.get("heroMetric") or sample["heroMetric"]
        pillars = data.get("pillars") or sample["pillars"]
        left_col = data.get("leftColumn") or sample["leftColumn"]
        right_col = data.get("rightColumn") or sample["rightColumn"]
        steps = data.get("steps") or sample["steps"]
        bars = data.get("bars") or sample["bars"]
        motif = kw["visualMotif"]

        topic_is_question = topic.strip().lower().startswith(("how ", "what ", "why ", "when ", "where ", "who ", "is ", "are ", "can "))
        context_title = "The Headline Number Behind the Story" if topic_is_question else f"Why {topic} Stands Out Right Now"
        pillars_title = f"Four Core Pillars of {topic}" if len(topic) <= 28 else "Four Core Building Blocks"
        flow_title = f"Tracing {topic}" if len(topic) <= 28 and not topic_is_question else "How It Unfolds Step by Step"

        inner = [
            {
                "id": "s-context",
                "layout": "hero_stat",
                "eyebrow": "THE ANCHOR NUMBER",
                "title": context_title,
                "subtitle": cover_subtitle,
                "heroValue": hero["value"],
                "heroLabel": hero["label"],
                "items": pillars[:3],
            },
            {
                "id": "s-pillars",
                "layout": "kpi_grid",
                "eyebrow": "CORE BREAKDOWN",
                "title": pillars_title,
                "subtitle": kw["description"],
                "items": pillars[:4],
            },
            {
                "id": "s-contrast",
                "layout": "myth_fact" if motif == "myth_fact" else ("winners_losers" if motif == "winners_losers" else ("before_after" if motif == "before_after" else "comparison_table")),
                "eyebrow": "SIDE-BY-SIDE CONTRAST",
                "title": f"{left_col['heading']} vs. {right_col['heading']}",
                "leftColumn": left_col,
                "rightColumn": right_col,
                "items": pillars[:2],
            },
            {
                "id": "s-flow",
                "layout": "timeline" if motif == "timeline" else ("checklist" if motif == "checklist" else ("quiz_question" if motif == "quiz" else "process_flow")),
                "eyebrow": "STEP-BY-STEP FLOW" if motif != "quiz" else "CHALLENGE QUESTIONS",
                "title": flow_title if motif != "quiz" else "Test Yourself Before Looking at Answers",
                "items": steps[:4],
            },
            {
                "id": "s-data",
                "layout": "donut_share" if motif == "donut" else ("map_callouts" if motif == "map" else "bar_compare"),
                "eyebrow": "EVIDENCE & BENCHMARKS",
                "title": "Numbers & Distribution Behind the Story",
                "bars": bars[:5],
                "items": [{"code": f"0{i+1}", "title": b["label"], "body": b["display"], "pct": b["pct"]} for i, b in enumerate(bars[:4])],
            },
        ]

        # Build dedicated deep-dive / item slides for slots 6..8+
        for idx, p in enumerate(pillars):
            step_ctx = steps[idx % len(steps)]
            tag_label = p.get("tag") or kw["name"]
            inner.append({
                "id": f"s-pillar-{idx+1}",
                "layout": "quote_pull" if motif == "quote" and idx == 0 else ("paradox_clash" if motif == "paradox" and idx == 0 else ("quiz_answer" if motif == "quiz" and idx == 0 else "editorial_split")),
                "eyebrow": f"DEEP LENS 0{idx+1}",
                "title": p["title"],
                "subtitle": f"Pillar {idx+1} of {len(pillars)} · {tag_label}",
                "heroValue": tag_label,
                "heroLabel": kw["name"],
                "items": [
                    {"code": "01", "title": "How It Works", "body": p["body"]},
                    {"code": "02", "title": step_ctx["title"], "body": step_ctx["body"]},
                ],
                "leftColumn": left_col,
                "rightColumn": right_col,
            })

    # Variant-specific composition so each template family reads differently
    if not user_slides:
        if variant_key == "data-visual-grid":
            data_slide = next((sl for sl in inner if sl.get("id") == "s-data"), None)
            rest = [sl for sl in inner if sl.get("id") != "s-data"]
            bars_all = data.get("bars") or sample["bars"]
            chart_slides = [
                {
                    "id": "s-chart-rank",
                    "layout": "bar_compare",
                    "eyebrow": "RANKED BENCHMARKS",
                    "title": "Every Metric Side by Side",
                    "bars": bars_all,
                    "items": [
                        {"code": f"0{i+1}", "title": b["label"], "body": b["display"], "pct": b["pct"]}
                        for i, b in enumerate(bars_all[:4])
                    ],
                },
                {
                    "id": "s-chart-share",
                    "layout": "donut_share",
                    "eyebrow": "SHARE OF TOTAL",
                    "title": "Where the Numbers Concentrate",
                    "bars": bars_all,
                    "items": (data.get("pillars") or sample["pillars"])[:4],
                },
            ]
            inner = ([data_slide] if data_slide else []) + chart_slides + rest
        elif variant_key == "executive-brief":
            for sl in inner:
                if sl.get("layout") == "editorial_split":
                    sl["layout"] = "big_index"
            order = {
                "hero_stat": 0,
                "comparison_table": 1,
                "bar_compare": 2,
                "kpi_grid": 3,
                "big_index": 4,
            }
            inner.sort(key=lambda sl: order.get(sl.get("layout"), 6))

    # Pad or trim cleanly to hit exact needed_inner (ensuring total 10..20)
    extra_pool = data.get("extra_slides") or []
    for ex in extra_pool:
        if len(inner) >= needed_inner:
            break
        inner.append({
            "id": f"s-extra-{len(inner)+1}",
            "layout": ex.get("layout", "editorial_split"),
            "eyebrow": ex.get("eyebrow", "EXTENDED INSIGHT"),
            "title": ex.get("title", "Additional Context"),
            "subtitle": ex.get("subtitle", ""),
            "items": ex.get("points") or ex.get("items") or [],
        })

    pad_idx = 0
    steps_ref = data.get("steps") or sample["steps"]
    bars_ref = data.get("bars") or sample["bars"]
    while len(inner) < needed_inner:
        pad_idx += 1
        st = steps_ref[(pad_idx - 1) % len(steps_ref)]
        br = bars_ref[(pad_idx - 1) % len(bars_ref)]
        inner.append({
            "id": f"s-pad-{pad_idx}",
            "layout": "big_index" if pad_idx % 2 == 1 else "editorial_split",
            "eyebrow": f"EXTENDED BRIEF · PART {pad_idx:02d}",
            "title": f"{st['title']} — Key Operational Detail",
            "subtitle": st["body"],
            "heroValue": br["display"],
            "heroLabel": br["label"],
            "items": [
                {"code": "01", "title": st["title"], "body": st["body"]},
                {"code": "02", "title": br["label"], "body": f"Benchmark indicator: {br['display']}"},
            ],
        })

    inner = inner[:needed_inner]
    return cover, inner, closing


def build_topic_payload(
    *,
    keyword: Optional[str] = None,
    topic: Optional[str] = None,
    user_data: Optional[Dict[str, Any]] = None,
    slide_count: int = 10,
    include_cover: bool = True,
    variant_key: str = "editorial-signature",
) -> Dict[str, Any]:
    """Assemble complete normalized payload (PPT 10-20 slides, Infographic, Cover) from topic & input JSON."""
    kw = get_keyword_spec(keyword) if keyword else detect_keyword_from_topic(topic or "")
    raw = dict(user_data or {})
    if topic and not raw.get("topic"):
        raw["topic"] = topic

    slide_count = max(10, min(20, int(slide_count)))
    cover, slides, closing = _expand_slides_for_keyword(kw, raw, slide_count, include_cover, variant_key)
    sample = kw["sampleData"]

    infographic = raw.get("infographic") or {
        "eyebrow": f"{kw['name'].upper()} · ONE-PAGE VISUAL",
        "title": raw.get("topic") or sample["topic"],
        "subtitle": (cover["subtitle"] if cover else sample["cover"]["subtitle"]),
        "heroMetric": raw.get("heroMetric") or sample["heroMetric"],
        "visualType": kw["visualMotif"],
        "pillars": raw.get("pillars") or sample["pillars"],
        "leftColumn": raw.get("leftColumn") or sample["leftColumn"],
        "rightColumn": raw.get("rightColumn") or sample["rightColumn"],
        "steps": raw.get("steps") or sample["steps"],
        "bars": raw.get("bars") or sample["bars"],
        "takeaway": closing["takeaway"],
        "sources": closing["sources"],
    }

    return {
        "keywordSlug": kw["slug"],
        "keywordName": kw["name"],
        "categorySlug": kw["categorySlug"],
        "categoryName": kw["categoryName"],
        "variantKey": variant_key,
        "topic": raw.get("topic") or sample["topic"],
        "meta": {**sample["meta"], **(raw.get("meta") or {})},
        "includeCover": include_cover,
        "slideCount": slide_count,
        "cover": cover,
        "slides": slides,
        "closing": closing,
        "infographic": infographic,
    }


