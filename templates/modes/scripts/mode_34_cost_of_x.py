"""
Mode 34 — COST OF X (The Real Cost of Indian Healthcare: Why Household Out-of-Pocket Fell 21.5 Pts)
Visually unique layout: Receipt-bill / price-tag SVG breakdown, OOPE drop comparison bars (64.2% -> 42.7%),
tripled public health spend hero plate (₹1.30L Cr -> ₹4.14L Cr), hidden cost drivers, and how families shield bills.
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
        "mode_label": "COST OF X",
        "footer_text": "TRUE FINANCIAL BREAKDOWN • COST OF X",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "TRUE HOUSEHOLD BILL • NHA DATA",
        "title": "The Real Cost of Falling Ill in India—and Why Cash Bills Are Shifting",
        "subtitle": "Out-of-pocket medical spending once trapped millions of families in debt. National Health Accounts show a 21.5-point drop—yet hidden costs remain.",
        "hero_badge": "OOPE: 64.2% (2013–14) → 42.7% (2023–24)",
    },
    "receipt_view": {
        "eyebrow": "THE MEDICAL BILL REALITY",
        "title": "Where Indian Families Still Pay Directly From Savings",
        "items": [
            {"cat": "Outpatient Medicines", "note": "Daily pharmacy strips & chronic diabetes/BP refills drive recurring household cash outflows."},
            {"cat": "Diagnostics & Lab Tests", "note": "Private MRI, pathology & outpatient imaging hit before hospitalization insurance kicks in."},
            {"cat": "Private Tertiary Hospitalization", "note": "Uninsured surgical procedures rapidly wipe out emergency savings."},
            {"cat": "Lost Daily Wages", "note": "Informal earners lose household income the very days a caregiver stays at hospital bedsides."},
        ],
    },
    "oope_drop": {
        "eyebrow": "THE 10-YEAR SHIFT",
        "title": "Out-of-Pocket Share Dropped 21.5 Percentage Points",
        "then": {"yr": "2013–14 NHA", "val": "64.2%", "bar": 64, "note": "Nearly two-thirds of all health rupees came straight from patient wallets."},
        "now": {"yr": "2023–24 NHA", "val": "42.7%", "bar": 43, "note": "Government share expansion pulled household cash burden down by over a fifth."},
    },
    "govt_triple": {
        "eyebrow": "THE DRIVER BEHIND THE SHIFT",
        "title": "Government Health Spending More Than Tripled Over 10 Years",
        "stat": "₹4.14L Cr",
        "body": "Public Government Health Expenditure rose from ₹1.30 lakh crore (2013–14) to ₹4.14 lakh crore (2023–24), climbing from 1.15% to 1.84% range of GDP across NHA cycles.",
    },
    "drivers_detail": [
        {
            "num": "01",
            "title": "Hospital Cover Scaled via Ayushman Bharat (PM-JAY)",
            "body": "Secondary & tertiary hospitalization cashless safety nets absorbed catastrophic surgery bills that previously pushed rural families into moneylender debt.",
            "take": "Covers severe in-patient spikes—less effective for monthly outpatient bills.",
        },
        {
            "num": "02",
            "title": "Jan Aushadhi & Free Diagnostics Cut Retail Markups",
            "body": "Generic pharmacy access lowers molecule prices dramatically compared to branded outpatient prescriptions—directly trimming chronic monthly bills.",
            "take": "Generic awareness still concentrates unevenly across urban vs semi-urban districts.",
        },
    ],
    "gdp_gap": {
        "eyebrow": "THE TARGET BENCHMARK GAP",
        "title": "Still Short of the 2.5% GDP Public Health Target",
        "left": {"val": "~1.84%", "lbl": "Recent Public Health Share of GDP (NHA)", "col": "var(--accent)"},
        "right": {"val": "2.5%", "lbl": "National Health Policy Target Share", "col": "var(--green)"},
    },
    "household_shield": {
        "eyebrow": "WHAT EVERY FAMILY SHOULD DO",
        "title": "Three Ways to Stop Medical Inflation From Breaking Your Budget",
        "tips": [
            {"num": "01", "t": "Never Rely Solely on Employer Insurance", "b": "Hold an independent base + super-top-up family floater that travels with you between job switches."},
            {"num": "02", "t": "Price Generic Equivalence on Long-Term Drugs", "b": "Confirm salt composition & certified generics to save 50%+ on continuous chronic prescriptions."},
            {"num": "03", "t": "Build a Dedicated OPD Cash Buffer", "b": "Since most policies skip outpatient fees & diagnostics, pair insurance with liquid emergency reserves."},
        ],
    },
    "outlook": {
        "eyebrow": "WHY PRIMARY CARE WINS NEXT",
        "title": "The Cheapest Hospital Bill Is One Prevented Early",
        "body": "Strengthening local Health & Wellness Centres, clean water & hypertension/diabetes screening cuts expensive late-stage ICU admissions across both public and family budgets.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "COST OF X WRAP-UP",
        "title": "Lower Out-of-Pocket Burden, Still Watch OPD & Private Hospital Bills",
        "takeaway": "India cut household cash share of healthcare from 64.2% to 42.7% in a decade, yet families still pay heavily for outpatient medicines & diagnostics unless they shield proactively.",
        "sources": [
            "Ministry of Health & Family Welfare: National Health Accounts (NHA 2023–24 Estimates / PIB)",
            "National Health Policy 2.5% GDP Public Health Spending Benchmark",
        ],
        "cta": "Save this guide to structure your family’s medical shield before an emergency.",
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
    rv = data["receipt_view"]
    op = data["oope_drop"]
    gt = data["govt_triple"]
    dd = data["drivers_detail"]
    gg = data["gdp_gap"]
    hs = data["household_shield"]
    ol = data["outlook"]
    extra = data.get("extra_slides", [])
    total = 8 + len(dd) + len(extra)
    slides: List[str] = []

    # 1. Cover with Medical Bill Receipt Silhouette SVG
    bill_svg = """
    <svg viewBox="0 0 968 240" width="968" height="240" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="70" y="34" width="350" height="175" rx="12" fill="var(--accent)"/>
      <text x="245" y="106" font-size="56" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">64.2%</text>
      <text x="245" y="148" font-size="19" font-weight="800" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">2013–14 PATIENT CASH</text>

      <line x1="438" y1="120" x2="518" y2="120" stroke="var(--ink)" stroke-width="6"/>
      <polygon points="512,106 538,120 512,134" fill="var(--ink)"/>

      <rect x="548" y="34" width="350" height="175" rx="12" fill="var(--green)"/>
      <text x="723" y="106" font-size="56" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">42.7%</text>
      <text x="723" y="148" font-size="19" font-weight="800" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">2023–24 OUT-OF-POCKET</text>
    </svg>
    """
    body1 = f"""
    <div class="cx-top"><span>{esc(handle)}</span><span class="cx-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num cx-h1">{esc(c['title'])}</h1>
    <p class="cx-sub">{esc(c['subtitle'])}</p>
    <div class="cx-svg">{bill_svg}</div>
    <div class="cx-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .cx-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .cx-tg{color:var(--accent);letter-spacing:1.3px;}
    .cx-h1{font-size:60px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .cx-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .cx-svg{flex:1;display:flex;align-items:center;}
    .cx-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Itemized Household Cost Stack
    rrows = "".join(f'<div class="rv-r"><div class="rv-k">{esc(i["cat"])}</div><div class="rv-n">{esc(i["note"])}</div></div>' for i in rv["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(rv['eyebrow'], rv['title'])}<div class='rv-l'>{rrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rv-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.rv-r{border-bottom:1.5px solid var(--hairline);padding:16px 0;}.rv-r:last-child{border-bottom:none;}.rv-k{font-size:26px;font-weight:900;color:var(--accent);margin-bottom:6px;}.rv-n{font-size:23px;line-height:1.38;color:var(--body);}"))

    # 3. 21.5-Pt OOPE Drop Visual Bars
    op_body = f"""{header_block(op['eyebrow'], op['title'])}
    <div class="op3">
      <div class="op3-r">
        <div class="op3-h"><span>{esc(op['then']['yr'])}</span><span class="display-num" style="color:var(--accent);font-size:46px;">{esc(op['then']['val'])}</span></div>
        <div class="op3-t"><div class="op3-f" style="width:{op['then']['bar']}%;background:var(--accent);"></div></div>
        <div class="op3-n">{esc(op['then']['note'])}</div>
      </div>
      <div class="op3-r">
        <div class="op3-h"><span>{esc(op['now']['yr'])}</span><span class="display-num" style="color:var(--green);font-size:46px;">{esc(op['now']['val'])}</span></div>
        <div class="op3-t"><div class="op3-f" style="width:{op['now']['bar']}%;background:var(--green);"></div></div>
        <div class="op3-n">{esc(op['now']['note'])}</div>
      </div>
    </div>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=op_body, footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".op3{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.op3-h{display:flex;justify-content:space-between;align-items:baseline;font-size:26px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.op3-t{height:28px;background:var(--surface-tint);border-radius:10px;overflow:hidden;margin-bottom:10px;}.op3-f{height:100%;border-radius:10px;}.op3-n{font-size:24px;line-height:1.4;color:var(--body);}"))

    # 4 & 9. Hero Stat Plates
    for snum, obj, col, num_v in [(4, gt, "var(--green)", gt["stat"]), (9, ol, "var(--ink)", "OPD FOCUS")]:
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='hb-c'><div class='display-num hb-cs' style='color:{col};'>{esc(num_v)}</div><p class='hb-cp'>{esc(obj['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".hb-c{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.hb-cs{font-size:108px;font-weight:900;line-height:0.95;margin-bottom:24px;}.hb-cp{font-size:28px;line-height:1.44;color:var(--ink-strong);}"))

    # 5-6. Drivers Detail
    for idx, d in enumerate(dd, start=5):
        dbody = f"""
        <div class="dd-h"><span class="display-num dd-n">{esc(d['num'])}</span><span class="dd-tg">PUBLIC SAFETY NET</span></div>
        <h2 class="dd-hd">{esc(d['title'])}</h2>
        <div class="dd-mid"><p class="dd-b">{esc(d['body'])}</p></div>
        <div class="dd-tk serif-accent">→ {esc(d['take'])}</div>
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=dbody, footer_text=m["footer_text"], extra_css=".dd-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:26px;}.dd-n{font-size:74px;font-weight:900;color:var(--green);line-height:0.9;}.dd-tg{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--accent);}.dd-hd{font-size:46px;font-weight:900;line-height:1.1;color:var(--ink-strong);margin-bottom:22px;}.dd-mid{flex:1;display:flex;align-items:center;}.dd-b{font-size:29px;line-height:1.45;color:var(--body);}.dd-tk{border-top:2px solid var(--ink);padding-top:18px;font-size:26px;color:var(--accent);font-weight:700;}"))

    # 7. GDP Target Split
    gg_body = f"""{header_block(gg['eyebrow'], gg['title'])}
    <div class="gg7">
      <div><div class="display-num gg7-v" style="color:{gg['left']['col']};">{esc(gg['left']['val'])}</div><div class="gg7-l">{esc(gg['left']['lbl'])}</div></div>
      <div class="gg7-d"></div>
      <div><div class="display-num gg7-v" style="color:{gg['right']['col']};">{esc(gg['right']['val'])}</div><div class="gg7-l">{esc(gg['right']['lbl'])}</div></div>
    </div>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=gg_body, footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".gg7{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:3px solid var(--ink);margin-top:18px;padding-top:46px;}.gg7-d{background:var(--hairline-strong);}.gg7-v{font-size:96px;font-weight:900;line-height:0.95;margin-bottom:20px;}.gg7-l{font-size:26px;font-weight:700;line-height:1.4;color:var(--body);}"))

    # 8. Household Shield
    hrows = "".join(f'<div class="hs-r"><div class="display-num hs-n">{esc(t["num"])}</div><div><div class="hs-t">{esc(t["t"])}</div><div class="hs-b">{esc(t["b"])}</div></div></div>' for t in hs["tips"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(hs['eyebrow'], hs['title'])}<div class='hs-l'>{hrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".hs-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.hs-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:20px 0;}.hs-r:last-child{border-bottom:none;}.hs-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.hs-t{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.hs-b{font-size:23px;line-height:1.4;color:var(--body);}"))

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
        mode_name="Cost of X",
        default_pptx_name="34_Cost_Of_X_Template.pptx",
        preview_slug="34_cost_of_x",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
