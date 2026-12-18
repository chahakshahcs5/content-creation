"""
Mode 25 — WHY IT MATTERS (India in Global Bond Indices: Connecting Macro Flows to Home Loans)
Visually unique layout: Inverted transmission funnel SVG (Global Index -> Sovereign Yield -> Bank Funding -> Borrower),
monthly index-weight progression ramp, household stake cards-free strips, and spillover risk checklist.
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
        "mode_label": "WHY IT MATTERS",
        "footer_text": "MACRO TO WALLET STAKES • WHY IT MATTERS",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SO WHAT? • CAPITAL FLOWS",
        "title": "Why Foreign Funds Buying Indian Govt Bonds Matters to Your EMI",
        "subtitle": "JPMorgan’s GBI-EM inclusion sounded like niche bond-desk jargon—until $20B–$26B+ of steady passive demand reshaped sovereign yields and rupee buffers.",
        "hero_badge": "10% INDEX WEIGHT • $330B+ POOL",
    },
    "funnel": {
        "eyebrow": "THE TRANSMISSION CHAIN",
        "title": "How a Wall Street Index Weight Reaches an Indian Household",
        "steps": [
            {"lvl": "TIER 1 • GLOBAL BENCHMARK", "txt": "$236B+ in global EM bond funds automatically track the JPMorgan GBI-EM index."},
            {"lvl": "TIER 2 • SOVEREIGN BOND DEMAND", "txt": "10% weight sent ~$20–26B passive (+active) buying into FAR G-Secs across 10 monthly steps."},
            {"lvl": "TIER 3 • LOWER TREASURY YIELDS", "txt": "Fresh foreign buyers let domestic banks free up funds instead of absorbing every rupee of fiscal supply."},
            {"lvl": "TIER 4 • BORROWERS & CAPEX", "txt": "Steadier benchmark G-Sec yields filter down to cheaper corporate bonds, infra finance & loan pricing."},
        ],
    },
    "ramp_chart": {
        "eyebrow": "THE 10-MONTH PHASE-IN",
        "title": "From 1% (June 2024) to 10% Heavyweight (March 2025)",
        "note": "Rather than an overnight flood, index weight climbed ~1% per month across RBI-designated Fully Accessible Route (FAR) bonds—putting India alongside China at the 10% index cap.",
    },
    "stakes": [
        {
            "num": "01",
            "who": "FOR SALARIED BORROWERS",
            "headline": "Relieves Borrowing Crowding-Out Inside Indian Banks",
            "body": "When government deficits used to be financed 100% domestically, banks parked massive deposits in govt bonds—leaving less cheap capital for private companies & consumers.",
        },
        {
            "num": "02",
            "who": "FOR THE RUPEE & FX RESERVES",
            "headline": "Adds Permanent Bond-Flow Cushion Next to Equity FIIs",
            "body": "Even before inclusion started, foreign funds pre-positioned ~$8B–$10B+—helping strengthen RBI’s reserve defense against sudden global dollar rallies.",
        },
        {
            "num": "03",
            "who": "FOR INFRASTRUCTURE & CAPEX",
            "headline": "Longer 10–30 Year Yields Anchor Highway & Grid Loans",
            "body": "Steady pension & sovereign fund appetite anchors India’s 10-year benchmark yield, the base pricing curve for every infrastructure developer.",
        },
        {
            "num": "04",
            "who": "FOR YOUR EVERYDAY BILLS",
            "headline": "A Calmer Rupee Dampens Imported Oil & Gadget Shocks",
            "body": "Consistent structural inflows reduce sharp rupee depreciation spikes that pass straight into petrol, electronics & fertilizer bills.",
        },
    ],
    "catch": {
        "eyebrow": "THE FLIP SIDE EVERY CITIZEN SHOULD KNOW",
        "title": "Global Buyers Cut Both Ways When Global Rates Panic",
        "points": [
            {"num": "01", "t": "Two-Way Capital Volatility", "b": "What flows in easily can pause or reverse during global risk-off shocks—requiring deeper domestic markets."},
            {"num": "02", "t": "Fiscal Discipline Becomes Visible Daily", "b": "Global bond vigilantes re-price yields instantly if state/central fiscal deficits slip off target."},
        ],
    },
    "next_horizon": {
        "eyebrow": "POST-2025 BASELINE",
        "title": "From Initial Inclusion Shock to Steady Index Member",
        "body": "Through 2026+, the one-time inclusion surge settles into durable foreign participation—broadening India’s debt market while keeping RBI’s external stability guardrails essential.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "WHY IT MATTERS TAKEAWAY",
        "title": "Never Ignore Who Buys the Government’s Debt",
        "takeaway": "When $330B+ of Indian sovereign bonds enter global portfolios, the benefit doesn’t stay on Dalal Street—it steadies yields, the rupee, and long-term funding costs at home.",
        "sources": [
            "JPMorgan GBI-EM Index Inclusion Schedule (Jun 28, 2024 – Mar 31, 2025, 10% weight cap)",
            "RBI Fully Accessible Route (FAR) Securities & FPI Debt Flow Releases",
        ],
        "cta": "Save this breakdown whenever you hear ‘bond index inflows’ in Budget season.",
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
    fn = data["funnel"]
    rc = data["ramp_chart"]
    stks = data["stakes"]
    ct = data["catch"]
    nh = data["next_horizon"]
    extra = data.get("extra_slides", [])
    total = 6 + len(stks) + len(extra)
    slides: List[str] = []

    # 1. Cover with Funnel SVG connecting Wall St -> EMI
    funnel_svg = """
    <svg viewBox="0 0 968 270" width="968" height="270" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <polygon points="80,26 888,26 774,104 194,104" fill="var(--ink)"/>
      <text x="484" y="74" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">GLOBAL INDEX FUNDS ($20–26B PASSIVE)</text>
      <polygon points="204,114 764,114 664,186 304,186" fill="var(--accent)"/>
      <text x="484" y="158" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">LOWER YIELDS &amp; RUPEE CUSHION</text>
      <polygon points="314,196 654,196 588,256 380,256" fill="var(--green)"/>
      <text x="484" y="234" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">YOUR LOAN RATES</text>
    </svg>
    """
    body1 = f"""
    <div class="wm-top"><span>{esc(handle)}</span><span class="wm-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num wm-h1">{esc(c['title'])}</h1>
    <p class="wm-sub">{esc(c['subtitle'])}</p>
    <div class="wm-svg">{funnel_svg}</div>
    <div class="wm-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .wm-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .wm-tg{color:var(--accent);letter-spacing:1.3px;}
    .wm-h1{font-size:62px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .wm-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .wm-svg{flex:1;display:flex;align-items:center;}
    .wm-bdg{align-self:flex-start;background:var(--green);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Transmission Chain
    fn_r = "".join(f'<div class="fn-r"><div class="fn-k">{esc(s["lvl"])}</div><div class="fn-v">{esc(s["txt"])}</div></div>' for s in fn["steps"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(fn['eyebrow'], fn['title'])}<div class='fn-l'>{fn_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".fn-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.fn-r{border-left:5px solid var(--green);padding-left:22px;}.fn-k{font-size:19px;font-weight:900;letter-spacing:1.2px;color:var(--accent);margin-bottom:6px;}.fn-v{font-size:24px;line-height:1.38;color:var(--ink-strong);font-weight:600;}"))

    # 3. 10-Month Ramp Step SVG
    bars = ""
    for m_i in range(1, 11):
        x = 90 + (m_i - 1) * 80
        h = m_i * 22
        y = 260 - h
        bars += f'<rect x="{x}" y="{y}" width="54" height="{h}" rx="6" fill="{"var(--green)" if m_i == 10 else "var(--ink)"}"/>'
        bars += f'<text x="{x+27}" y="{y-10}" font-size="18" font-weight="900" fill="{"var(--green)" if m_i==10 else "var(--ink)"}" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{m_i}%</text>'
    ramp_svg = f"""
    <svg viewBox="0 0 968 310" width="968" height="310" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="70" y1="262" x2="898" y2="262" stroke="var(--hairline-strong)" stroke-width="2"/>
      {bars}
      <text x="117" y="294" font-size="18" font-weight="800" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">JUN ’24</text>
      <text x="837" y="294" font-size="18" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">MAR ’25 CAP</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(rc['eyebrow'], rc['title'])}<div class='rc-s'>{ramp_svg}</div><p class='rc-n'>{esc(rc['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rc-s{flex:1;display:flex;align-items:center;}.rc-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 4-7. Concrete Household Stakes
    for idx, st in enumerate(stks, start=4):
        sbody = f"""
        <div class="sk-h"><span class="display-num sk-n">{esc(st['num'])}</span><span class="sk-w">{esc(st['who'])}</span></div>
        <h2 class="sk-hd">{esc(st['headline'])}</h2>
        <div class="sk-mid"><p class="sk-b">{esc(st['body'])}</p></div>
        """
        scss = """
        .sk-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:28px;}
        .sk-n{font-size:74px;font-weight:900;color:var(--green);line-height:0.9;}
        .sk-w{font-size:20px;font-weight:900;letter-spacing:1.3px;color:var(--accent);}
        .sk-hd{font-size:48px;font-weight:900;line-height:1.1;color:var(--ink-strong);margin-bottom:24px;}
        .sk-mid{flex:1;display:flex;align-items:center;border-left:6px solid var(--green);padding-left:26px;}
        .sk-b{font-size:30px;line-height:1.46;color:var(--body);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=sbody, footer_text=m["footer_text"], extra_css=scss))

    # 8. Flip Side Catch
    s_ct = 4 + len(stks)
    ct_r = "".join(f'<div class="ct8-r"><div class="display-num ct8-n">{esc(p["num"])}</div><div><div class="ct8-t">{esc(p["t"])}</div><div class="ct8-b">{esc(p["b"])}</div></div></div>' for p in ct["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_ct, total_slides=total, body_html=f"{header_block(ct['eyebrow'], ct['title'])}<div class='ct8-l'>{ct_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ct8-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ct8-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ct8-r:last-child{border-bottom:none;}.ct8-n{font-size:60px;font-weight:900;color:var(--accent);line-height:0.95;}.ct8-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ct8-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 9. Next Horizon
    s_nh = s_ct + 1
    nh_body = f"""{header_block(nh['eyebrow'], nh['title'])}<div class="nh9"><div class="display-num nh9-s">10%</div><p class="nh9-p">{esc(nh['body'])}</p></div>"""
    nh_css = editorial_head_css(47) + ".nh9{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.nh9-s{font-size:132px;font-weight:900;color:var(--ink);line-height:0.9;margin-bottom:24px;}.nh9-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_nh, total_slides=total, body_html=nh_body, footer_text=m["footer_text"], extra_css=nh_css))

    for idx, spec in enumerate(extra, start=s_nh + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Why It Matters",
        default_pptx_name="25_Why_It_Matters_Template.pptx",
        preview_slug="25_why_it_matters",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
