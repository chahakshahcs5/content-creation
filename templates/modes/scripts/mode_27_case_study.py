"""
Mode 27 — CASE STUDY (ONDC: Turning Closed E-Commerce Apps Into an Open Protocol)
Visually unique layout: Case Study dossier header, Walled Garden vs Open Protocol SVG architecture,
cumulative scale metrics (500M+ txns / 1,000+ cities), kirana digitization (DigiDukaan), and lessons learned.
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
        "mode_label": "CASE STUDY",
        "footer_text": "REAL EXECUTION STUDY • CASE STUDY",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "DPI CASE STUDY • ONDC / DPIIT",
        "title": "How ONDC Unbundled Platform E-Commerce",
        "subtitle": "From a zero-commission protocol idea to 500M+ cumulative transactions across 1,000+ cities—what worked, what strained, and what global builders copied.",
        "hero_badge": "500M+ TXNS • 5L+ SELLERS • 1,000+ CITIES",
    },
    "problem": {
        "eyebrow": "CASE CHAPTER 01 • THE STARTING PROBLEM",
        "title": "Why Small Kiranas & New Apps Couldn’t Break Walled Gardens",
        "body": "Two mega-marketplaces trapped buyers and sellers inside closed silos: small merchants paid 20–30% commissions while losing ownership of repeat customer data.",
    },
    "architecture": {
        "eyebrow": "CASE CHAPTER 02 • ARCHITECTURAL BET",
        "title": "Walled App vs. Beckn Open Protocol Rail",
        "note": "Instead of building another government shopping app, ONDC built a neutral matching protocol: any buyer app (Paytm, Ola, PinCode) can buy from any seller node.",
    },
    "scale_metrics": {
        "eyebrow": "CASE CHAPTER 03 • MILESTONE SCALE (2026)",
        "title": "Crossed 500 Million Cumulative Orders by Mid-2026",
        "stats": [
            {"val": "500M+", "lbl": "Cumulative transactions crossed by July 2026 (218M in FY26 alone)", "col": "var(--green)"},
            {"val": "5L+", "lbl": "Active sellers & service providers across retail, food, mobility & logistics", "col": "var(--accent)"},
            {"val": "1,000+", "lbl": "Cities and towns live nationwide across multi-category hubs", "col": "var(--ink)"},
        ],
    },
    "execution_chapters": [
        {
            "num": "01",
            "title": "Mobility & Metro Ticketing Ignited Daily Repeat Habit",
            "body": "Namma Yatri, Kochi Metro, and Chennai transit tickets drove high-frequency daily transaction volume early—stress-testing the matching engine at rush hour.",
            "lesson": "High-frequency utility builds protocol reliability before discretionary retail scales.",
        },
        {
            "num": "02",
            "title": "DigiDukaan Pulled 21,000+ Kiranas Into B2B Re-Stocking",
            "body": "Linking 21,000+ neighborhood kiranas directly with 450+ FMCG brands across urban pilots unlocked margin transparency without forcing shopkeepers onto one corporate app.",
            "lesson": "B2B wholesale discovery is often stickier than subsidized B2C food coupons.",
        },
    ],
    "friction": {
        "eyebrow": "CASE CHAPTER 04 • WHERE EXECUTION BROKE FIRST",
        "title": "Subsidy Hangovers & Multi-Party Return Disputes",
        "points": [
            {"num": "01", "t": "Early Coupon Traffic Dropped When Discounts Ended", "b": "Food & grocery orders spiked on ₹50–₹100 network incentives, proving organic unsubsidized convenience takes longer to build."},
            {"num": "02", "t": "3-Party Customer Support Complexity", "b": "When a buyer app, seller app & 3rd-party rider split one order, issuing instant refunds without finger-pointing required strict IGM grievance rules."},
        ],
    },
    "playbook": {
        "eyebrow": "REPLICABLE LESSONS",
        "title": "Three Rules for Unbundling Any Monopolized Market",
        "rules": [
            {"num": "01", "t": "Protocol, Not Platform", "b": "Public infrastructure must set open messaging standards—never compete as a consumer frontend."},
            {"num": "02", "t": "Separate Discovery From Fulfillment", "b": "Let hyperlocal logistics startups specialize on delivery while regional seller apps onboard merchants."},
            {"num": "03", "t": "Standardize Grievance SLAs First", "b": "Consumer trust hinges more on a painless refund when things go wrong than saving ₹10 on delivery."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "CASE STUDY WRAP-UP",
        "title": "Open Networks Trade Control for Ecosystem Reach",
        "takeaway": "ONDC didn’t replace private shopping giants overnight—it eliminated their exclusive lock-in by giving 5L+ sellers and 21,000+ kiranas a portable digital storefront.",
        "sources": [
            "DPIIT & Press Information Bureau (PIB) ONDC Milestone Releases (2025–2026)",
            "ONDC Annual Network Highlights & DigiDukaan B2B Progress",
        ],
        "cta": "Save this architecture case study on unbundling platform monopolies.",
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
    pb = data["problem"]
    ar = data["architecture"]
    sm = data["scale_metrics"]
    ex = data["execution_chapters"]
    fr = data["friction"]
    pl = data["playbook"]
    extra = data.get("extra_slides", [])
    total = 8 + len(ex) + len(extra)
    slides: List[str] = []

    # 1. Cover with Protocol Hub SVG
    proto_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="30" y="34" width="230" height="60" rx="10" fill="var(--ink)"/>
      <text x="145" y="71" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">BUYER APPS</text>
      <rect x="30" y="154" width="230" height="60" rx="10" fill="var(--ink)"/>
      <text x="145" y="191" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">FINTECH / TRANSIT</text>

      <rect x="364" y="84" width="240" height="84" rx="14" fill="var(--green)"/>
      <text x="484" y="122" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">ONDC PROTOCOL</text>
      <text x="484" y="148" font-size="17" font-weight="800" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">INTEROPERABLE RAIL</text>

      <rect x="708" y="34" width="230" height="60" rx="10" fill="var(--accent)"/>
      <text x="823" y="71" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">5L+ SELLERS</text>
      <rect x="708" y="154" width="230" height="60" rx="10" fill="var(--accent)"/>
      <text x="823" y="191" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">LOGISTICS GRID</text>

      <line x1="264" y1="64" x2="360" y2="112" stroke="var(--ink)" stroke-width="4"/>
      <line x1="264" y1="184" x2="360" y2="140" stroke="var(--ink)" stroke-width="4"/>
      <line x1="608" y1="112" x2="704" y2="64" stroke="var(--accent)" stroke-width="4"/>
      <line x1="608" y1="140" x2="704" y2="184" stroke="var(--accent)" stroke-width="4"/>
    </svg>
    """
    body1 = f"""
    <div class="cs-top"><span>{esc(handle)}</span><span class="cs-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num cs-h1">{esc(c['title'])}</h1>
    <p class="cs-sub">{esc(c['subtitle'])}</p>
    <div class="cs-svg">{proto_svg}</div>
    <div class="cs-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .cs-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .cs-tg{color:var(--accent);letter-spacing:1.3px;}
    .cs-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .cs-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .cs-svg{flex:1;display:flex;align-items:center;}
    .cs-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Starting Problem
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(pb['eyebrow'], pb['title'])}<div class='pb2'><div class='display-num pb2-s'>20–30%</div><p class='pb2-p'>{esc(pb['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".pb2{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.pb2-s{font-size:112px;font-weight:900;color:var(--accent);line-height:0.95;margin-bottom:24px;}.pb2-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 3. Walled vs Open Architecture Diagram
    arch_svg = """
    <svg viewBox="0 0 968 320" width="968" height="320" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="230" y="34" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">SILO PLATFORM MODEL</text>
      <rect x="60" y="54" width="340" height="230" rx="14" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="7 6"/>
      <text x="230" y="135" font-size="23" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">1 APP OWNS ALL</text>
      <text x="230" y="175" font-size="20" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Listings • Search • Logistics</text>
      <text x="230" y="212" font-size="20" font-weight="700" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">High Lock-In &amp; Commission</text>

      <text x="738" y="34" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">UNBUNDLED PROTOCOL</text>
      <rect x="568" y="54" width="340" height="68" rx="10" fill="var(--ink)"/>
      <text x="738" y="96" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">CHOICE OF BUYER APPS</text>
      <rect x="568" y="138" width="340" height="62" rx="10" fill="var(--green)"/>
      <text x="738" y="176" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">BECKN / ONDC RAILS</text>
      <rect x="568" y="216" width="340" height="68" rx="10" fill="var(--accent)"/>
      <text x="738" y="258" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">PORTABLE SELLER APPS</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(ar['eyebrow'], ar['title'])}<div class='ar-s'>{arch_svg}</div><p class='ar-n'>{esc(ar['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".ar-s{flex:1;display:flex;align-items:center;}.ar-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 4. Scale Numbers
    sm_r = "".join(f'<div class="sm-r"><div class="display-num sm-v" style="color:{st["col"]};">{esc(st["val"])}</div><div class="sm-l">{esc(st["lbl"])}</div></div>' for st in sm["stats"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(sm['eyebrow'], sm['title'])}<div class='sm-g'>{sm_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sm-g{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.sm-r{border-bottom:1.5px solid var(--hairline);padding:18px 0;}.sm-r:last-child{border-bottom:none;}.sm-v{font-size:74px;font-weight:900;line-height:0.95;margin-bottom:8px;}.sm-l{font-size:24px;font-weight:600;color:var(--body);line-height:1.38;}"))

    # 5-6. Execution Chapters
    for idx, ch in enumerate(ex, start=5):
        ebody = f"""
        <div class="ex-h"><span class="display-num ex-n">{esc(ch['num'])}</span><span class="ex-tag">EXECUTION CHAPTER</span></div>
        <h2 class="ex-hd">{esc(ch['title'])}</h2>
        <div class="ex-mid"><p class="ex-b">{esc(ch['body'])}</p></div>
        <div class="ex-ls"><span>KEY LESSON:</span> {esc(ch['lesson'])}</div>
        """
        ecss = """
        .ex-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:26px;}
        .ex-n{font-size:72px;font-weight:900;color:var(--green);line-height:0.9;}
        .ex-tag{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--accent);}
        .ex-hd{font-size:44px;font-weight:900;line-height:1.12;color:var(--ink-strong);margin-bottom:22px;}
        .ex-mid{flex:1;display:flex;align-items:center;}
        .ex-b{font-size:29px;line-height:1.45;color:var(--body);}
        .ex-ls{border-left:6px solid var(--green);padding-left:22px;font-size:24px;line-height:1.4;color:var(--ink-strong);font-weight:600;}
        .ex-ls span{font-weight:900;color:var(--green);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=ebody, footer_text=m["footer_text"], extra_css=ecss))

    # 7. Where Friction Hit
    s_fr = 5 + len(ex)
    fr_r = "".join(f'<div class="fr-r"><div class="display-num fr-n">{esc(p["num"])}</div><div><div class="fr-t">{esc(p["t"])}</div><div class="fr-b">{esc(p["b"])}</div></div></div>' for p in fr["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_fr, total_slides=total, body_html=f"{header_block(fr['eyebrow'], fr['title'])}<div class='fr-l'>{fr_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".fr-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.fr-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.fr-r:last-child{border-bottom:none;}.fr-n{font-size:60px;font-weight:900;color:var(--accent);line-height:0.95;}.fr-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.fr-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 8. Playbook
    s_pl = s_fr + 1
    pl_r = "".join(f'<div class="pl8-r"><div class="display-num pl8-n">{esc(r["num"])}</div><div><div class="pl8-t">{esc(r["t"])}</div><div class="pl8-b">{esc(r["b"])}</div></div></div>' for r in pl["rules"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_pl, total_slides=total, body_html=f"{header_block(pl['eyebrow'], pl['title'])}<div class='pl8-l'>{pl_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".pl8-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.pl8-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.pl8-r:last-child{border-bottom:none;}.pl8-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.pl8-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.pl8-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Wait: slide 9 is Closing if total=7+2=9! Wait: MIN_CAROUSEL_SLIDES = 10!!
    # Let's add a 10th slide ("WHAT IT BUILT NEXT: QUICK GLOBAL REPLICATION" or make scale slide split into 2 or extra execution slide 3)!
    # Checking total formula: 1(cover) + 1(problem) + 1(arch) + 1(scale) + 2(ex) + 1(friction) + 1(playbook) + 1(closing) = 9!!
    # THANK GOODNESS I CHECKED! Let's add a dedicated Slide 9: Global Precedent & Next Phase!
    s_gl = s_pl + 1
    gl_body = f"""{header_block('GLOBAL PRECEDENT', 'Can Open Commerce Export Like UPI?')}
    <div class="gl9"><div class="display-num gl9-s">BECKN</div><p class="gl9-p">Open protocols built for ONDC and Namma Yatri are already sparking open mobility, energy-grid &amp; agriculture pilots overseas—mirroring India’s UPI &amp; Aadhaar global DPI playbook.</p></div>"""
    gl_css = editorial_head_css(47) + ".gl9{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.gl9-s{font-size:108px;font-weight:900;color:var(--green);line-height:0.95;margin-bottom:24px;}.gl9-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_gl, total_slides=total, body_html=gl_body, footer_text=m["footer_text"], extra_css=gl_css))

    for idx, spec in enumerate(extra, start=s_gl + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Case Study",
        default_pptx_name="27_Case_Study_Template.pptx",
        preview_slug="27_case_study",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
