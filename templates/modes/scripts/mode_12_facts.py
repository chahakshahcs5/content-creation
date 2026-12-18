"""Facts Mode Carousel Builder (10-Slide Numbered Poster Plaque Deck).

Visual Signature: Monumental numeral stamps ('01'..'08'), crisp zero-opinion verified claims,
and high-impact single-fact poster compositions.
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
        "mode_label": "FACTS",
        "issue_code": "FACT SHEET 12",
        "footer_text": "VERIFIED CLAIMS ONLY  ·  FACTS",
        "closing_footer_text": "SAVE  ·  SHARE  ·  CITE FACTS",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "ISRO · IN-SPACe · SPACE POLICY",
        "title": "8 Verified Facts About India’s Space Ecosystem",
        "subtitle": "From orbital docking to hundreds of private startups — discrete, source-backed milestones without hype.",
        "hero_badge": "4TH NATION IN ORBITAL DOCKING",
    },
    "facts": [
        {"num": "01", "headline": "India Became the 4th Nation to Master Space Docking", "stat": "4TH GLOBALLY", "body": "ISRO’s SpaDeX mission (PSLV-C60) docked two 220-kg satellites—Chaser SDX01 and Target SDX02—and tested in-space power transfer.", "source": "ISRO / PIB Official Releases"},
        {"num": "02", "headline": "Twin Satellites Weigh 220 Kilograms Each", "stat": "220 KG × 2", "body": "Instead of building expensive multi-ton demonstrators, ISRO tested autonomous rendezvous at compact low-cost mass.", "source": "ISRO SpaDeX Mission Specs"},
        {"num": "03", "headline": "Docking Unlocks India’s Future Space Station", "stat": "BAS 2035", "body": "Multi-module assembly for the Bharatiya Antariksh Station and lunar sample-return missions both depend on docking.", "source": "ISRO / PIB"},
        {"num": "04", "headline": "Private Space Startups Surged Past Hundreds of Ventures", "stat": "100s ACTIVE", "body": "Following the 2023 Indian Space Policy and IN-SPACe opening, startups now build private rockets, engines & payloads.", "source": "IN-SPACe / DD News"},
        {"num": "05", "headline": "Private Rockets Have Reached Suborbital Launch Pads", "stat": "SKYROOT & AGNIKUL", "body": "Homegrown firms like Skyroot Aerospace and Agnikul Cosmos have proven indigenous private propulsion milestones.", "source": "IN-SPACe / PIB"},
        {"num": "06", "headline": "IN-SPACe Acts as Single-Window Regulator & Enabler", "stat": "OPEN ACCESS", "body": "Private companies can now lease ISRO launch pads, tracking networks & test rigs rather than building from scratch.", "source": "Indian Space Policy 2023"},
        {"num": "07", "headline": "Space Data Now Powers Agriculture, Tolling & Disasters", "stat": "CIVIL DPI", "body": "NavIC & Earth-observation satellites monitor crop stress, cyclone tracks, urban sprawl & highway corridors.", "source": "ISRO / MoES / MoRTH"},
        {"num": "08", "headline": "Cost-Efficiency Remains ISRO’s Defining Advantage", "stat": "FRUGAL TECH", "body": "Modular launches and high reuse of proven PSLV/LVM3 architectures keep mission budgets globally competitive.", "source": "ISRO Annual Reports"},
    ],
    "closing": {
        "eyebrow": "VERIFIED SOURCES & RECAP",
        "title": "Public Milestones, Zero Speculation",
        "takeaway": "India’s space leap blends state orbital milestones like SpaDeX with an expanding private startup ecosystem enabled by IN-SPACe.",
        "sources": [
            "ISRO Official Mission Pages — SpaDeX (SDX01/SDX02) & Bharatiya Antariksh Station",
            "Press Information Bureau (PIB) & DD News — IN-SPACe Ecosystem Briefings",
        ],
        "cta": "Save this fact sheet · Share with science & tech lovers",
    },
    "extra_slides": [],
}


def build_slides(data: Dict[str, Any], *, cover_bg_uri: str | None, slide_bg_uri: str | None, cover_tokens: Dict[str, Any], slide_tokens: Dict[str, Any], handle: str) -> List[str]:
    m = data["meta"]
    facts = list(data["facts"])
    extra = list(data.get("extra_slides") or [])
    total = 2 + len(facts) + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []
    c = data["cover"]
    orbit_svg = """
    <svg viewBox="0 0 968 330" width="968" height="330" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <ellipse cx="484" cy="175" rx="410" ry="125" fill="none" stroke="var(--hairline-strong)" stroke-width="2.5" stroke-dasharray="9 7"/>
      <circle cx="484" cy="175" r="72" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="4"/>
      <text x="484" y="185" font-size="28" font-weight="900" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">ISRO</text>
      <circle cx="144" cy="108" r="24" fill="var(--accent)"/>
      <circle cx="820" cy="246" r="24" fill="var(--green)"/>
    </svg>
    """
    body1 = f"""
    <div class="fc-top"><span>{esc(handle)}</span><span class="fc-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num fc-h1">{esc(c['title'])}</h1>
    <p class="fc-sub">{esc(c['subtitle'])}</p>
    <div class="fc-svg">{orbit_svg}</div>
    <div class="fc-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .fc-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:26px;font-size:21px;font-weight:900;color:var(--ink);}
    .fc-tg{color:var(--accent);letter-spacing:1.4px;}
    .fc-h1{font-size:72px;font-weight:900;line-height:1.0;color:var(--ink-strong);margin-bottom:18px;}
    .fc-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:16px;}
    .fc-svg{flex:1;display:flex;align-items:center;}
    .fc-bdg{align-self:flex-start;background:var(--accent);color:#FFFFFF;font-size:22px;font-weight:900;letter-spacing:1.4px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    for i, fc in enumerate(facts, start=2):
        fbody = f"""
        <div class="f-stamp-row">
          <div class="display-num f-num">{esc(fc['num'])}</div>
          <div class="f-stat">{esc(fc['stat'])}</div>
        </div>
        <div class="f-core">
          <h2 class="display-num f-head">{esc(fc['headline'])}</h2>
          <p class="f-body">{esc(fc['body'])}</p>
        </div>
        <div class="f-src">SOURCE: {esc(fc['source'])}</div>
        """
        fcss = """
        .f-stamp-row{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:16px;margin-bottom:20px;}
        .f-num{font-size:120px;font-weight:900;color:var(--accent);line-height:0.86;}
        .f-stat{background:var(--panel-dark);color:var(--panel-dark-gold);font-size:24px;font-weight:900;letter-spacing:1.4px;padding:12px 22px;border-radius:10px;}
        .f-core{flex:1;display:flex;flex-direction:column;justify-content:center;border-left:6px solid var(--accent);padding-left:26px;margin:14px 0 24px;}
        .f-head{font-size:54px;font-weight:900;line-height:1.08;color:var(--ink-strong);margin-bottom:24px;}
        .f-body{font-size:32px;font-weight:500;line-height:1.44;color:var(--body);}
        .f-src{border-top:2px solid var(--hairline-strong);padding-top:18px;font-size:20px;font-weight:800;color:var(--green);letter-spacing:0.6px;}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=i, total_slides=total, body_html=fbody, footer_text=m["footer_text"], extra_css=fcss))

    for idx, spec in enumerate(extra, start=2 + len(facts)):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Facts",
        default_pptx_name="12_Facts_Template.pptx",
        preview_slug="12_facts",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
