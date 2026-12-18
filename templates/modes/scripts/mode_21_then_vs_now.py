"""
Mode 21 — THEN VS NOW (India's Clean Power Grid: 2014 vs. 2026)
Visually unique layout: SVG slopegraph comparing decade endpoints (2014 muted vs 2026 green),
53x solar multiplier visual scale, domestic manufacturing turn, and decade scorecard table.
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
        "mode_label": "THEN VS NOW",
        "footer_text": "DECADE BENCHMARK • THEN VS NOW",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "2014 VS. 2026 • MNRE / CEA DATA",
        "title": "India’s Clean Power Shift: Then vs. Now",
        "subtitle": "In twelve years, non-fossil capacity climbed from ~76 GW past 300+ GW—passing 50% of grid capacity five years before its 2030 Paris pledge.",
        "hero_badge": "~76 GW (2014) → 300+ GW (2026)",
    },
    "slope_slide": {
        "eyebrow": "THE DECADE SLOPEGRAPH",
        "title": "Three Power Metrics: 2014 Baseline vs. 2026",
        "lines": [
            {"label": "Non-Fossil Grid Share", "then": "~76 GW", "now": "300.5 GW (Jul ’26)", "y1": 230, "y2": 58, "col": "var(--green)"},
            {"label": "Solar Power Capacity", "then": "2.82 GW", "now": "150.26+ GW", "y1": 310, "y2": 135, "col": "var(--accent)"},
            {"label": "Wind Capacity", "then": "21.04 GW", "now": "56.09+ GW", "y1": 280, "y2": 225, "col": "var(--ink)"},
        ],
        "note": "By Sep 2026 total non-fossil capacity reached 308+ GW—almost 4x the entire 2014 renewable + nuclear footprint.",
    },
    "solar_jump": {
        "eyebrow": "SOLAR CAPACITY EXPLOSION",
        "title": "From Under 3 GW to Over 150 GW Installed",
        "then_val": "2.82 GW",
        "now_val": "150.26+ GW",
        "mult": "53x+",
        "note": "Surpassing 164 GW by mid-2026, solar became the fastest-growing source in India’s electricity grid—led by Rajasthan, Gujarat, Tamil Nadu & Maharashtra parks.",
    },
    "mfg_turn": {
        "eyebrow": "FACTORY FLOOR SHIFT",
        "title": "Solar Module Manufacturing Turned Domestic",
        "then": {"yr": "2014", "val": "2.3 GW", "note": "India relied heavily on imported Chinese panels even for small rooftops."},
        "now": {"yr": "2026", "val": "172+ GW", "note": "ALMM policies & PLI expanded module capacity past 172–225 GW (cell/wafer upstream scaling next)."},
    },
    "ndc_early": {
        "eyebrow": "CLIMATE PLEDGE MILESTONE",
        "title": "50% Non-Fossil Capacity Crossed 5 Years Early",
        "stat": "2025",
        "body": "Under its Paris NDC, India pledged 50% cumulative electric power capacity from non-fossil sources by 2030. It crossed that threshold in mid-2025—reaching ~54–55% by mid-2026.",
    },
    "record_add": {
        "eyebrow": "ANNUAL SPEED THEN VS. NOW",
        "title": "55.29 GW Added in a Single Year (FY 2025–26)",
        "stat": "55.29 GW",
        "body": "One fiscal year’s clean energy additions in FY26 equaled more than 70% of India’s entire cumulative non-fossil fleet from 2014.",
    },
    "global_climb": {
        "eyebrow": "WORLD RANKING SHIFT",
        "title": "Now Ranked #3 Globally in Renewable Capacity",
        "rows": [
            {"t": "Overtook Brazil to Hold Global #3 Spot", "b": "India stands behind only China & the US in total renewable energy installed capacity."},
            {"t": "Hydro & Nuclear Anchor Base Load", "b": "Large/small hydro (~51–57 GW) & nuclear (~8.78 GW) provide essential clean inertia alongside intermittent wind & solar."},
        ],
    },
    "scorecard": {
        "eyebrow": "QUICK DECADE SCORECARD",
        "title": "2014 vs. 2026 Side-by-Side",
        "items": [
            {"k": "Non-Fossil Fleet", "v1": "~76 GW", "v2": "300.5–308 GW"},
            {"k": "Solar Power", "v1": "2.82 GW", "v2": "150–164+ GW"},
            {"k": "Wind Power", "v1": "21.04 GW", "v2": "56–58+ GW"},
            {"k": "Solar Module Mfg", "v1": "2.3 GW", "v2": "172–225 GW"},
        ],
    },
    "next_test": {
        "eyebrow": "WHAT 2026–2030 MUST SOLVE",
        "title": "Generation Grew Faster Than Grid Storage & Polysilicon",
        "points": [
            {"num": "01", "t": "Battery Storage (BESS) & Pumped Hydro", "b": "Moving surplus noon solar power to meet 7 PM sunset cooling demand."},
            {"num": "02", "t": "Upstream Wafers & Ingots", "b": "Module assembly scaled past 170+ GW; upstream solar cell & wafer integration is still catching up."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "THEN VS. NOW WRAP-UP",
        "title": "From Marginal Clean Share to Grid Majority",
        "takeaway": "India scaled clean generation 4x and solar capacity over 50x in twelve years—making storage & grid transmission the defining battle of the next decade.",
        "sources": [
            "Ministry of New and Renewable Energy (MNRE) Physical Progress Releases (2026)",
            "Central Electricity Authority (CEA) Installed Capacity Reports",
            "PIB NDC Achievement & Domestic Solar Module Updates",
        ],
        "cta": "Save this 2014 vs 2026 benchmark before the next power policy cycle.",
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
    sl = data["slope_slide"]
    sj = data["solar_jump"]
    mf = data["mfg_turn"]
    nd = data["ndc_early"]
    ra = data["record_add"]
    gc = data["global_climb"]
    sc = data["scorecard"]
    nt = data["next_test"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with clean Slope Arrow visual
    cover_svg = """
    <svg viewBox="0 0 968 270" width="968" height="270" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="150" y="42" font-size="22" font-weight="900" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">2014 BASELINE</text>
      <text x="818" y="42" font-size="22" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">2026 REALITY</text>
      <line x1="150" y1="60" x2="150" y2="245" stroke="var(--hairline-strong)" stroke-width="3"/>
      <line x1="818" y1="60" x2="818" y2="245" stroke="var(--green)" stroke-width="4"/>
      <line x1="150" y1="210" x2="818" y2="85" stroke="var(--green)" stroke-width="9" stroke-linecap="round"/>
      <circle cx="150" cy="210" r="18" fill="var(--muted)"/>
      <circle cx="818" cy="85" r="22" fill="var(--green)"/>
      <text x="150" y="255" font-size="28" font-weight="900" fill="var(--muted)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">~76 GW</text>
      <text x="818" y="255" font-size="28" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">300+ GW</text>
      <text x="484" y="130" font-size="38" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif" transform="rotate(-10 484 130)">~4X SCALE JUMP</text>
    </svg>
    """
    body1 = f"""
    <div class="tn-top"><span>{esc(handle)}</span><span class="tn-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num tn-h1">{esc(c['title'])}</h1>
    <p class="tn-sub">{esc(c['subtitle'])}</p>
    <div class="tn-svg">{cover_svg}</div>
    <div class="tn-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .tn-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .tn-tg{color:var(--accent);letter-spacing:1.3px;}
    .tn-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .tn-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:14px;}
    .tn-svg{flex:1;display:flex;align-items:center;}
    .tn-bdg{align-self:flex-start;background:var(--green);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Multi-line Slopegraph
    sl_lines = ""
    for ln in sl["lines"]:
        sl_lines += f"""
        <line x1="250" y1="{ln['y1']}" x2="718" y2="{ln['y2']}" stroke="{ln['col']}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="250" cy="{ln['y1']}" r="11" fill="{ln['col']}"/>
        <circle cx="718" cy="{ln['y2']}" r="13" fill="{ln['col']}"/>
        <text x="230" y="{ln['y1']+7}" font-size="22" font-weight="800" fill="var(--muted)" text-anchor="end" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(ln['then'])}</text>
        <text x="738" y="{ln['y2']+7}" font-size="22" font-weight="900" fill="{ln['col']}" text-anchor="start" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(ln['now'])}</text>
        """
    sl_svg = f"""
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="250" y="34" font-size="20" font-weight="900" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">2014</text>
      <text x="718" y="34" font-size="20" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">2026</text>
      <line x1="250" y1="48" x2="250" y2="345" stroke="var(--hairline-strong)" stroke-width="2"/>
      <line x1="718" y1="48" x2="718" y2="345" stroke="var(--hairline-strong)" stroke-width="2"/>
      {sl_lines}
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(sl['eyebrow'], sl['title'])}<div class='sl-s'>{sl_svg}</div><p class='sl-n'>{esc(sl['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sl-s{flex:1;display:flex;align-items:center;}.sl-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3. 53x Solar Jump Visual
    sj_body = f"""{header_block(sj['eyebrow'], sj['title'])}
    <div class="sj-g">
      <div class="sj-row"><span class="sj-yr">2014</span><div class="sj-b" style="width:24px;background:var(--muted);"></div><span class="display-num sj-v" style="color:var(--muted);">{esc(sj['then_val'])}</span></div>
      <div class="sj-row"><span class="sj-yr" style="color:var(--accent);">2026</span><div class="sj-b" style="width:520px;background:var(--accent);"></div><span class="display-num sj-v" style="color:var(--accent);">{esc(sj['now_val'])}</span></div>
      <div class="sj-mul"><span class="display-num">{esc(sj['mult'])}</span> SOLAR GROWTH SCALE</div>
    </div>
    <p class="sj-n">{esc(sj['note'])}</p>
    """
    sj_css = editorial_head_css(48) + ".sj-g{flex:1;display:flex;flex-direction:column;justify-content:center;gap:26px;border-top:2px solid var(--ink);margin-top:14px;}.sj-row{display:flex;align-items:center;gap:18px;}.sj-yr{font-size:26px;font-weight:900;width:72px;}.sj-b{height:48px;border-radius:8px;}.sj-v{font-size:44px;font-weight:900;}.sj-mul{font-size:28px;font-weight:900;color:var(--green);letter-spacing:1px;padding-top:10px;}.sj-mul span{font-size:66px;margin-right:10px;}.sj-n{border-top:2px solid var(--ink);padding-top:18px;font-size:25px;line-height:1.4;color:var(--body);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=sj_body, footer_text=m["footer_text"], extra_css=sj_css))

    # 4. Domestic Solar Mfg
    mf_body = f"""{header_block(mf['eyebrow'], mf['title'])}
    <div class="mf4">
      <div class="mf4-c">
        <div class="mf4-y">{esc(mf['then']['yr'])}</div>
        <div class="display-num mf4-v" style="color:var(--muted);">{esc(mf['then']['val'])}</div>
        <p class="mf4-p">{esc(mf['then']['note'])}</p>
      </div>
      <div class="mf4-d"></div>
      <div class="mf4-c">
        <div class="mf4-y" style="color:var(--green);">{esc(mf['now']['yr'])}</div>
        <div class="display-num mf4-v" style="color:var(--green);">{esc(mf['now']['val'])}</div>
        <p class="mf4-p">{esc(mf['now']['note'])}</p>
      </div>
    </div>
    """
    mf_css = editorial_head_css(47) + ".mf4{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:3px solid var(--ink);margin-top:18px;padding-top:42px;}.mf4-d{background:var(--hairline-strong);}.mf4-y{font-size:22px;font-weight:900;letter-spacing:1.4px;color:var(--muted);margin-bottom:14px;}.mf4-v{font-size:78px;font-weight:900;line-height:0.95;margin-bottom:20px;}.mf4-p{font-size:25px;line-height:1.42;color:var(--body);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=mf_body, footer_text=m["footer_text"], extra_css=mf_css))

    # 5 & 6. Single Hero Impact Slides (NDC 2025 + FY26 55.29 GW)
    for snum, obj, col in [(5, nd, "var(--green)"), (6, ra, "var(--accent)")]:
        hbody = f"""{header_block(obj['eyebrow'], obj['title'])}<div class="hn-b"><div class="display-num hn-s" style="color:{col};">{esc(obj['stat'])}</div><p class="hn-p">{esc(obj['body'])}</p></div>"""
        hcss = editorial_head_css(47) + ".hn-b{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.hn-s{font-size:122px;font-weight:900;line-height:0.92;margin-bottom:26px;}.hn-p{font-size:30px;line-height:1.44;color:var(--ink-strong);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=hbody, footer_text=m["footer_text"], extra_css=hcss))

    # 7. Global Standing #3
    gc_r = "".join(f'<div class="gc7-r"><div class="gc7-t">{esc(r["t"])}</div><div class="gc7-b">{esc(r["b"])}</div></div>' for r in gc["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(gc['eyebrow'], gc['title'])}<div class='gc7-l'>{gc_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".gc7-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.gc7-r{border-left:6px solid var(--green);padding-left:24px;}.gc7-t{font-size:32px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.gc7-b{font-size:26px;line-height:1.44;color:var(--body);}"))

    # 8. Decade Scorecard Table
    sc_r = "".join(f'<div class="sc8-r"><div class="sc8-k">{esc(i["k"])}</div><div class="sc8-1">{esc(i["v1"])}</div><div class="sc8-2 display-num">{esc(i["v2"])}</div></div>' for i in sc["items"])
    sc_body = f"""{header_block(sc['eyebrow'], sc['title'])}<div class="sc8-t"><div class="sc8-h"><div>METRIC</div><div>2014 THEN</div><div style="color:var(--green);">2026 NOW</div></div>{sc_r}</div>"""
    sc_css = editorial_head_css(48) + ".sc8-t{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:14px;}.sc8-h{display:grid;grid-template-columns:1.2fr 0.8fr 1fr;gap:14px;border-bottom:3px solid var(--ink);padding-bottom:12px;font-size:20px;font-weight:900;letter-spacing:1.2px;color:var(--ink);}.sc8-r{display:grid;grid-template-columns:1.2fr 0.8fr 1fr;gap:14px;align-items:baseline;border-bottom:1.5px solid var(--hairline);padding:18px 0;}.sc8-r:last-child{border-bottom:none;}.sc8-k{font-size:25px;font-weight:900;color:var(--ink-strong);}.sc8-1{font-size:26px;color:var(--muted);font-weight:700;}.sc8-2{font-size:34px;font-weight:900;color:var(--green);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=sc_body, footer_text=m["footer_text"], extra_css=sc_css))

    # 9. Next Hurdle (Storage + Wafers)
    nt_r = "".join(f'<div class="nt-r"><div class="display-num nt-n">{esc(p["num"])}</div><div><div class="nt-t">{esc(p["t"])}</div><div class="nt-b">{esc(p["b"])}</div></div></div>' for p in nt["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(nt['eyebrow'], nt['title'])}<div class='nt-l'>{nt_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".nt-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.nt-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.nt-r:last-child{border-bottom:none;}.nt-n{font-size:60px;font-weight:900;color:var(--accent);line-height:0.95;}.nt-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.nt-b{font-size:25px;line-height:1.42;color:var(--body);}"))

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
        mode_name="Then vs Now",
        default_pptx_name="21_Then_Vs_Now_Template.pptx",
        preview_slug="21_then_vs_now",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
