"""
Mode 33 — BUDGET BREAKDOWN (Union Budget 2026-27: Where Every Rupee Goes)
Visually unique layout: 10x10 100-paise SVG waffle square representing ₹1, horizontal budget strip chart,
Receipts vs Borrowing math (₹53.5L Cr / ₹36.5L Cr), Interest vs Capex trade-off, and deficit glidepath.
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
        "mode_label": "BUDGET BREAKDOWN",
        "footer_text": "UNION BUDGET 2026–27 • BUDGET BREAKDOWN",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "100 PAISE DECODED • BUDGET 2026–27",
        "title": "Where Every ₹100 of India’s Union Budget Goes",
        "subtitle": "Out of ₹53.5 lakh crore in total spending, states’ tax share & debt interest consume 42 paise before a single new scheme is funded.",
        "hero_badge": "₹53.5L CR TOTAL • 4.3% DEFICIT",
    },
    "headline_totals": {
        "eyebrow": "THE TOP-LINE NUMBERS",
        "title": "FY 2026–27 Central Math at a Glance",
        "items": [
            {"val": "₹53.5L Cr", "lbl": "Total Central Government Expenditure Estimate", "col": "var(--ink)"},
            {"val": "₹36.5L Cr", "lbl": "Non-Debt Receipts (incl. ₹28.7L Cr net tax revenue)", "col": "var(--green)"},
            {"val": "₹12.2L Cr", "lbl": "Public Capital Expenditure (up from ₹11.2L Cr in BE 25–26)", "col": "var(--accent)"},
        ],
    },
    "waffle": {
        "eyebrow": "ONE RUPEE = 100 SQUARES",
        "title": "Visualizing Where Every Rupee Goes (Major Heads)",
        "note": "States’ Share (22p) + Debt Interest (20p) alone lock in 42 paise; Major Subsidies take 6p while Misc/Pensions account for the remaining ~2p.",
    },
    "allocation_bars": {
        "eyebrow": "EVERY PAISE ACCOUNTED FOR",
        "title": "Ranked Spending Shares per ₹100",
        "rows": [
            {"lbl": "States’ Share of Taxes & Duties", "p": 22, "col": "var(--green)"},
            {"lbl": "Interest Payments on Debt", "p": 20, "col": "var(--accent)"},
            {"lbl": "Central Sector Schemes", "p": 17, "col": "var(--ink)"},
            {"lbl": "Defence (Overall Spend Share)", "p": 11, "col": "var(--ink)"},
            {"lbl": "Centrally Sponsored Schemes", "p": 8, "col": "var(--green)"},
            {"lbl": "Finance Comm. / Other Transfers + Other Exp", "p": 14, "col": "var(--muted)"},
            {"lbl": "Major Subsidies (Food/Fert/Fuel)", "p": 6, "col": "var(--accent)"},
        ],
    },
    "borrowing_slice": {
        "eyebrow": "WHERE THE RUPEE COMES FROM",
        "title": "24 Paise Out of Every Rupee Is Still Borrowed",
        "stat": "24%",
        "body": "Roughly 24 paise per rupee comes from Borrowings & Other Liabilities—requiring gross market borrowing of ₹17.2 lakh crore (₹11.7L Cr net dated securities) to bridge receipts and expenditure.",
    },
    "interest_squeeze": {
        "eyebrow": "WHY PAST DEFICITS MATTER TODAY",
        "title": "20 Paise Per Rupee Pays Past Interest—Double Defence’s Share",
        "left": {"val": "20p", "lbl": "Interest Payments on Accumulated Debt", "col": "var(--accent)"},
        "right": {"val": "11p", "lbl": "Defence Allocation (~₹7.85L Cr Min. Total)", "col": "var(--ink)"},
    },
    "capex_bet": {
        "eyebrow": "QUALITY OF SPENDING",
        "title": "Why Raising Capex to ₹12.2 Lakh Crore Drives Multi-Year Growth",
        "points": [
            {"num": "01", "t": "Creates Durable Physical Assets", "b": "Railways, freight corridors, ports & state capex loans build capacity rather than one-year consumption."},
            {"num": "02", "t": "Crowds In Private Investment", "b": "Better logistics lowers operating friction for Indian exporters and domestic manufacturers."},
        ],
    },
    "subsidy_trim": {
        "eyebrow": "SUBSIDY DISCIPLINE",
        "title": "Major Subsidies Account for 6 Paise Per Rupee",
        "body": "Digital DBT targeting across foodgrains & fertilizers helped keep central major subsidies tightly contained at ~6 paise on the rupee even with extensive welfare coverage.",
    },
    "deficit_path": {
        "eyebrow": "FISCAL GLIDEPATH",
        "title": "Fiscal Deficit Anchored at 4.3% of GDP",
        "points": [
            {"num": "01", "t": "Credibility for Global & Domestic Bond Buyers", "b": "Steady consolidation preserves benign long-term G-Sec borrowing rates."},
            {"num": "02", "t": "More Headroom Over Time", "b": "Lowering debt-to-GDP trims future interest outflow—freeing paise for schools, health & R&D."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "BUDGET READING HABIT",
        "title": "Always Read Two Numbers First: Borrowing & Capex",
        "takeaway": "With 22p devolved to states and 20p committed to debt interest, India’s central fiscal room hinges on shrinking that 24p borrowing gap while protecting ₹12.2L Cr in capital assets.",
        "sources": [
            "Union Budget 2026–27 Official Documents (indiabudget.gov.in) & PIB Budget Highlights",
            "Rupee Comes From / Rupee Goes To Official 2026–27 Allocation Statements",
        ],
        "cta": "Save this 100-paise breakdown to read next year’s Budget in 60 seconds.",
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
    ht = data["headline_totals"]
    wf = data["waffle"]
    ab = data["allocation_bars"]
    bs = data["borrowing_slice"]
    iq = data["interest_squeeze"]
    cb = data["capex_bet"]
    st = data["subsidy_trim"]
    dp = data["deficit_path"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with Rupee Coin / Segment Strip SVG
    coin_svg = """
    <svg viewBox="0 0 968 230" width="968" height="230" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="40" y="65" width="195" height="90" rx="8" fill="var(--green)"/>
      <text x="137" y="108" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">22p</text>
      <text x="137" y="138" font-size="16" font-weight="800" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">STATES</text>

      <rect x="242" y="65" width="178" height="90" rx="8" fill="var(--accent)"/>
      <text x="331" y="108" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">20p</text>
      <text x="331" y="138" font-size="16" font-weight="800" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">INTEREST</text>

      <rect x="427" y="65" width="152" height="90" rx="8" fill="var(--ink)"/>
      <text x="503" y="108" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">17p</text>
      <text x="503" y="138" font-size="16" font-weight="800" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">SCHEMES</text>

      <rect x="586" y="65" width="110" height="90" rx="8" fill="#334155"/>
      <text x="641" y="108" font-size="26" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">11p</text>
      <text x="641" y="138" font-size="15" font-weight="800" fill="#E2E8F0" text-anchor="middle" font-family="Segoe UI, sans-serif">DEFENCE</text>

      <rect x="703" y="65" width="225" height="90" rx="8" fill="var(--surface-tint)" stroke="var(--hairline-strong)" stroke-width="2"/>
      <text x="815" y="108" font-size="26" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">30p</text>
      <text x="815" y="138" font-size="15" font-weight="800" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">CSS • TRANSFERS • SUBS</text>
    </svg>
    """
    body1 = f"""
    <div class="bb-top"><span>{esc(handle)}</span><span class="bb-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num bb-h1">{esc(c['title'])}</h1>
    <p class="bb-sub">{esc(c['subtitle'])}</p>
    <div class="bb-svg">{coin_svg}</div>
    <div class="bb-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .bb-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .bb-tg{color:var(--accent);letter-spacing:1.3px;}
    .bb-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .bb-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .bb-svg{flex:1;display:flex;align-items:center;}
    .bb-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Top-line numbers
    ht_r = "".join(f'<div class="ht2-r"><div class="display-num ht2-v" style="color:{i["col"]};">{esc(i["val"])}</div><div class="ht2-l">{esc(i["lbl"])}</div></div>' for i in ht["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(ht['eyebrow'], ht['title'])}<div class='ht2-g'>{ht_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ht2-g{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ht2-r{border-bottom:1.5px solid var(--hairline);padding:18px 0;}.ht2-r:last-child{border-bottom:none;}.ht2-v{font-size:74px;font-weight:900;line-height:0.95;margin-bottom:8px;}.ht2-l{font-size:24px;font-weight:600;color:var(--body);}"))

    # 3. 10x10 100-Paise Waffle Grid SVG
    colors = (
        ["var(--green)"] * 22
        + ["var(--accent)"] * 20
        + ["var(--ink)"] * 17
        + ["#475569"] * 11
        + ["#16A34A"] * 8
        + ["#94A3B8"] * 14
        + ["#EA580C"] * 6
        + ["#CBD5E1"] * 2
    )
    cells = ""
    for idx_sq, col in enumerate(colors):
        r, c_i = divmod(idx_sq, 10)
        x = 312 + c_i * 36
        y = 14 + r * 36
        cells += f'<rect x="{x}" y="{y}" width="29" height="29" rx="5" fill="{col}"/>'
    wf_svg = f"""
    <svg viewBox="0 0 968 395" width="968" height="395" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      {cells}
      <circle cx="34" cy="76" r="9" fill="var(--green)"/><text x="52" y="83" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">22p States’ Share</text>
      <circle cx="34" cy="128" r="9" fill="var(--accent)"/><text x="52" y="135" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">20p Interest Debt</text>
      <circle cx="34" cy="180" r="9" fill="var(--ink)"/><text x="52" y="187" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">17p Central Sch.</text>
      <circle cx="34" cy="232" r="9" fill="#475569"/><text x="52" y="239" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">11p Defence</text>
      <circle cx="718" cy="100" r="9" fill="#16A34A"/><text x="736" y="107" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">8p CSS Transfers</text>
      <circle cx="718" cy="152" r="9" fill="#94A3B8"/><text x="736" y="159" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">14p FC &amp; Other</text>
      <circle cx="718" cy="204" r="9" fill="#EA580C"/><text x="736" y="211" font-size="19" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">6p Subsidies</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(wf['eyebrow'], wf['title'])}<div class='wf-s'>{wf_svg}</div><p class='wf-n'>{esc(wf['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".wf-s{flex:1;display:flex;align-items:center;}.wf-n{border-top:2px solid var(--ink);padding-top:18px;font-size:23px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 4. Horizontal Ranked Allocation Bars
    ab_rows = "".join(f'<div class="ab4-r"><div class="ab4-h"><span>{esc(r["lbl"])}</span><span class="display-num" style="color:{r["col"]};">{r["p"]}p</span></div><div class="ab4-t"><div class="ab4-f" style="width:{int(r["p"]/24*100)}%;background:{r["col"]};"></div></div></div>' for r in ab["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(ab['eyebrow'], ab['title'])}<div class='ab4-l'>{ab_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ab4-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.ab4-h{display:flex;justify-content:space-between;align-items:baseline;font-size:23px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.ab4-t{height:15px;background:var(--surface-tint);border-radius:8px;overflow:hidden;}.ab4-f{height:100%;border-radius:8px;}"))

    # 5. Borrowing Slice & 8. Subsidy Trim Hero Slides
    for snum, obj, col, num_txt in [(5, bs, "var(--accent)", bs["stat"]), (8, st, "var(--green)", "6p")]:
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='hb-u'><div class='display-num hb-un' style='color:{col};'>{esc(num_txt)}</div><p class='hb-up'>{esc(obj['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".hb-u{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.hb-un{font-size:132px;font-weight:900;line-height:0.9;margin-bottom:24px;}.hb-up{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 6. Interest vs Defence Trade-off
    iq_body = f"""{header_block(iq['eyebrow'], iq['title'])}
    <div class="iq6">
      <div class="iq6-c"><div class="display-num iq6-v" style="color:{iq['left']['col']};">{esc(iq['left']['val'])}</div><div class="iq6-l">{esc(iq['left']['lbl'])}</div></div>
      <div class="iq6-d"></div>
      <div class="iq6-c"><div class="display-num iq6-v" style="color:{iq['right']['col']};">{esc(iq['right']['val'])}</div><div class="iq6-l">{esc(iq['right']['lbl'])}</div></div>
    </div>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=iq_body, footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".iq6{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:3px solid var(--ink);margin-top:18px;padding-top:46px;}.iq6-d{background:var(--hairline-strong);}.iq6-v{font-size:112px;font-weight:900;line-height:0.92;margin-bottom:20px;}.iq6-l{font-size:26px;font-weight:700;line-height:1.4;color:var(--body);}"))

    # 7 & 9. Two-point analytical blocks
    for snum, obj, col in [(7, cb, "var(--green)"), (9, dp, "var(--ink)")]:
        rows = "".join(f'<div class="dp-r"><div class="display-num dp-n" style="color:{col};">{esc(p["num"])}</div><div><div class="dp-t">{esc(p["t"])}</div><div class="dp-b">{esc(p["b"])}</div></div></div>' for p in obj["points"])
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='dp-l'>{rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".dp-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dp-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.dp-r:last-child{border-bottom:none;}.dp-n{font-size:60px;font-weight:900;line-height:0.95;}.dp-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.dp-b{font-size:25px;line-height:1.42;color:var(--body);}"))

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
        mode_name="Budget Breakdown",
        default_pptx_name="33_Budget_Breakdown_Template.pptx",
        preview_slug="33_budget_breakdown",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
