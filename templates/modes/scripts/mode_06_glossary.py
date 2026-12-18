"""Glossary Mode Carousel Builder (10-Slide Editorial Lexicon & Dictionary Index Deck).

Visual Signature: Oversized lexicon term spreads, phonetic pronunciation tags, custom
micro-schematics, "Don't Confuse With" red/green boundaries, and 8-term pocket index.
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from _brand_engine import (
    MAX_CAROUSEL_SLIDES,
    MIN_CAROUSEL_SLIDES,
    editorial_head_css,
    esc,
    header_block,
    render_extra_deep_slide,
    run_mode_cli,
    svg_icon,
    wrap_slide_html,
)

DEFAULT_TEMPLATE_DATA: Dict[str, Any] = {
    "meta": {
        "mode_label": "GLOSSARY",
        "issue_code": "LEXICON 06",
        "footer_text": "SWIPE TO DECODE  ·  GLOSSARY",
        "closing_footer_text": "SAVE  ·  SHARE  ·  LEARN",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "kicker": "Tech Lexicon · IndiaAI & Semiconductor Edition",
        "title": "8 AI & Chip Terms Everyone Mixes Up",
        "subtitle": "Decode GPUs, Fabs, OSAT, 3nm, HBM, and Sovereign Compute with zero buzzword fluff.",
        "index_pills": ["01 GPU vs NPU", "02 Foundry / Fab", "03 OSAT / ATMP", "04 3nm Node", "05 HBM Stack", "06 LLM vs SLM", "07 Train vs Infer", "08 Sovereign Cloud"],
    },
    "terms": [
        {
            "num": "01", "term": "GPU vs. NPU", "pron": "[gee-pee-yoo] · compute engine", "icon": "cpu",
            "definition": "A GPU crunches thousands of parallel math tasks to train big AI models; an NPU runs compact AI efficiently on your phone or laptop battery.",
            "contrast": "Don’t confuse with CPU — CPUs run sequential OS logic, not massive matrix math.",
            "india": "IndiaAI Mission scaled shared GPU capacity past 45,000+ units by mid-2026.",
        },
        {
            "num": "02", "term": "Foundry / Fab", "pron": "[fawn-dree] · fabrication plant", "icon": "building",
            "definition": "An ultra-clean factory that prints microscopic circuits onto pure silicon wafers using extreme lithography.",
            "contrast": "Don’t confuse with chip design — design houses write blueprints; fabs manufacture wafers.",
            "india": "India Semiconductor Mission approved Tata-PSMC commercial fab in Dholera, Gujarat.",
        },
        {
            "num": "03", "term": "OSAT / ATMP", "pron": "[oh-sat] · assembly & test", "icon": "layers",
            "definition": "Outsourced Semiconductor Assembly & Test plants slice finished silicon wafers into single chips, encase them, and stress-test every pin.",
            "contrast": "Don’t confuse with front-end fabs — OSAT is lower-capex back-end packaging, crucial for supply chains.",
            "india": "Micron (Sanand) & Tata-TSAT (Assam) are among India’s 12+ approved ISM units.",
        },
        {
            "num": "04", "term": "3nm Process Node", "pron": "[three-nanometer] · transistor scale", "icon": "target",
            "definition": "A shorthand generation tag for ultra-dense chip blueprints packing billions of tiny transistors for higher speed at lower power.",
            "contrast": "Don’t take ‘3nm’ literally — it’s a marketing node name, not one exact physical gate width.",
            "india": "India inaugurated advanced 3nm chip design centers in Noida and Bengaluru.",
        },
        {
            "num": "05", "term": "HBM (High Bandwidth Memory)", "pron": "[aitch-bee-em] · stacked memory", "icon": "activity",
            "definition": "Memory chips stacked vertically like skyscrapers right beside an AI GPU so data feeds at terabytes per second.",
            "contrast": "Don’t confuse with laptop RAM — standard DDR memory is far too slow for frontier AI GPUs.",
            "india": "HBM supply bottlenecks often limit AI server rollouts globally more than GPUs alone.",
        },
        {
            "num": "06", "term": "LLM vs. SLM", "pron": "[es-el-em] · compact AI", "icon": "book",
            "definition": "Large Language Models use hundreds of billions of parameters for broad tasks; Small Language Models are lean, fast, and tailored for specific jobs.",
            "contrast": "Bigger isn’t always smarter — SLMs run cheaper and faster for regional languages & banking.",
            "india": "IndiaAI Mission backs indigenous Large Multimodal & Small Language Models across Indian tongues.",
        },
        {
            "num": "07", "term": "Training vs. Inference", "pron": "[in-fer-ens] · running AI", "icon": "bolt",
            "definition": "Training teaches a model patterns from huge datasets once; Inference is every single prompt you run afterward.",
            "contrast": "Inference dominates lifetime cloud bills once millions of users query a model daily.",
            "india": "IndiaAI Compute Portal offers subsidized GPU access (e.g. ₹65/hr) to startups.",
        },
        {
            "num": "08", "term": "Sovereign Compute", "pron": "[sov-rin] · domestic AI stack", "icon": "shield",
            "definition": "Domestic GPU clusters, datasets, and foundational models hosted inside national borders under local privacy & strategic rules.",
            "contrast": "Not about banning global tools — it ensures domestic startups aren’t locked out of compute.",
            "india": "Backed by India’s ₹10,300+ Cr IndiaAI Mission & ₹76,000 Cr Semiconductor framework.",
        },
    ],
    "closing": {
        "eyebrow": "POCKET REFERENCE INDEX",
        "title": "All 8 Terms on One Saveable Page",
        "sources": [
            "Press Information Bureau (PIB) — IndiaAI Mission Compute & 3nm Design Updates",
            "India Semiconductor Mission (ISM / MeitY) — Approved Projects & Outlay",
        ],
        "cta": "Save this glossary · Share with tech & finance friends",
    },
    "extra_slides": [],
}


def build_slides(
    data: Dict[str, Any],
    *,
    cover_bg_uri: str | None,
    slide_bg_uri: str | None,
    cover_tokens: Dict[str, Any],
    slide_tokens: Dict[str, Any],
    handle: str,
) -> List[str]:
    m = data["meta"]
    terms = list(data["terms"])
    extra = list(data.get("extra_slides") or [])
    total = 2 + len(terms) + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []
    c = data["cover"]
    pills_html = "".join(f'<div class="gl-pill">{esc(p)}</div>' for p in c["index_pills"])
    body1 = f"""
    <div class="gl-top"><span>{esc(handle)}</span><span class="gl-tag">{esc(m['mode_label'])} · {esc(m['issue_code'])}</span></div>
    <div class="gl-k serif-accent">{esc(c['kicker'])}</div>
    <h1 class="display-num gl-h1">{esc(c['title'])}</h1>
    <p class="gl-sub">{esc(c['subtitle'])}</p>
    <div class="gl-pills">{pills_html}</div>
    """
    css1 = """
    .gl-top { display:flex; justify-content:space-between; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:26px; font-size:21px; font-weight:900; color:var(--ink); }
    .gl-tag { color:var(--accent); font-size:19px; letter-spacing:1.4px; }
    .gl-k { font-size:32px; color:var(--accent); margin-bottom:10px; }
    .gl-h1 { font-size:72px; font-weight:900; line-height:1.0; color:var(--ink-strong); margin-bottom:18px; }
    .gl-sub { font-size:25px; line-height:1.38; color:var(--body); margin-bottom:34px; }
    .gl-pills { flex:1; display:grid; grid-template-columns:1fr 1fr; gap:16px; align-content:center; }
    .gl-pill { border-top:2px solid var(--ink); padding:18px 0; font-size:26px; font-weight:900; color:var(--ink-strong); }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    for i, t in enumerate(terms, start=2):
        tbody = f"""
        <div class="tm-head">
          <div class="display-num tm-num">{esc(t['num'])}</div>
          <div class="tm-ico">{svg_icon(t['icon'], 48, 'var(--accent)', 2.0)}</div>
        </div>
        <div class="tm-pron mono">{esc(t['pron'])}</div>
        <h2 class="display-num tm-word">{esc(t['term'])}</h2>
        <div class="tm-def">{esc(t['definition'])}</div>
        <div class="tm-box">
          <div class="tm-lbl" style="color:var(--accent);">DON’T CONFUSE WITH</div>
          <div class="tm-txt">{esc(t['contrast'])}</div>
        </div>
        <div class="tm-box">
          <div class="tm-lbl" style="color:var(--green);">INDIA CONTEXT</div>
          <div class="tm-txt">{esc(t['india'])}</div>
        </div>
        """
        tcss = """
        .tm-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
        .tm-num { font-size:86px; font-weight:900; color:var(--accent); line-height:0.9; }
        .tm-pron { font-size:22px; color:var(--muted); font-weight:700; margin-bottom:10px; }
        .tm-word { font-size:66px; font-weight:900; color:var(--ink-strong); line-height:1.04; margin-bottom:26px; }
        .tm-def { font-size:30px; font-weight:600; line-height:1.42; color:var(--ink); border-top:3px solid var(--ink); border-bottom:2px solid var(--hairline-strong); padding:32px 0; margin-bottom:34px; }
        .tm-box { border-left:6px solid var(--accent); padding:16px 0 16px 24px; margin-bottom:30px; }
        .tm-box:last-of-type { border-left-color:var(--green); margin-bottom:0; }
        .tm-lbl { font-size:20px; font-weight:900; letter-spacing:1.4px; margin-bottom:10px; }
        .tm-txt { font-size:26px; line-height:1.42; color:var(--body); font-weight:600; }
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=i, total_slides=total, body_html=tbody, footer_text=m["footer_text"], extra_css=tcss))

    for idx, spec in enumerate(extra, start=2 + len(terms)):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    idx_rows = "".join(
        f'<div class="ix-r"><span class="display-num ix-n">{esc(t["num"])}</span><span class="ix-w">{esc(t["term"])}</span></div>'
        for t in terms
    )
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    cbody = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="ix-grid">{idx_rows}</div>
    <div class="ix-src"><div class="ix-sh">VERIFIED SOURCES</div><ul class="ix-sl">{srcs}</ul></div>
    <div class="ix-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    ccss = editorial_head_css(46) + """
    .ix-grid { flex:1; display:grid; grid-template-columns:1fr 1fr; gap:12px 26px; border-top:2px solid var(--ink); border-bottom:2px solid var(--ink); padding:18px 0; margin:14px 0 20px; align-content:space-evenly; }
    .ix-r { display:flex; align-items:baseline; gap:14px; border-bottom:1.5px solid var(--hairline); padding:12px 0; }
    .ix-n { font-size:34px; font-weight:900; color:var(--accent); }
    .ix-w { font-size:23px; font-weight:800; color:var(--ink-strong); }
    .ix-src { margin-bottom:18px; }
    .ix-sh { font-size:19px; font-weight:900; letter-spacing:1.3px; color:var(--accent); margin-bottom:8px; }
    .ix-sl { list-style:none; font-size:20px; line-height:1.4; color:var(--body); font-weight:600; }
    .ix-cta { display:flex; align-items:center; gap:12px; font-size:22px; font-weight:800; color:var(--accent); max-width:620px; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=cbody, footer_text=m["closing_footer_text"], extra_css=ccss))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Glossary",
        default_pptx_name="06_Glossary_Template.pptx",
        preview_slug="06_glossary",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
