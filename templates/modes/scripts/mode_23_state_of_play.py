"""
Mode 23 — STATE OF PLAY (India's EV Ecosystem: State of Play 2026)
Visually unique layout: Dial/thermometer readiness matrix (SCALING / MIXED / BOTTLENECK),
policy budget allocation breakdown (₹11,900 Cr PM E-DRIVE), segment split, and grid friction signals.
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
        "mode_label": "STATE OF PLAY",
        "footer_text": "WHERE IT STANDS TODAY • STATE OF PLAY",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SYSTEM STATUS • INDIA EV ECOSYSTEM",
        "title": "India’s EV Transition: Honest State of Play",
        "subtitle": "Where 2-wheelers, e-buses, public chargers, and domestic battery cell fabs actually stand after the ₹11,900 Cr PM E-DRIVE extension.",
        "hero_badge": "WORKING • MIXED • STALLED",
    },
    "status_board": {
        "eyebrow": "DASHBOARD CHECKLIST",
        "title": "Five Pillars Rated by On-Ground Maturity",
        "pillars": [
            {"name": "Commercial 3W & Urban 2W", "status": "WORKING", "note": "Lowest running cost/km drives unsubsidized unit adoption.", "col": "var(--green)"},
            {"name": "Public E-Bus Fleets", "status": "SCALING", "note": "₹4,391 Cr backs 14,028 e-buses in 4M+ metro cities.", "col": "var(--green)"},
            {"name": "Public Fast Chargers (EVPCS)", "status": "MIXED", "note": "₹2,000 Cr earmarked + unlicensed setup, yet uptime varies.", "col": "var(--gold)"},
            {"name": "Mass 4-Wheeler Cars", "status": "EARLY", "note": "Upfront price gap vs petrol keeps personal 4W share low.", "col": "var(--accent)"},
            {"name": "Domestic Li-Ion Cells", "status": "LAG", "note": "Pack assembly local; upstream cells & cathode mostly imported.", "col": "var(--accent)"},
        ],
    },
    "what_works": {
        "eyebrow": "WHERE INDIA ALREADY WINS",
        "title": "Two- & Three-Wheelers Do the Heavy Lifting",
        "points": [
            {"t": "Math Beats Subsidies on Commercial 3Ws", "b": "Last-mile delivery e-rickshaws & L5 cargo trikes pay back faster than CNG/diesel rivals even with lower incentives."},
            {"t": "Urban E-Scooter Habit Formed", "b": "Home-socket charging solves range anxiety for 25–40 km daily metro commutes without waiting on highway stations."},
        ],
    },
    "bus_push": {
        "eyebrow": "TRANSIT ELECTRIFICATION",
        "title": "₹4,391 Crore Targeted at 14,028 City E-Buses",
        "stat": "14,028",
        "body": "Under PM E-DRIVE, Convergence Energy Services Ltd (CESL) aggregates tender demand across Delhi, Bengaluru, Mumbai, Hyderabad, Ahmedabad, Pune & Surat—buying diesel-replacing transit at scale.",
    },
    "charger_status": {
        "eyebrow": "CHARGING INFRASTRUCTURE",
        "title": "Unlicensed Policy + ₹2,000 Cr Public Charger Fund",
        "bars": [
            {"label": "PM E-DRIVE Charger Outlay", "val": "₹2,000 Cr", "pct": 62, "col": "var(--green)"},
            {"label": "Total PM E-DRIVE Extended Budget", "val": "₹11,900 Cr", "pct": 100, "col": "var(--ink)"},
        ],
        "note": "Ministry of Power declared EV charging stations an unlicensed activity, letting private operators install sites without separate licenses—shifting focus to charger uptime & discom load readiness.",
    },
    "policy_runway": {
        "eyebrow": "POLICY HORIZON UPDATE",
        "title": "PM E-DRIVE Extended Through March 31, 2028",
        "stat": "₹11,900 Cr",
        "body": "Originally notified at ₹10,900 crore from Oct 1, 2024 through March 2026, the scheme expanded to ₹11,900 crore and extended through March 2028—covering e-ambulances, e-trucks & targeted ~28.3L EVs.",
    },
    "bottleneck_cells": {
        "eyebrow": "THE BIGGEST IMPORT DEPENDENCE",
        "title": "Pack Assembly Is Local, Battery Cells Still Come From Abroad",
        "items": [
            {"num": "01", "t": "80%+ Value Sits Inside Cells", "b": "Domestic EV OEMs assemble battery packs locally while importing lithium-ion cells, separators & electrolytes."},
            {"num": "02", "t": "PLI-ACC Factories Commissioning", "b": "Gigawatt-scale domestic cell manufacturing under PLI is the true test of strategic independence through 2028."},
        ],
    },
    "bottleneck_grid": {
        "eyebrow": "HIDDEN INFRASTRUCTURE TEST",
        "title": "Highway Uptime Matters More Than Raw Pin Count",
        "points": [
            {"t": "Dead / Offline Chargers Erode Driver Trust", "b": "A broken DC fast charger 180 km into a highway trip hurts adoption far more than another urban slow plug."},
            {"t": "Heavy E-Trucks Need High-Capacity Depots", "b": "Electrifying freight requires megawatt-scale transformer upgrades along golden-quadrilateral corridors."},
        ],
    },
    "watch_next": {
        "eyebrow": "3 SIGNALS TO TRACK NEXT",
        "title": "What Proves Phase 2 Actually Took Off",
        "signals": [
            {"num": "01", "t": "Commercial GWh Cell Output", "b": "First domestic LFP/NMC cell lines reaching steady automotive yield."},
            {"num": "02", "t": "E-Truck Adoption on Fixed Port Routes", "b": "Short-haul steel, cement & port corridors testing heavy electric freight."},
            {"num": "03", "t": "Enforced >95% Public Charger Uptime", "b": "Standardized UPI payment + live fault telemetry across public EVPCS sites."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "STATE OF PLAY WRAP-UP",
        "title": "Fast on Two Wheels, Still Building the Battery Core",
        "takeaway": "India doesn’t have one EV story: 2-wheelers, 3-wheelers & city e-buses are scaling rapidly, while affordable 4-wheelers & domestic battery cells still determine the ceiling.",
        "sources": [
            "Ministry of Heavy Industries & PIB: PM E-DRIVE Notification (₹10,900 Cr → ₹11,900 Cr through Mar 2028)",
            "Ministry of Power EV Public Charging Infrastructure Guidelines",
        ],
        "cta": "Save this balanced status scorecard on India’s EV transition.",
    },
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
    c = data["cover"]
    sb = data["status_board"]
    ww = data["what_works"]
    bp = data["bus_push"]
    cs = data["charger_status"]
    pr = data["policy_runway"]
    bc = data["bottleneck_cells"]
    bg = data["bottleneck_grid"]
    wn = data["watch_next"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with 3-Dial SVG Status Dashboard
    dials_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Dial 1 Green -->
      <path d="M 80 175 A 85 85 0 0 1 250 175" fill="none" stroke="var(--surface-tint)" stroke-width="24"/>
      <path d="M 80 175 A 85 85 0 0 1 240 135" fill="none" stroke="var(--green)" stroke-width="24" stroke-linecap="round"/>
      <text x="165" y="166" font-size="22" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">SCALING</text>
      <text x="165" y="220" font-size="20" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">2W / 3W / BUSES</text>
      <!-- Dial 2 Gold -->
      <path d="M 399 175 A 85 85 0 0 1 569 175" fill="none" stroke="var(--surface-tint)" stroke-width="24"/>
      <path d="M 399 175 A 85 85 0 0 1 495 92" fill="none" stroke="var(--gold)" stroke-width="24" stroke-linecap="round"/>
      <text x="484" y="166" font-size="22" font-weight="900" fill="var(--gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">MIXED</text>
      <text x="484" y="220" font-size="20" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">PUBLIC CHARGING</text>
      <!-- Dial 3 Accent -->
      <path d="M 718 175 A 85 85 0 0 1 888 175" fill="none" stroke="var(--surface-tint)" stroke-width="24"/>
      <path d="M 718 175 A 85 85 0 0 1 756 108" fill="none" stroke="var(--accent)" stroke-width="24" stroke-linecap="round"/>
      <text x="803" y="166" font-size="22" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">GAP</text>
      <text x="803" y="220" font-size="20" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">LOCAL BATTERY CELLS</text>
    </svg>
    """
    body1 = f"""
    <div class="sp-top"><span>{esc(handle)}</span><span class="sp-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num sp-h1">{esc(c['title'])}</h1>
    <p class="sp-sub">{esc(c['subtitle'])}</p>
    <div class="sp-svg">{dials_svg}</div>
    <div class="sp-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .sp-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .sp-tg{color:var(--accent);letter-spacing:1.3px;}
    .sp-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .sp-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .sp-svg{flex:1;display:flex;align-items:center;}
    .sp-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. 5-Pillar Status Table
    sb_rows = "".join(
        f'<div class="sb-r"><div class="sb-n">{esc(p["name"])}</div><div class="sb-s" style="color:{p["col"]};border-color:{p["col"]};">{esc(p["status"])}</div><div class="sb-d">{esc(p["note"])}</div></div>'
        for p in sb["pillars"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(sb['eyebrow'], sb['title'])}<div class='sb-l'>{sb_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.sb-r{display:grid;grid-template-columns:250px 135px 1fr;gap:14px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:16px 0;}.sb-r:last-child{border-bottom:none;}.sb-n{font-size:23px;font-weight:900;color:var(--ink-strong);}.sb-s{font-size:18px;font-weight:900;letter-spacing:1.1px;text-align:center;border:2px solid;border-radius:8px;padding:6px 8px;}.sb-d{font-size:21px;line-height:1.36;color:var(--body);}"))

    # 3 & 8. Two-Point Narrative Slides (What Works, Bottleneck Grid)
    for snum, obj, col in [(3, ww, "var(--green)"), (8, bg, "var(--accent)")]:
        pts = "".join(f'<div class="tw-r" style="border-left-color:{col};"><div class="tw-t">{esc(p["t"])}</div><div class="tw-b">{esc(p["b"])}</div></div>' for p in obj["points"])
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='tw-l'>{pts}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".tw-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.tw-r{border-left:6px solid;padding-left:24px;}.tw-t{font-size:32px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.tw-b{font-size:26px;line-height:1.44;color:var(--body);}"))

    # 4 & 6. Big Hero Policy Slides
    for snum, obj, col in [(4, bp, "var(--green)"), (6, pr, "var(--ink)")]:
        hbody = f"""{header_block(obj['eyebrow'], obj['title'])}<div class="hp-b"><div class="display-num hp-s" style="color:{col};">{esc(obj['stat'])}</div><p class="hp-p">{esc(obj['body'])}</p></div>"""
        hcss = editorial_head_css(47) + ".hp-b{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.hp-s{font-size:112px;font-weight:900;line-height:0.95;margin-bottom:24px;}.hp-p{font-size:28px;line-height:1.44;color:var(--ink-strong);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=hbody, footer_text=m["footer_text"], extra_css=hcss))

    # 5. Charging Bar Comparison
    cb_r = "".join(f'<div class="cs5-r"><div class="cs5-t"><span>{esc(b["label"])}</span><span class="display-num" style="color:{b["col"]};">{esc(b["val"])}</span></div><div class="cs5-tk"><div class="cs5-fl" style="width:{b["pct"]}%;background:{b["col"]};"></div></div></div>' for b in cs["bars"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(cs['eyebrow'], cs['title'])}<div class='cs5-l'>{cb_r}</div><p class='cs5-n'>{esc(cs['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".cs5-l{flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px;border-top:2px solid var(--ink);margin-top:14px;}.cs5-t{display:flex;justify-content:space-between;align-items:baseline;font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:12px;}.cs5-tk{height:24px;background:var(--surface-tint);border-radius:12px;overflow:hidden;}.cs5-fl{height:100%;border-radius:12px;}.cs5-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 7. Cells Bottleneck
    bc_r = "".join(f'<div class="bc7-r"><div class="display-num bc7-n">{esc(it["num"])}</div><div><div class="bc7-t">{esc(it["t"])}</div><div class="bc7-b">{esc(it["b"])}</div></div></div>' for it in bc["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(bc['eyebrow'], bc['title'])}<div class='bc7-l'>{bc_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".bc7-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.bc7-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.bc7-r:last-child{border-bottom:none;}.bc7-n{font-size:60px;font-weight:900;color:var(--accent);line-height:0.95;}.bc7-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.bc7-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 9. Watch Next Signals
    wn_r = "".join(f'<div class="wn-r"><div class="display-num wn-n">{esc(s["num"])}</div><div><div class="wn-t">{esc(s["t"])}</div><div class="wn-b">{esc(s["b"])}</div></div></div>' for s in wn["signals"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(wn['eyebrow'], wn['title'])}<div class='wn-l'>{wn_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".wn-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.wn-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.wn-r:last-child{border-bottom:none;}.wn-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.wn-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.wn-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="State of Play",
        default_pptx_name="23_State_Of_Play_Template.pptx",
        preview_slug="23_state_of_play",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
