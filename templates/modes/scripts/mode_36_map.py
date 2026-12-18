"""
Mode 36 — MAP (Mapping India's Freight & Industrial Corridor Spine: EDFC, WDFC & NICDP)
Visually unique layout: Stylized India corridor network SVG on cover & Slide 2 showing Ludhiana-Dadri-JNPT-Sonnagar
spines + 10-state NICDP smart industrial nodes, 96%+ completion bar, Centre-State SPV model, and cluster geography.
"""

from __future__ import annotations

from pathlib import Path
import sys
from typing import Any, Dict, List

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _brand_engine import (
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
        "mode_label": "MAP",
        "footer_text": "GEOGRAPHY & CORRIDORS • MAP",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "INDUSTRIAL GEOGRAPHY • DFCCIL / NICDP",
        "title": "Mapping India’s 2,843 km Freight Spine & 12 New Industrial Cities",
        "subtitle": "Over 96% of Dedicated Freight Corridors are now open—and ₹28,602 crore in greenfield smart cities across 10 states plugs right onto those tracks.",
        "hero_badge": "EDFC + WDFC + NICDP SMART NODES",
    },
    "network_map": {
        "eyebrow": "THE PHYSICAL SPINE",
        "title": "Two High-Speed Freight Arteries Linking Inland Factories to Ports",
        "note": "WDFC connects Dadri (NCR) down through Rajasthan & Gujarat directly to JNPT Mumbai; EDFC stretches from Ludhiana (Punjab) across UP & Bihar to Sonnagar.",
    },
    "completion": {
        "eyebrow": "COMMISSIONING PROGRESS",
        "title": "Over 96% of the 2,843 km DFC Network Is Operational",
        "stat": "96%+",
        "body": "Separating heavy freight trains onto dedicated tracks cuts passenger-track congestion while letting double-stack container trains haul goods at far higher average speeds.",
    },
    "regions": [
        {
            "region": "WESTERN CORRIDOR • WDFC SPINE",
            "title": "NCR → Rajasthan → Gujarat → Maharashtra Ports",
            "stat": "DOUBLE-STACK ELECTRIC",
            "body": "Designed with extra overhead clearance for double-stacked containers between Dadri, Rewari, Palanpur, Vadodara & JNPT (and linking into Vadhavan).",
        },
        {
            "region": "EASTERN CORRIDOR • EDFC SPINE",
            "title": "Punjab → Haryana → UP → Bihar Coalfields & Grain Belts",
            "stat": "LUDHIANA – SONNAGAR",
            "body": "Moves thermal coal, foodgrains, cement & steel rapidly—easing passenger delays across India’s busiest Delhi–Howrah trunk route.",
        },
    ],
    "nicdp_smart": {
        "eyebrow": "NICDP INDUSTRIAL NODES (₹28,602 CRORE)",
        "title": "12 Plug-and-Play Smart Cities Approved Across 10 States",
        "points": [
            {"num": "10", "t": "States Linked Along 6 Corridors", "b": "Includes industrial clusters in North, West, Central & South zones built on walk-to-work greenfield layouts."},
            {"num": "₹28,602 Cr", "t": "Cabinet Infrastructure Outlay", "b": "Developed via Centre–State SPVs where states contribute land equity & NICDIT builds ready utility trunk packages."},
        ],
    },
    "why_geography": {
        "eyebrow": "GEOGRAPHY LESSON",
        "title": "Why Inland States Used to Lose Manufacturing Export Orders",
        "body": "Factories in UP, Haryana, or Punjab lost days & money trucking containers 1,200+ km to coastal ports—letting coastal competitors in Vietnam or Gujarat win every low-margin export bid.",
    },
    "east_coast": {
        "eyebrow": "NEXT MAP EXPANSION",
        "title": "Pulling Central & Eastern Logistics Into the Export Loop",
        "points": [
            {"t": "Port–Rail Synchronization", "b": "Linking inland industrial parks directly with Mundra, Pipavav, JNPT, Vadhavan, Vizag & Paradip."},
            {"t": "Lower Logistics Cost vs. GDP", "b": "Shifting bulk freight from diesel highway trucks to electrified rail trims fuel imports and emissions together."},
        ],
    },
    "missing_links": {
        "eyebrow": "WHAT THE MAP STILL NEEDS",
        "title": "Two Last-Mile Links Before Logistics Feels Frictionless",
        "items": [
            {"num": "01", "t": "Feeder Sidings Straight Into Factory Estates", "b": "If cargo still transfers by truck to a distant terminal, double handling eats up time savings."},
            {"num": "02", "t": "State Single-Window Land & Utility Delivery", "b": "Ready water, substation & effluent lines turn cleared plots into live factories twice as fast."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "MAP WRAP-UP",
        "title": "Geography Stops Being Destiny When Tracks Move Faster",
        "takeaway": "Paired together, 96%+ operational Dedicated Freight Corridors and ₹28,602 Cr in 12 smart industrial nodes plug India’s vast inland workforce directly onto global shipping lanes.",
        "sources": [
            "PIB / Ministry of Railways: Dedicated Freight Corridor (DFC 2,843 km / 96%+ Operational)",
            "PIB CCEA Approval: 12 Industrial Smart Cities under NICDP (₹28,602 Cr / 10 States)",
        ],
        "cta": "Save this industrial geography map of India’s emerging manufacturing belt.",
    },
}


def _india_corridor_svg() -> str:
    # Stylized geometric schematic of India with EDFC & WDFC tracks and coastal nodes
    return """
    <svg viewBox="0 0 968 350" width="968" height="350" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Stylized Geometric India Boundary Polygon -->
      <polygon points="445,24 510,58 555,108 660,126 730,104 745,152 685,176 645,166 595,215 510,275 456,330 412,268 355,215 318,178 360,145 340,115 395,72"
               fill="var(--surface-tint)" stroke="var(--hairline-strong)" stroke-width="3"/>
      <!-- WDFC: Dadri -> Gujarat -> JNPT -->
      <path d="M 455 104 L 402 142 L 368 176 L 392 212" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
      <!-- EDFC: Ludhiana -> Dadri -> Sonnagar -->
      <path d="M 426 74 L 455 104 L 548 134 L 615 152" fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round"/>
      <!-- Hubs -->
      <circle cx="426" cy="74" r="9" fill="var(--green)"/>
      <circle cx="455" cy="104" r="11" fill="var(--ink)"/>
      <circle cx="392" cy="212" r="11" fill="var(--accent)"/>
      <circle cx="615" cy="152" r="9" fill="var(--green)"/>
      <circle cx="520" cy="222" r="8" fill="var(--ink)"/>
      <circle cx="468" cy="276" r="8" fill="var(--ink)"/>
      <!-- Labels clear of outline -->
      <text x="275" y="76" font-size="18" font-weight="900" fill="var(--green)" text-anchor="end" font-family="Segoe UI, sans-serif">LUDHIANA (EDFC START)</text>
      <text x="640" y="92" font-size="18" font-weight="900" fill="var(--ink)" font-family="Segoe UI, sans-serif">DADRI JUNCTION (NCR)</text>
      <line x1="466" y1="100" x2="632" y2="88" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="748" y="192" font-size="18" font-weight="900" fill="var(--green)" font-family="Segoe UI, sans-serif">SONNAGAR (EDFC)</text>
      <line x1="624" y1="156" x2="740" y2="186" stroke="var(--green)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="290" y="218" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="end" font-family="Segoe UI, sans-serif">JNPT &amp; VADHAVAN (WEST)</text>
      <text x="625" y="265" font-size="18" font-weight="800" fill="var(--muted)" font-family="Segoe UI, sans-serif">12 NICDP NODES • 10 STATES</text>
    </svg>
    """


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
    c = data["cover"]
    nm = data["network_map"]
    cp = data["completion"]
    regs = data["regions"]
    ns = data["nicdp_smart"]
    wg = data["why_geography"]
    ec = data["east_coast"]
    ml = data["missing_links"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    map_svg = _india_corridor_svg()
    body1 = f"""
    <div class="mp-top"><span>{esc(handle)}</span><span class="mp-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num mp-h1">{esc(c['title'])}</h1>
    <p class="mp-sub">{esc(c['subtitle'])}</p>
    <div class="mp-svg">{map_svg}</div>
    <div class="mp-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .mp-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:22px;font-size:21px;font-weight:900;color:var(--ink);}
    .mp-tg{color:var(--accent);letter-spacing:1.3px;}
    .mp-h1{font-size:58px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:14px;}
    .mp-sub{font-size:23px;line-height:1.36;color:var(--body);margin-bottom:6px;}
    .mp-svg{flex:1;display:flex;align-items:center;}
    .mp-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Enlarged Map Breakdown
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(nm['eyebrow'], nm['title'])}<div class='nm-s'>{map_svg}</div><p class='nm-n'>{esc(nm['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".nm-s{flex:1;display:flex;align-items:center;}.nm-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3. 96%+ Completion Hero & 7. Geography Why
    for snum, obj, col, st_t in [(3, cp, "var(--green)", cp["stat"]), (7, wg, "var(--accent)", "1,200+ km")]:
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='hb-m'><div class='display-num hb-ms' style='color:{col};'>{esc(st_t)}</div><p class='hb-mp'>{esc(obj['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".hb-m{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.hb-ms{font-size:118px;font-weight:900;line-height:0.92;margin-bottom:24px;}.hb-mp{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 4-5. WDFC & EDFC Regions
    for idx, r in enumerate(regs, start=4):
        col = "var(--accent)" if idx == 4 else "var(--green)"
        rbody = f"""{header_block(r['region'], r['title'])}<div class="rg-b"><div class="rg-s" style="color:{col};">{esc(r['stat'])}</div><p class="rg-p">{esc(r['body'])}</p></div>"""
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=rbody, footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".rg-b{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.rg-s{font-size:38px;font-weight:900;letter-spacing:1.2px;margin-bottom:20px;}.rg-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 6. NICDP 12 Smart Industrial Cities
    ns_r = "".join(f'<div class="ns-r"><div class="display-num ns-n">{esc(p["num"])}</div><div><div class="ns-t">{esc(p["t"])}</div><div class="ns-b">{esc(p["b"])}</div></div></div>' for p in ns["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(ns['eyebrow'], ns['title'])}<div class='ns-l'>{ns_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ns-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.ns-r{display:grid;grid-template-columns:250px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.ns-r:last-child{border-bottom:none;}.ns-n{font-size:56px;font-weight:900;color:var(--green);line-height:0.95;}.ns-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ns-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. East Coast / Central Pull
    ec_r = "".join(f'<div class="ec8-r"><div class="ec8-t">{esc(p["t"])}</div><div class="ec8-b">{esc(p["b"])}</div></div>' for p in ec["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(ec['eyebrow'], ec['title'])}<div class='ec8-l'>{ec_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ec8-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ec8-r{border-left:6px solid var(--green);padding-left:24px;}.ec8-t{font-size:32px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.ec8-b{font-size:26px;line-height:1.44;color:var(--body);}"))

    # 9. Missing Links
    ml_r = "".join(f'<div class="ml9-r"><div class="display-num ml9-n">{esc(i["num"])}</div><div><div class="ml9-t">{esc(i["t"])}</div><div class="ml9-b">{esc(i["b"])}</div></div></div>' for i in ml["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(ml['eyebrow'], ml['title'])}<div class='ml9-l'>{ml_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".ml9-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ml9-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ml9-r:last-child{border-bottom:none;}.ml9-n{font-size:60px;font-weight:900;color:var(--accent);line-height:0.95;}.ml9-t{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ml9-b{font-size:24px;line-height:1.42;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:32px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Map",
        default_pptx_name="36_Map_Template.pptx",
        preview_slug="36_map",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
