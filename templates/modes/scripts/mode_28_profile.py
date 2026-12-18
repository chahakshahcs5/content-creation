"""
Mode 28 — PROFILE (NPCI Institutional Spotlight: Real-Time Payments Engine)
Visually unique layout: Monogram emblem crest SVG on cover, 6-rail product inventory table,
volume bar progression (monthly ~25B+ txns), governance structure (Sec 8 non-profit), and global reach.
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
        "mode_label": "PROFILE",
        "footer_text": "INSTITUTIONAL PROFILE • NPCI",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "INSTITUTION PROFILE • INC. 2008",
        "title": "Inside NPCI: How One Non-Profit Built Half the World’s Real-Time Payments",
        "subtitle": "Most users only know UPI. Yet the National Payments Corporation of India also runs IMPS, RuPay, FASTag, Aadhaar Pay & BillPay under a single shared rail.",
        "hero_badge": "241.6B FY26 TXNS • ₹314L CR VALUE",
    },
    "vitals": {
        "eyebrow": "INSTITUTION VITALS",
        "title": "Who Owns, Governs & Funds NPCI?",
        "facts": [
            {"k": "LEGAL FORM", "v": "Section 8 Not-for-Profit Umbrella (backed by RBI + Indian Banks’ Association)"},
            {"k": "SHAREHOLDING", "v": "Consortium of major PSU, private, foreign, co-operative & regional banks + fintechs"},
            {"k": "INCENTIVE MODEL", "v": "Utility-first interoperability: charges fractional switch fees rather than maximizing merchant tax"},
        ],
    },
    "rails_matrix": {
        "eyebrow": "THE FULL RAIL SUITE",
        "title": "Six National Payment Rails Run by One Utility",
        "rails": [
            {"name": "UPI", "job": "Instant bank-to-bank QR & P2P transfers (700+ live banks)"},
            {"name": "RuPay", "job": "Domestic card scheme integrated with credit-on-UPI rails"},
            {"name": "NETC FASTag", "job": "Automated RFID highway toll clearing nationwide"},
            {"name": "IMPS & NACH", "job": "Real-time bank interchanges & automated SIP/salary mandates"},
            {"name": "AePS", "job": "Aadhaar micro-ATM cash withdrawal via local banking correspondents"},
            {"name": "Bharat BillPay", "job": "Standardized utility, gas, broadband & municipal bill clearing"},
        ],
    },
    "fy26_scale": {
        "eyebrow": "DECADE OF UPI (FY 2025–26)",
        "title": "24,162 Crore Annual Transactions Worth ₹314+ Lakh Crore",
        "stats": [
            {"val": "241.6B", "lbl": "Total UPI transactions in FY 2025–26 (~84–85% of India’s digital payment volume)", "col": "var(--green)"},
            {"val": "₹314L Cr+", "lbl": "Total annual settlement value flowing across 55.49 Cr users & 6.5 Cr merchants", "col": "var(--accent)"},
        ],
    },
    "peak_months": {
        "eyebrow": "MONTHLY VELOCITY",
        "title": "Regularly Clearing 24–25+ Billion Payments a Month",
        "note": "In Oct 2026 alone UPI hit 25.47 billion transactions (₹31.53L Cr), followed by 24.72B in Nov 2026—averaging ~824 million payments every single day.",
    },
    "global_share": {
        "eyebrow": "GLOBAL BENCHMARK",
        "title": "Nearly 49% of Global Real-Time Payment Volumes",
        "stat": "~49%",
        "body": "IMF and global payment audits place UPI as the world’s largest real-time payment network by transaction count—connecting over 700 banks while global cards still charge 1.5–3% merchant MDR.",
    },
    "design_secret": {
        "eyebrow": "WHY IT WORKED WHEN OTHER RAILS FAILED",
        "title": "Three Unorthodox Architectural Choices",
        "items": [
            {"num": "01", "t": "Push Payments Only", "b": "You authenticate from your phone to send money out—preventing pull fraud across millions of first-time users."},
            {"num": "02", "t": "Human-Readable Virtual IDs", "b": "Sharing name@bank beats typing 16-digit account + IFSC codes every time."},
            {"num": "03", "t": "Common Alias Directory", "b": "Apps compete on UX & rewards while settling seamlessly across all member banks."},
        ],
    },
    "vulnerabilities": {
        "eyebrow": "STRESS POINTS TO SOLVE NEXT",
        "title": "The Hidden Risks of Hyper-Concentration",
        "items": [
            {"num": "01", "t": "Zero-MDR Revenue Squeeze", "b": "Subsidy reliance to pay server & bank switching costs pushes continuous debate over merchant fees on large wallets."},
            {"num": "02", "t": "Two-App Duopoly Share", "b": "Two consumer apps still handle ~80%+ of UPI clicks despite cap attempts—creating market-concentration exposure."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "PROFILE WRAP-UP",
        "title": "Public Rail, Private Innovation",
        "takeaway": "NPCI proved an entire economy could bypass expensive proprietary card networks by treating real-time payment switching as shared national infrastructure.",
        "sources": [
            "Press Information Bureau (PIB): 10 Years of UPI & FY 2025–26 Performance Stats",
            "NPCI Product Statistics (Oct–Nov 2026 Monthly Clearing Volume & Value)",
        ],
        "cta": "Save this institutional breakdown of India’s digital payment backbone.",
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
    vt = data["vitals"]
    rm = data["rails_matrix"]
    f26 = data["fy26_scale"]
    pm = data["peak_months"]
    gs = data["global_share"]
    ds = data["design_secret"]
    vn = data["vulnerabilities"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with Monogram Crest SVG
    crest_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="484" cy="125" r="108" fill="var(--ink)" stroke="var(--accent)" stroke-width="5"/>
      <circle cx="484" cy="125" r="92" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="484" y="122" font-size="48" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">NPCI</text>
      <text x="484" y="162" font-size="18" font-weight="800" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">EST. 2008 • SEC 8 NON-PROFIT</text>
      <text x="150" y="110" font-size="20" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">700+ BANKS</text>
      <text x="150" y="142" font-size="18" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Interoperable Hub</text>
      <text x="818" y="110" font-size="20" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">~49% GLOBAL</text>
      <text x="818" y="142" font-size="18" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Real-Time Share</text>
    </svg>
    """
    body1 = f"""
    <div class="pr-top"><span>{esc(handle)}</span><span class="pr-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num pr-h1">{esc(c['title'])}</h1>
    <p class="pr-sub">{esc(c['subtitle'])}</p>
    <div class="pr-svg">{crest_svg}</div>
    <div class="pr-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .pr-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .pr-tg{color:var(--accent);letter-spacing:1.3px;}
    .pr-h1{font-size:58px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:16px;}
    .pr-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .pr-svg{flex:1;display:flex;align-items:center;}
    .pr-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Institution Vitals
    vt_r = "".join(f'<div class="vt-r"><div class="vt-k">{esc(f["k"])}</div><div class="vt-v">{esc(f["v"])}</div></div>' for f in vt["facts"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(vt['eyebrow'], vt['title'])}<div class='vt-l'>{vt_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".vt-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.vt-r{border-bottom:1.5px solid var(--hairline);padding:20px 0;}.vt-r:last-child{border-bottom:none;}.vt-k{font-size:20px;font-weight:900;letter-spacing:1.3px;color:var(--accent);margin-bottom:8px;}.vt-v{font-size:26px;font-weight:700;color:var(--ink-strong);line-height:1.4;}"))

    # 3. 6-Rail Matrix
    rm_r = "".join(f'<div class="rm3-r"><div class="rm3-n">{esc(r["name"])}</div><div class="rm3-j">{esc(r["job"])}</div></div>' for r in rm["rails"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(rm['eyebrow'], rm['title'])}<div class='rm3-l'>{rm_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rm3-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.rm3-r{display:grid;grid-template-columns:220px 1fr;gap:18px;align-items:baseline;border-bottom:1.5px solid var(--hairline);padding:12px 0;}.rm3-r:last-child{border-bottom:none;}.rm3-n{font-size:24px;font-weight:900;color:var(--green);}.rm3-j{font-size:22px;line-height:1.36;color:var(--body);}"))

    # 4. FY26 Hero Stats
    f_r = "".join(f'<div class="f4-r"><div class="display-num f4-v" style="color:{s["col"]};">{esc(s["val"])}</div><div class="f4-l">{esc(s["lbl"])}</div></div>' for s in f26["stats"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(f26['eyebrow'], f26['title'])}<div class='f4-l2'>{f_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".f4-l2{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.f4-r{border-bottom:1.5px solid var(--hairline);padding:20px 0;}.f4-r:last-child{border-bottom:none;}.f4-v{font-size:96px;font-weight:900;line-height:0.95;margin-bottom:12px;}.f4-l{font-size:26px;font-weight:600;color:var(--body);line-height:1.4;}"))

    # 5. Monthly Bars
    pm_svg = """
    <svg viewBox="0 0 968 330" width="968" height="330" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="110" y="106" width="160" height="174" rx="8" fill="var(--ink)"/>
      <text x="190" y="88" font-size="25" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">~20B AVG</text>
      <text x="190" y="310" font-size="18" font-weight="800" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">LATE 2025</text>

      <rect x="404" y="46" width="160" height="234" rx="8" fill="var(--accent)"/>
      <text x="484" y="30" font-size="25" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">25.47B PEAK</text>
      <text x="484" y="310" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">OCT 2026</text>

      <rect x="698" y="54" width="160" height="226" rx="8" fill="var(--green)"/>
      <text x="778" y="38" font-size="25" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">24.72B</text>
      <text x="778" y="310" font-size="18" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">NOV 2026</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(pm['eyebrow'], pm['title'])}<div class='pm-s'>{pm_svg}</div><p class='pm-n'>{esc(pm['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".pm-s{flex:1;display:flex;align-items:center;}.pm-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 6. Global 49% Spotlight
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(gs['eyebrow'], gs['title'])}<div class='gs6'><div class='display-num gs6-s'>{esc(gs['stat'])}</div><p class='gs6-p'>{esc(gs['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".gs6{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.gs6-s{font-size:136px;font-weight:900;color:var(--green);line-height:0.9;margin-bottom:24px;}.gs6-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 7 & 8. Design Choices & Vulnerabilities
    for snum, obj, col in [(7, ds, "var(--green)"), (8, vn, "var(--accent)")]:
        rows = "".join(f'<div class="l3-r"><div class="display-num l3-n" style="color:{col};">{esc(it["num"])}</div><div><div class="l3-t">{esc(it["t"])}</div><div class="l3-b">{esc(it["b"])}</div></div></div>' for it in obj["items"])
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='l3-l'>{rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".l3-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.l3-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:20px 0;}.l3-r:last-child{border-bottom:none;}.l3-n{font-size:58px;font-weight:900;line-height:0.95;}.l3-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.l3-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Cross-Border Next Chapter
    nx_body = f"""{header_block('NEXT CHAPTER • GLOBAL RAILS', 'From Local QR Codes to Cross-Border Acceptance')}
    <div class="nx9"><div class="display-num nx9-s">UPI → GLOBAL</div><p class="nx9-p">Through NIPL partnerships across UAE, Singapore, France, Sri Lanka, Mauritius &amp; Nepal, India’s domestic real-time QR architecture is turning into an international travel &amp; remittance corridor.</p></div>"""
    nx_css = editorial_head_css(47) + ".nx9{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.nx9-s{font-size:88px;font-weight:900;color:var(--accent);line-height:0.95;margin-bottom:24px;}.nx9-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=nx_body, footer_text=m["footer_text"], extra_css=nx_css))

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
        mode_name="Profile",
        default_pptx_name="28_Profile_Template.pptx",
        preview_slug="28_profile",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
