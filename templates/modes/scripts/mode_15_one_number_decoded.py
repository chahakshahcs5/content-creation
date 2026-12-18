"""One Number Decoded Mode Carousel Builder (10-Slide Macro-to-Micro Zoom Lens Deck).

Visual Signature: Monumental hero numeral ('0.700'), 3-pillar anatomical splitting,
progressive magnification lens rings, and what the headline score includes vs. hides.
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
        "mode_label": "ONE NUMBER DECODED",
        "issue_code": "NUMBER LENS 15",
        "footer_text": "INSIDE ONE HEADLINE NUMBER  ·  DECODED",
        "closing_footer_text": "SAVE  ·  SHARE  ·  DECODE MORE",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "UNDP HUMAN DEVELOPMENT REPORT",
        "hero_number": "0.700",
        "title": "India Just Crossed Into High Human Development",
        "subtitle": "Rank #127 out of 193 nations — what the 0.700 score counts, how it climbed, and what inequality it still hides.",
    },
    "meaning": {
        "eyebrow": "THE THRESHOLD CROSSING",
        "title": "Why 0.700 Is a Historic Cutoff",
        "scale": [
            {"band": "Low (<0.550)", "mark": 0.45},
            {"band": "Medium (0.550–0.699)", "mark": 0.65},
            {"band": "High (0.700–0.799) ← INDIA NOW", "mark": 0.70},
            {"band": "Very High (0.800+)", "mark": 0.88},
        ],
        "note": "India moved out of the ‘Medium’ bracket for the first time, reaching Rank 127 of 193 countries.",
    },
    "formula": {
        "eyebrow": "INSIDE THE SCORE",
        "title": "Three Equal Pillars Behind 0.700",
        "pillars": [
            {"num": "1/3", "name": "Health (Life Expectancy)", "val": "~72.5 Years", "note": "Life expectancy at birth climbed steadily over decades."},
            {"num": "1/3", "name": "Education (Schooling)", "val": "~13 Expected Yrs", "note": "Measures both expected years for kids & adult mean years."},
            {"num": "1/3", "name": "Standard of Living (GNI)", "val": "PPP Per Capita", "note": "Adjusted for purchasing power parity across goods."},
        ],
    },
    "pillar_health": {
        "eyebrow": "PILLAR 01 · LONGEVITY",
        "title": "Living Longer: Toward ~72.5 Years at Birth",
        "body": "Lower infant & maternal mortality, wider immunization, and clean-water/sanitation coverage steadily added healthy years across Indian states.",
    },
    "pillar_edu": {
        "eyebrow": "PILLAR 02 · EDUCATION",
        "title": "School Enrolment Rose — Quality Is Next",
        "body": "A child entering school in India now expects ~13 years of schooling, though adult mean years and foundational learning scores still leave headroom.",
    },
    "pillar_income": {
        "eyebrow": "PILLAR 03 · LIVING STANDARDS",
        "title": "Digital Rails & Income Growth Compounded",
        "body": "Sustained GDP growth alongside Digital Public Infrastructure (UPI, Aadhaar, AA) widened formal financial access and lifted real GNI per capita.",
    },
    "hides": {
        "eyebrow": "WHAT 0.700 HIDES",
        "title": "Three Blind Spots Inside Any National Average",
        "items": [
            {"num": "01", "t": "State-to-State Spread", "b": "Southern & western states score far higher than lagging rural districts."},
            {"num": "02", "t": "Inequality Adjustment (IHDI)", "b": "When adjusted for income & gender gaps, effective human development drops."},
            {"num": "03", "t": "Environment & Air Quality", "b": "Standard 0.700 doesn’t fully penalize urban pollution or heat stress."},
        ],
    },
    "trajectory": {
        "eyebrow": "THE CLIMB",
        "title": "From 0.685+ Momentum to Crossing 0.700",
        "points": [
            {"t": "Steady Multi-Decade Gains", "b": "Consistent health + enrolment progress lifted India across the 0.700 bar."},
            {"t": "Next Target: 0.800 (‘Very High’)", "b": "Requires boosting female LFPR, school learning outcomes & per-capita income."},
        ],
    },
    "takeaway_zoom": {
        "eyebrow": "THE ZOOM-OUT RULE",
        "title": "How to Use Composite Indices Wisely",
        "bullets": [
            "Look at the 3 sub-components separately before celebrating",
            "Compare against Inequality-Adjusted HDI (IHDI) and Gender Inequality",
            "Track state-level dispersion where policy actually bites",
        ],
    },
    "closing": {
        "eyebrow": "DECODED RECAP & SOURCES",
        "title": "0.700 Is a Milestone, Not the Finish Line",
        "takeaway": "Entering ‘High Human Development’ at Rank 127 confirms steady gains in health, schooling, and incomes—while spotlighting inequality and urban jobs ahead.",
        "sources": [
            "UNDP Human Development Report (2026) — India 0.700 Score & Rank 127/193",
            "Press Information Bureau (PIB) — India HDR & DPI Commentary",
        ],
        "cta": "Save this breakdown · Share with macro & UPSC readers",
    },
    "extra_slides": [],
}


def build_slides(data: Dict[str, Any], *, cover_bg_uri: str | None, slide_bg_uri: str | None, cover_tokens: Dict[str, Any], slide_tokens: Dict[str, Any], handle: str) -> List[str]:
    m = data["meta"]
    extra = list(data.get("extra_slides") or [])
    total = 10 + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []
    c = data["cover"]
    lens_svg = f"""
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="484" cy="190" r="175" fill="none" stroke="var(--hairline)" stroke-width="2" stroke-dasharray="8 8"/>
      <circle cx="484" cy="190" r="142" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="4"/>
      <text x="484" y="216" font-size="94" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(c['hero_number'])}</text>
    </svg>
    """
    body1 = f"""
    <div class="on-top"><span>{esc(handle)}</span><span class="on-tg">{esc(c['tag'])}</span></div>
    <div class="on-lens">{lens_svg}</div>
    <h1 class="display-num on-h1">{esc(c['title'])}</h1>
    <p class="on-sub">{esc(c['subtitle'])}</p>
    """
    css1 = """
    .on-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:16px;font-size:21px;font-weight:900;color:var(--ink);}
    .on-tg{color:var(--accent);letter-spacing:1.4px;}
    .on-lens{margin:16px 0;}
    .on-h1{font-size:62px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:18px;text-align:center;}
    .on-sub{font-size:25px;line-height:1.38;color:var(--body);text-align:center;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Cutoff Scale
    mn = data["meaning"]
    sc_rows = "".join(
        f'<div class="mn2-r {"mn2-hi" if i==2 else ""}"><div class="mn2-b">{esc(s["band"])}</div><div class="display-num mn2-m">{s["mark"]:.3f}</div></div>'
        for i, s in enumerate(mn["scale"])
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(mn['eyebrow'], mn['title'])}<div class='mn2-l'>{sc_rows}</div><div class='mn2-n'>{esc(mn['note'])}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".mn2-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin:16px 0 18px;}.mn2-r{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid var(--hairline);padding:18px 14px;}.mn2-hi{background:var(--green-soft);border-radius:12px;border-bottom:none;}.mn2-b{font-size:25px;font-weight:900;color:var(--ink-strong);}.mn2-m{font-size:38px;font-weight:900;color:var(--accent);}.mn2-n{font-size:22px;font-weight:700;color:var(--green);}"))

    # 3. 3 Equal Pillars
    fm = data["formula"]
    f_rows = "".join(f'<div class="fm-r"><div class="display-num fm-n">{esc(p["num"])}</div><div><div class="fm-t">{esc(p["name"])} · <span style="color:var(--accent);">{esc(p["val"])}</span></div><div class="fm-b">{esc(p["note"])}</div></div></div>' for p in fm["pillars"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(fm['eyebrow'], fm['title'])}<div class='fm-l'>{f_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".fm-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.fm-r{display:grid;grid-template-columns:110px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;align-items:center;}.fm-r:last-child{border-bottom:none;}.fm-n{font-size:58px;font-weight:900;color:var(--green);line-height:1;}.fm-t{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.fm-b{font-size:22px;line-height:1.38;color:var(--body);}"))

    # Slides 4, 5, 6: Individual Pillar Zooms
    for idx, key in enumerate(["pillar_health", "pillar_edu", "pillar_income"], start=4):
        pk = data[key]
        pbody = f"""{header_block(pk['eyebrow'], pk['title'])}<div class="pk-zoom serif-accent">“{esc(pk['body'])}”</div>"""
        pcss = editorial_head_css(50) + ".pk-zoom{flex:1;display:flex;align-items:center;font-size:34px;line-height:1.42;color:var(--ink-strong);border-top:3px solid var(--ink);border-left:6px solid var(--accent);padding-left:28px;margin-top:24px;}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=pbody, footer_text=m["footer_text"], extra_css=pcss))

    # 7. What It Hides
    hd = data["hides"]
    h_rows = "".join(f'<div class="hd-r"><div class="display-num hd-n">{esc(x["num"])}</div><div><div class="hd-t">{esc(x["t"])}</div><div class="hd-b">{esc(x["b"])}</div></div></div>' for x in hd["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(hd['eyebrow'], hd['title'])}<div class='hd-l'>{h_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".hd-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.hd-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.hd-r:last-child{border-bottom:none;}.hd-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.hd-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.hd-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. Trajectory
    tj = data["trajectory"]
    t_rows = "".join(f'<div class="tj-r"><div class="tj-t">{esc(p["t"])}</div><div class="tj-b">{esc(p["b"])}</div></div>' for p in tj["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(tj['eyebrow'], tj['title'])}<div class='tj-l'>{t_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".tj-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.tj-r{border-bottom:1.5px solid var(--hairline);padding:34px 0;}.tj-r:last-child{border-bottom:none;}.tj-t{font-size:32px;font-weight:900;color:var(--green);margin-bottom:12px;}.tj-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 9. Zoom-out rule
    tz = data["takeaway_zoom"]
    tz_r = "".join(f'<div class="tz-r"><span class="display-num tz-n">0{i+1}</span><span class="tz-t">{esc(b)}</span></div>' for i, b in enumerate(tz["bullets"]))
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(tz['eyebrow'], tz['title'])}<div class='tz-l'>{tz_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".tz-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.tz-r{display:grid;grid-template-columns:80px 1fr;gap:20px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.tz-r:last-child{border-bottom:none;}.tz-n{font-size:58px;font-weight:900;color:var(--accent);line-height:1;}.tz-t{font-size:27px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body10 = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css10 = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body10, footer_text=m["closing_footer_text"], extra_css=css10))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="One Number Decoded",
        default_pptx_name="15_One_Number_Decoded_Template.pptx",
        preview_slug="15_one_number_decoded",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
