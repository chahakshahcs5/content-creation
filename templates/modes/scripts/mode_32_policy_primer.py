"""
Mode 32 — POLICY PRIMER (PM Surya Ghar: Muft Bijli Yojana Explained)
Visually unique layout: Policy eligibility flowchart SVG on cover, stepped CFA subsidy brackets (₹30k/₹60k/₹78k),
net-metering flow, 4-step citizen application guide, milestones crossed (50L+ households), and fine-print rules.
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
        "mode_label": "POLICY PRIMER",
        "footer_text": "PUBLIC SCHEME GUIDE • POLICY PRIMER",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SCHEME PRIMER • MNRE / PIB",
        "title": "PM Surya Ghar: How the ₹78,000 Rooftop Solar Subsidy Works",
        "subtitle": "Up to 300 free electricity units/month, DBT bank subsidy capped at ₹78,000, and 1 crore target households—decoded in plain steps.",
        "hero_badge": "₹30K (1kW) • ₹60K (2kW) • ₹78K (3kW+)",
    },
    "who_qualifies": {
        "eyebrow": "STEP 01 • ELIGIBILITY",
        "title": "Who Qualifies & What You Actually Need",
        "items": [
            {"k": "INDIAN CITIZEN + OWN ROOF", "v": "Residential household with a valid electricity consumer connection & structural roof space."},
            {"k": "NOT FOR EXISTING SUBSIDIZED SOLAR", "v": "Applies to households not already having received prior residential rooftop solar CFA."},
            {"k": "GROUP HOUSING / RWA COVERED TOO", "v": "RWAs receive shared-facility subsidies up to 500 kW capacity under program caps."},
        ],
    },
    "subsidy_tiers": {
        "eyebrow": "STEP 02 • THE EXACT SUBSIDY MATH",
        "title": "Direct Bank Subsidy (CFA) by System Size",
        "tiers": [
            {"kw": "1 kW", "sub": "₹30,000", "bar": 38, "note": "Good for ~100–120 monthly units (fans, lights, fridge)"},
            {"kw": "2 kW", "sub": "₹60,000", "bar": 77, "note": "Good for ~200–240 monthly units (basic 2–3BHK home)"},
            {"kw": "3 kW or Larger", "sub": "₹78,000 CAP", "bar": 100, "note": "Maximum DBT subsidy cap (~300+ monthly units, AC support)"},
        ],
    },
    "grid_flow": {
        "eyebrow": "STEP 03 • HOW THE ELECTRICITY METER WORKS",
        "title": "Net Metering Turns Excess Noon Sunlight Into Bill Credits",
        "note": "Solar powers daytime appliances first; surplus noon units export into your DISCOM grid—offsetting evening usage on your monthly bill.",
    },
    "apply_steps": {
        "eyebrow": "STEP 04 • HOW TO APPLY",
        "title": "Four Official Steps Without Paying Middlemen",
        "steps": [
            {"num": "01", "t": "Register on pmsuryaghar.gov.in", "b": "Select your State, Electricity Board (DISCOM) & consumer number."},
            {"num": "02", "t": "Wait for DISCOM Technical Feasibility", "b": "Utility approves transformer & meter capacity automatically or via online review."},
            {"num": "03", "t": "Install via Registered Portal Vendor", "b": "Vendor must use eligible DCR/ALMM modules & file net-metering inspection."},
            {"num": "04", "t": "Commission Certificate → Bank DBT", "b": "Once net meter goes live, upload bank details; CFA credits straight via DBT."},
        ],
    },
    "milestones": {
        "eyebrow": "ON-GROUND SCALE",
        "title": "Crossed 50 Lakh+ Household Milestone En Route to 1 Crore",
        "stat": "50L+",
        "body": "Launched in Feb 2024 targeting 1 crore homes by FY 2026–27, installations surged from 26L+ (₹17,967+ Cr disbursed) past 50 lakh+ households generating clean bill-free or low-bill power.",
    },
    "economics": {
        "eyebrow": "BILL & PAYBACK LOGIC",
        "title": "Why Upfront Cost + Low-Interest Solar Loans Fit Middle Budgets",
        "points": [
            {"num": "01", "t": "Subsidy Cuts ~35–45% of Ticket Size", "b": "After ₹78,000 DBT arrives, net family outlay on a ~3 kW plant drops sharply."},
            {"num": "02", "t": "3–5 Year Effective Payback Window", "b": "High residential tariff slabs in urban states make rooftop solar recover net cost quickly over a 25-year panel life."},
        ],
    },
    "watchouts": {
        "eyebrow": "AVOID THESE 3 MISTAKES",
        "title": "Read the Fine Print Before Signing a Vendor Quote",
        "traps": [
            {"num": "01", "t": "Using Unlisted Imported Panels", "b": "Subsidy requires Domestic Content Requirement (DCR) compliant modules from registered portal vendors."},
            {"num": "02", "t": "Oversizing Past Sanctioned Load", "b": "Check your meter’s sanctioned kW limit first or upgrade load before commissioning."},
            {"num": "03", "t": "Skipping Shade & Earthing Audit", "b": "Even a 10% shadow from a water tank cuts string inverter yield steeply if poorly wired."},
        ],
    },
    "faq_quick": {
        "eyebrow": "ONE LAST DETAIL",
        "title": "What About Apartments & Renters?",
        "body": "Group Housing Societies (GHS) and RWAs qualify for common-area lighting, lifts & water pumps up to 500 kW caps, while states progressively roll out virtual/group net-metering options.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "POLICY PRIMER WRAP-UP",
        "title": "Clean Roof Power Plus Real Monthly Cash Savings",
        "takeaway": "Use only the official portal, lock DCR-certified panels, and let net metering + ₹78,000 DBT cut high domestic electricity slabs permanently.",
        "sources": [
            "PM Surya Ghar: Muft Bijli Yojana Portal (pmsuryaghar.gov.in) CFA Structure",
            "PIB MNRE Milestone Releases (₹17,967+ Cr CFA & 50L+ Installations)",
        ],
        "cta": "Save or share this checklist with family upgrading home electricity bills.",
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
    wq = data["who_qualifies"]
    st = data["subsidy_tiers"]
    gf = data["grid_flow"]
    ap = data["apply_steps"]
    ms = data["milestones"]
    ec = data["economics"]
    wo = data["watchouts"]
    fq = data["faq_quick"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with Eligibility Decision Flow SVG
    flow_svg = """
    <svg viewBox="0 0 968 230" width="968" height="230" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="20" y="70" width="210" height="84" rx="10" fill="var(--ink)"/>
      <text x="125" y="106" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">OWN ROOFTOP</text>
      <text x="125" y="134" font-size="17" font-weight="700" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">+ Valid Meter</text>
      <line x1="234" y1="112" x2="278" y2="112" stroke="var(--ink)" stroke-width="4"/>
      <polygon points="274,102 292,112 274,122" fill="var(--ink)"/>

      <rect x="296" y="70" width="215" height="84" rx="10" fill="var(--accent)"/>
      <text x="403" y="106" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">DCR PANELS</text>
      <text x="403" y="134" font-size="17" font-weight="700" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">1–3 kW+ Plant</text>
      <line x1="515" y1="112" x2="559" y2="112" stroke="var(--accent)" stroke-width="4"/>
      <polygon points="555,102 573,112 555,122" fill="var(--accent)"/>

      <rect x="578" y="70" width="180" height="84" rx="10" fill="var(--green)"/>
      <text x="668" y="106" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">NET METER</text>
      <text x="668" y="134" font-size="17" font-weight="700" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">DISCOM Check</text>
      <line x1="762" y1="112" x2="800" y2="112" stroke="var(--green)" stroke-width="4"/>
      <polygon points="796,102 814,112 796,122" fill="var(--green)"/>

      <rect x="818" y="58" width="130" height="108" rx="12" fill="var(--green)"/>
      <text x="883" y="105" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">₹78,000</text>
      <text x="883" y="136" font-size="16" font-weight="800" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">DBT CAP</text>
    </svg>
    """
    body1 = f"""
    <div class="pp-top"><span>{esc(handle)}</span><span class="pp-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num pp-h1">{esc(c['title'])}</h1>
    <p class="pp-sub">{esc(c['subtitle'])}</p>
    <div class="pp-svg">{flow_svg}</div>
    <div class="pp-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .pp-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .pp-tg{color:var(--accent);letter-spacing:1.3px;}
    .pp-h1{font-size:62px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .pp-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .pp-svg{flex:1;display:flex;align-items:center;}
    .pp-bdg{align-self:flex-start;background:var(--green);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Eligibility
    wrows = "".join(f'<div class="wq-r"><div class="wq-k">{esc(i["k"])}</div><div class="wq-v">{esc(i["v"])}</div></div>' for i in wq["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(wq['eyebrow'], wq['title'])}<div class='wq-l'>{wrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".wq-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.wq-r{border-left:6px solid var(--green);padding-left:22px;}.wq-k{font-size:20px;font-weight:900;letter-spacing:1.2px;color:var(--accent);margin-bottom:8px;}.wq-v{font-size:26px;line-height:1.4;color:var(--ink-strong);font-weight:600;}"))

    # 3. Subsidy Tiers
    trows = "".join(f'<div class="st-r"><div class="st-h"><span>{esc(t["kw"])}</span><span class="display-num st-s">{esc(t["sub"])}</span></div><div class="st-tk"><div class="st-fl" style="width:{t["bar"]}%;"></div></div><div class="st-n">{esc(t["note"])}</div></div>' for t in st["tiers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(st['eyebrow'], st['title'])}<div class='st-l'>{trows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".st-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.st-r{border-bottom:1.5px solid var(--hairline);padding:18px 0;}.st-r:last-child{border-bottom:none;}.st-h{display:flex;justify-content:space-between;align-items:baseline;font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.st-s{font-size:40px;color:var(--green);}.st-tk{height:18px;background:var(--surface-tint);border-radius:10px;overflow:hidden;margin-bottom:10px;}.st-fl{height:100%;background:var(--green);border-radius:10px;}.st-n{font-size:22px;color:var(--body);line-height:1.35;}"))

    # 4. Net Metering Flow SVG
    nm_svg = """
    <svg viewBox="0 0 968 290" width="968" height="290" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="40" y="65" width="240" height="145" rx="12" fill="var(--accent)"/>
      <text x="160" y="130" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">SOLAR PANELS</text>
      <text x="160" y="166" font-size="18" font-weight="700" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">DC → Inverter AC</text>
      <line x1="286" y1="138" x2="354" y2="138" stroke="var(--ink)" stroke-width="5"/>
      <polygon points="350,126 372,138 350,150" fill="var(--ink)"/>

      <rect x="376" y="65" width="220" height="145" rx="12" fill="var(--ink)"/>
      <text x="486" y="130" font-size="23" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">HOME LOAD</text>
      <text x="486" y="166" font-size="18" font-weight="700" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">Daytime Used First</text>
      <line x1="602" y1="138" x2="670" y2="138" stroke="var(--green)" stroke-width="5"/>
      <polygon points="666,126 688,138 666,150" fill="var(--green)"/>

      <rect x="692" y="65" width="236" height="145" rx="12" fill="var(--green)"/>
      <text x="810" y="130" font-size="23" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">DISCOM GRID</text>
      <text x="810" y="166" font-size="18" font-weight="700" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">Credits Offset Night</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(gf['eyebrow'], gf['title'])}<div class='gf-s'>{nm_svg}</div><p class='gf-n'>{esc(gf['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".gf-s{flex:1;display:flex;align-items:center;}.gf-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 5. Apply 4 Steps
    arows = "".join(f'<div class="ap-r"><div class="display-num ap-n">{esc(s["num"])}</div><div><div class="ap-t">{esc(s["t"])}</div><div class="ap-b">{esc(s["b"])}</div></div></div>' for s in ap["steps"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(ap['eyebrow'], ap['title'])}<div class='ap-l'>{arows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".ap-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.ap-r{display:grid;grid-template-columns:72px 1fr;gap:18px;border-bottom:1.5px solid var(--hairline);padding:14px 0;}.ap-r:last-child{border-bottom:none;}.ap-n{font-size:46px;font-weight:900;color:var(--green);line-height:0.95;}.ap-t{font-size:25px;font-weight:900;color:var(--ink-strong);margin-bottom:4px;}.ap-b{font-size:21px;line-height:1.38;color:var(--body);}"))

    # 6. Milestones Hero
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(ms['eyebrow'], ms['title'])}<div class='ms6'><div class='display-num ms6-s'>{esc(ms['stat'])}</div><p class='ms6-p'>{esc(ms['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ms6{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.ms6-s{font-size:134px;font-weight:900;color:var(--accent);line-height:0.9;margin-bottom:24px;}.ms6-p{font-size:28px;line-height:1.44;color:var(--ink-strong);}"))

    # 7. Payback Logic
    erows = "".join(f'<div class="ec7-r"><div class="display-num ec7-n">{esc(p["num"])}</div><div><div class="ec7-t">{esc(p["t"])}</div><div class="ec7-b">{esc(p["b"])}</div></div></div>' for p in ec["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(ec['eyebrow'], ec['title'])}<div class='ec7-l'>{erows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ec7-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ec7-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ec7-r:last-child{border-bottom:none;}.ec7-n{font-size:60px;font-weight:900;color:var(--green);line-height:0.95;}.ec7-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ec7-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 8. Watchouts
    w_rows = "".join(f'<div class="wo-r"><div class="display-num wo-n">{esc(t["num"])}</div><div><div class="wo-t">{esc(t["t"])}</div><div class="wo-b">{esc(t["b"])}</div></div></div>' for t in wo["traps"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(wo['eyebrow'], wo['title'])}<div class='wo-l'>{w_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".wo-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.wo-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:20px 0;}.wo-r:last-child{border-bottom:none;}.wo-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.wo-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.wo-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Apartments / RWA Note
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(fq['eyebrow'], fq['title'])}<div class='fq9'><div class='display-num fq9-s'>500 kW</div><p class='fq9-p'>{esc(fq['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".fq9{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.fq9-s{font-size:112px;font-weight:900;color:var(--ink);line-height:0.95;margin-bottom:24px;}.fq9-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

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
        mode_name="Policy Primer",
        default_pptx_name="32_Policy_Primer_Template.pptx",
        preview_slug="32_policy_primer",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
