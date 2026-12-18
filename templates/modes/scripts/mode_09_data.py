"""Data Mode Carousel Builder (10-Slide Pure Data Visualization Gallery Deck).

Visual Signature: Financial Times / Our World in Data aesthetic — every slide centers on a
distinct SVG data chart (area curve, stacked volume/value bars, daily scale waffle, ticket
size breakdown, merchant share ring, and peer comparison).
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
        "mode_label": "DATA",
        "issue_code": "CHARTS 09",
        "footer_text": "NUMBERS AS ARGUMENT  ·  DATA",
        "closing_footer_text": "SAVE  ·  SHARE  ·  CITE DATA",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "NPCI · 10 YEARS OF UPI",
        "title": "India’s Real-Time Payments Explosion in 8 Charts",
        "subtitle": "24,162 crore transactions and ₹314 lakh crore cleared in FY26 alone — tracked visually.",
        "points": [24, 48, 86, 134, 198, 241],
        "labels": ["FY21", "FY22", "FY23", "FY24", "FY25", "FY26"],
    },
    "annual": {
        "eyebrow": "FY 2025–26 TOTALS",
        "title": "Two Headline Totals Behind India’s Digital Rail",
        "volume": {"num": "24,162 Cr", "sub": "Annual transactions (241.62 billion)"},
        "value": {"num": "₹314L Cr", "sub": "Annual value processed (~$3.7+ trillion)"},
    },
    "monthly": {
        "eyebrow": "MONTHLY VELOCITY",
        "title": "Crossing 25 Billion Transactions in a Single Month",
        "subtitle": "Monthly UPI volume scaled from ~20B+ toward 24.7B–25.4B peaks in late 2026.",
        "bars": [
            {"m": "2023 Avg", "val": 9.8, "disp": "~9.8B/mo"},
            {"m": "2024 Avg", "val": 14.5, "disp": "~14.5B/mo"},
            {"m": "2025 Avg", "val": 18.8, "disp": "~18.8B/mo"},
            {"m": "Late 2026 Peak", "val": 25.4, "disp": "25.4B/mo"},
        ],
    },
    "daily": {
        "eyebrow": "EVERY 24 HOURS",
        "title": "820+ Million Daily Swipes & Scans",
        "hero": "820M+ / DAY",
        "sub": "Roughly ~9,500 real-time settlements firing every single second across India.",
        "note": "Monthly value routinely ranges between ₹29 lakh crore and ₹31+ lakh crore.",
    },
    "share": {
        "eyebrow": "COMPOSITION SHIFT",
        "title": "From Friend-to-Friend Transfers to Kirana Checkouts",
        "p2m_pct": 62,
        "p2p_pct": 38,
        "p2m_note": "Merchant QR payments (P2M) now dominate transaction counts via tiny-ticket daily buys.",
        "p2p_note": "Peer-to-peer transfers still carry larger average ticket sizes.",
    },
    "ticket": {
        "eyebrow": "AVERAGE TICKET PHYSICS",
        "title": "Why Transaction Count Grew Faster Than Average Size",
        "insight": "Small-ticket chai, auto, and grocery QR scans pulled average transaction size down toward ~₹1,300 while total volume exploded.",
        "rows": [
            {"band": "Under ₹500 (Micro QR & UPI Lite)", "share": "High Volume Core"},
            {"band": "₹500 – ₹2,000 (Daily Retail & Fuel)", "share": "Mass Merchant Layer"},
            {"band": "₹2,000+ (Bills, Travel & P2P)", "share": "High-Value Share"},
        ],
    },
    "rails": {
        "eyebrow": "ECOSYSTEM CONTEXT",
        "title": "UPI vs. Traditional Card & Cash Rails",
        "items": [
            {"name": "Zero MDR on Basic UPI", "desc": "Removed card-machine barriers for millions of street vendors & rural shops."},
            {"name": "Interoperable QR Standard", "desc": "One Bharat/NPCI QR works across PhonePe, GPay, Paytm, BHIM & bank apps."},
            {"name": "Credit-on-UPI & AutoPay", "desc": "RuPay Credit Cards & recurring mandates expanded UPI beyond savings accounts."},
        ],
    },
    "global": {
        "eyebrow": "GLOBAL STANDING",
        "title": "Cross-Border Reach & Global Benchmark",
        "body": "Celebrating 10 years of NPCI’s rail, UPI now anchors India’s real-time payment leadership worldwide and links across partner countries in Asia, Europe & the Gulf.",
        "stats": [
            {"n": "10 Yrs", "l": "UPI Milestone Decade"},
            {"n": "#1", "l": "Real-Time Volume Globally"},
        ],
    },
    "takeaways": {
        "eyebrow": "CHART SUMMARY",
        "title": "Three Structural Signals in the Data",
        "points": [
            {"num": "01", "title": "Scale Is Habitual", "body": "24,162 Cr annual txns mean UPI is daily utility infrastructure, not novelty."},
            {"num": "02", "title": "Small Merchants Drive Frequency", "body": "Micro-payments keep volume climbing past 25B/month peaks."},
            {"num": "03", "title": "Next Frontier: Credit & Offline", "body": "UPI Lite & Credit Line on UPI unlock remaining cash pockets."},
        ],
    },
    "closing": {
        "eyebrow": "DATA METHODOLOGY & SOURCES",
        "title": "Real-Time Scale, Verified Monthly",
        "takeaway": "With 24,162 crore annual transactions worth ₹314+ lakh crore, UPI has transformed micro-commerce into real-time digital data.",
        "sources": [
            "National Payments Corporation of India (NPCI) — Monthly Product Statistics (2025–26)",
            "Press Information Bureau (PIB) — 10 Years of UPI Annual FY26 Milestones",
        ],
        "cta": "Save these charts · Share with fintech & macro watchers",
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
    pts = c["points"]
    lbls = c["labels"]
    max_v = max(pts)
    coords = []
    for i, v in enumerate(pts):
        x = 60 + i * 168
        y = 300 - int(220 * v / max_v)
        coords.append((x, y, v, lbls[i]))
    poly_pts = " ".join(f"{x},{y}" for x, y, _, _ in coords)
    area_pts = f"60,320 {poly_pts} {coords[-1][0]},320"
    dots_svg = "".join(
        f'<circle cx="{x}" cy="{y}" r="9" fill="var(--accent)" stroke="var(--canvas-fallback)" stroke-width="3"/>'
        f'<text x="{x}" y="{y - 18}" font-size="20" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{v}B</text>'
        f'<text x="{x}" y="356" font-size="20" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(lb)}</text>'
        for x, y, v, lb in coords
    )
    area_svg = f"""
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="40" y1="320" x2="928" y2="320" stroke="var(--hairline-strong)" stroke-width="2"/>
      <polygon points="{area_pts}" fill="var(--accent-soft)"/>
      <polyline points="{poly_pts}" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      {dots_svg}
    </svg>
    """
    body1 = f"""
    <div class="dt-top"><span>{esc(handle)}</span><span class="dt-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num dt-h1">{esc(c['title'])}</h1>
    <p class="dt-sub">{esc(c['subtitle'])}</p>
    <div class="dt-svg">{area_svg}</div>
    """
    css1 = """
    .dt-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .dt-tg{color:var(--accent);letter-spacing:1.4px;}
    .dt-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .dt-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:18px;}
    .dt-svg{flex:1;display:flex;align-items:center;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Annual Headline Split
    an = data["annual"]
    body2 = f"""
    {header_block(an['eyebrow'], an['title'])}
    <div class="an2-grid">
      <div class="an2-b"><div class="an2-t">VOLUME</div><div class="display-num an2-n" style="color:var(--accent);">{esc(an['volume']['num'])}</div><div class="an2-s">{esc(an['volume']['sub'])}</div></div>
      <div class="an2-b"><div class="an2-t" style="color:var(--green);">VALUE</div><div class="display-num an2-n" style="color:var(--green);">{esc(an['value']['num'])}</div><div class="an2-s">{esc(an['value']['sub'])}</div></div>
    </div>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".an2-grid{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.an2-b{border-bottom:1.5px solid var(--hairline);padding:32px 0;}.an2-b:last-child{border-bottom:none;}.an2-t{font-size:20px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.an2-n{font-size:94px;font-weight:900;line-height:0.95;margin-bottom:12px;}.an2-s{font-size:25px;color:var(--body);font-weight:600;}"))

    # 3. Monthly Column Bar Chart
    mo = data["monthly"]
    cols_svg = ""
    for i, b in enumerate(mo["bars"]):
        x = 60 + i * 225
        h = int(380 * b["val"] / 28.0)
        y = 430 - h
        col = "var(--accent)" if i == len(mo["bars"]) - 1 else "var(--ink)"
        cols_svg += f"""
        <rect x="{x}" y="{y}" width="130" height="{h}" rx="12" fill="{col}"/>
        <text x="{x + 65}" y="{y - 16}" font-size="23" font-weight="900" fill="{col}" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b['disp'])}</text>
        <text x="{x + 65}" y="472" font-size="21" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(b['m'])}</text>
        """
    bar_svg = f'<svg viewBox="0 0 968 500" width="968" height="500" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;"><line x1="20" y1="430" x2="948" y2="430" stroke="var(--hairline-strong)" stroke-width="2"/>{cols_svg}</svg>'
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(mo['eyebrow'], mo['title'], mo['subtitle'])}<div class='mo-c'>{bar_svg}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".mo-c{flex:1;display:flex;align-items:center;}"))

    # 4. Daily Pulse
    dy = data["daily"]
    pulse_svg = """
    <svg viewBox="0 0 968 220" width="968" height="220" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <polyline points="0,120 140,120 190,45 235,195 280,120 420,120 465,30 510,200 555,120 710,120 755,55 800,185 845,120 968,120"
        fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(dy['eyebrow'], dy['title'])}<div class='dy-h display-num'>{esc(dy['hero'])}</div><p class='dy-s'>{esc(dy['sub'])}</p><div class='dy-p'>{pulse_svg}</div><div class='dy-n'>{esc(dy['note'])}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dy-h{font-size:96px;font-weight:900;color:var(--accent);line-height:0.95;margin:18px 0 12px;}.dy-s{font-size:27px;font-weight:600;color:var(--ink-strong);line-height:1.36;}.dy-p{flex:1;display:flex;align-items:center;}.dy-n{border-top:2px solid var(--hairline-strong);padding-top:16px;font-size:22px;font-weight:700;color:var(--body);}"))

    # 5. Donut Share
    sh = data["share"]
    r = 148
    circ = 2 * 3.14159265 * r
    dash = circ * (sh["p2m_pct"] / 100.0)
    donut_svg = f"""
    <svg viewBox="0 0 420 420" width="420" height="420" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
      <circle cx="210" cy="210" r="{r}" fill="none" stroke="var(--ink)" stroke-width="48"/>
      <circle cx="210" cy="210" r="{r}" fill="none" stroke="var(--accent)" stroke-width="48" stroke-dasharray="{dash:.1f} {circ:.1f}" transform="rotate(-90 210 210)"/>
      <text x="210" y="204" font-size="64" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{sh['p2m_pct']}%</text>
      <text x="210" y="242" font-size="22" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">MERCHANT (P2M)</text>
    </svg>
    """
    body5 = f"""
    {header_block(sh['eyebrow'], sh['title'])}
    <div class="sh-svg">{donut_svg}</div>
    <div class="sh-leg">
      <div class="sh-item"><span class="sh-dot" style="background:var(--accent);"></span><div><strong>P2M Merchant ({sh['p2m_pct']}%)</strong> — {esc(sh['p2m_note'])}</div></div>
      <div class="sh-item"><span class="sh-dot" style="background:var(--ink);"></span><div><strong>P2P Peer ({sh['p2p_pct']}%)</strong> — {esc(sh['p2p_note'])}</div></div>
    </div>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=body5, footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".sh-svg{margin:10px 0;}.sh-leg{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);padding-top:16px;}.sh-item{display:flex;gap:14px;align-items:flex-start;font-size:22px;line-height:1.38;color:var(--body);}.sh-dot{width:18px;height:18px;border-radius:4px;margin-top:6px;flex-shrink:0;}"))

    # 6. Ticket Size Tiers
    tk = data["ticket"]
    tk_rows = "".join(f'<div class="tk6-r"><div class="tk6-b">{esc(r["band"])}</div><div class="tk6-s">{esc(r["share"])}</div></div>' for r in tk["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(tk['eyebrow'], tk['title'])}<p class='tk6-in serif-accent'>“{esc(tk['insight'])}”</p><div class='tk6-l'>{tk_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".tk6-in{font-size:28px;line-height:1.4;color:var(--ink);border-left:5px solid var(--accent);padding-left:20px;margin:18px 0 28px;}.tk6-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);}.tk6-r{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.tk6-b{font-size:25px;font-weight:800;color:var(--ink-strong);}.tk6-s{font-size:22px;font-weight:900;color:var(--green);}"))

    # 7. Why UPI Beat Cash
    rl = data["rails"]
    rl_rows = "".join(f'<div class="rl7-r"><div class="rl7-n">{esc(x["name"])}</div><div class="rl7-d">{esc(x["desc"])}</div></div>' for x in rl["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(rl['eyebrow'], rl['title'])}<div class='rl7-l'>{rl_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".rl7-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rl7-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.rl7-r:last-child{border-bottom:none;}.rl7-n{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.rl7-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. Global Standing
    gl = data["global"]
    g_st = "".join(f'<div class="gl8-b"><div class="display-num gl8-n">{esc(s["n"])}</div><div class="gl8-l">{esc(s["l"])}</div></div>' for s in gl["stats"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(gl['eyebrow'], gl['title'])}<p class='gl8-p'>{esc(gl['body'])}</p><div class='gl8-g'>{g_st}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".gl8-p{font-size:28px;line-height:1.42;color:var(--ink-strong);margin:20px 0 32px;border-top:2px solid var(--ink);padding-top:26px;}.gl8-g{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center;border-top:2px solid var(--hairline-strong);}.gl8-n{font-size:88px;font-weight:900;color:var(--accent);line-height:0.95;margin-bottom:10px;}.gl8-l{font-size:25px;font-weight:800;color:var(--ink);}"))

    # 9. Takeaways
    tkw = data["takeaways"]
    tk_list = "".join(f'<div class="tw-r"><div class="display-num tw-n">{esc(p["num"])}</div><div><div class="tw-t">{esc(p["title"])}</div><div class="tw-b">{esc(p["body"])}</div></div></div>' for p in tkw["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(tkw['eyebrow'], tkw['title'])}<div class='tw-l'>{tk_list}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".tw-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.tw-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.tw-r:last-child{border-bottom:none;}.tw-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.tw-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.tw-b{font-size:23px;line-height:1.4;color:var(--body);}"))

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
        mode_name="Data",
        default_pptx_name="09_Data_Template.pptx",
        preview_slug="09_data",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
