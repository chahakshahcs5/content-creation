"""What Is This? Mode Carousel Builder (10-Slide Encyclopedia Field-Plate Deck).

Visual Signature: Dictionary masthead, concentric specimen rings, "Not This vs. Actually This"
boundary splits, architectural cross-sections, and radial data-pipe anatomy.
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
    run_mode_cli,
    svg_icon,
    wrap_slide_html,
)

DEFAULT_TEMPLATE_DATA: Dict[str, Any] = {
    "meta": {
        "mode_label": "WHAT IS THIS?",
        "issue_code": "FIELD PLATE 02",
        "footer_text": "SWIPE TO DISSECT  ·  WHAT IS THIS?",
        "closing_footer_text": "SAVE  ·  SHARE  ·  EXPLORE",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "pronunciation": "U·L·I  [yoo-el-eye] · public infrastructure",
        "title": "Unified Lending Interface",
        "subtitle": "RBI’s plug-and-play credit highway that lets small farmers and MSMEs get loans using digital land, milk, and tax records instead of paperwork.",
        "nodes": ["Land Records", "Dairy Data", "Credit Bureaus", "GST & PAN"],
        "center_tag": "RBIH API HUB",
        "bottom_fact": "₹27,000+ Cr facilitated in early rollouts · Built by Reserve Bank Innovation Hub",
    },
    "definition": {
        "eyebrow": "THE 10-SECOND DEFINITION",
        "title": "Think of ULI as a Universal Adapter for Loan Data",
        "quote": "Unified Lending Interface (ULI) is an open API platform by the Reserve Bank of India that stitches together scattered citizen records—with consent—so lenders can approve rural and MSME credit in minutes.",
        "pillars": [
            {"code": "01", "label": "Plug & Play", "text": "One standardized API replaces dozens of separate state & private integrations."},
            {"code": "02", "label": "Consent-Led", "text": "Data moves only after borrower approval across digital identity rails."},
            {"code": "03", "label": "Small-Ticket Focus", "text": "Built specifically to unlock credit for farmers, dairy co-ops & micro-firms."},
        ],
    },
    "boundaries": {
        "eyebrow": "CLEAR THE CONFUSION",
        "title": "What ULI Is NOT — And What It Actually Is",
        "not_items": [
            {"title": "NOT a Bank or Lender", "body": "ULI does not lend RBI money or set loan interest rates."},
            {"title": "NOT a Consumer App", "body": "You won’t download a ‘ULI app’—it runs silently inside your bank’s loan screen."},
            {"title": "NOT Replacing Account Aggregator", "body": "It complements AA by pulling non-bank registries like land & dairy logs."},
        ],
        "is_items": [
            {"title": "A Standardized API Switch", "body": "Like UPI for payments, ULI defines common technical rails for credit underwriting."},
            {"title": "A Multi-Source Data Aggregator", "body": "Connects state governments, satellite records, milk federations & credit bureaus."},
            {"title": "A Friction-Killer for Rural India", "body": "Turns informal rural production into machine-verifiable creditworthiness."},
        ],
    },
    "layers": {
        "eyebrow": "STRUCTURAL ANATOMY",
        "title": "The 3 Concentric Layers Inside ULI",
        "subtitle": "How raw public registries transform into an instant loan sanction.",
        "rings": [
            {"tag": "CORE LAYER", "title": "Identity & Consent", "body": "Aadhaar eKYC, PAN verification & digital borrower sign-off lock permission first."},
            {"tag": "MIDDLE LAYER", "title": "Standardized RBIH APIs", "body": "Translates incompatible state databases into one clean, uniform lender feed."},
            {"tag": "OUTER LAYER", "title": "Banks, NBFCs & State Portals", "body": "Dozens of lenders connect directly to state land registries, co-ops & MoRTH."},
        ],
    },
    "pipes": {
        "eyebrow": "WHAT PLUGS INTO IT",
        "title": "Five Unexpected Data Pipes Powering ULI",
        "subtitle": "ULI looks far beyond traditional salary slips to judge repayment ability.",
        "spokes": [
            {"num": "01", "name": "State Land Records", "detail": "Verifies agricultural plot ownership digitally without patwari office visits.", "icon": "compass"},
            {"num": "02", "name": "Dairy Pouring Logs", "detail": "Integrates milk-society records (like Aavin TN & Kamdhenu HP) as cashflow proof.", "icon": "activity"},
            {"num": "03", "name": "4 Credit Bureaus", "detail": "Connects CIBIL, Experian, Equifax & CRIF High Mark in a single fetch.", "icon": "chart"},
            {"num": "04", "name": "MoRTH Vehicle RC", "detail": "Powers fully digital Vehicle Hypothecation Termination upon loan closure.", "icon": "truck"},
            {"num": "05", "name": "Property & Satellite", "detail": "Supports automated valuation & agricultural crop-pattern checks.", "icon": "satellite"},
        ],
    },
    "walkthrough": {
        "eyebrow": "IN REAL LIFE",
        "title": "How a Dairy Farmer Gets Credit Without Collateral",
        "subtitle": "Trace how ULI turns daily milk-pouring receipts into formal bank finance.",
        "steps": [
            {"step": "STEP 01", "title": "Farmer Applies at Bank", "body": "Requests ₹1.5L dairy expansion loan using Aadhaar + phone number."},
            {"step": "STEP 02", "title": "ULI Pulls Milk Logs", "body": "API fetches 12 months of verified pouring records from the state dairy federation."},
            {"step": "STEP 03", "title": "Instant Risk Check", "body": "Bank matches steady milk income with bureau score in seconds."},
            {"step": "STEP 04", "title": "Direct Disbursal", "body": "Funds hit bank account without physical certificates or middlemen."},
        ],
        "metric": "Minutes instead of 3–4 weeks of rural branch paperwork",
    },
    "traction": {
        "eyebrow": "REAL TRACTION",
        "title": "Built on the Public Tech Platform Pilot",
        "hero_stat": "₹27,000+ CRORE",
        "hero_sub": "Cumulative loans facilitated across early pilot waves before national scale-up",
        "bars": [
            {"label": "Major Credit Bureaus Integrated", "val": "4 / 4 Live", "pct": 100},
            {"label": "State Dairy Federations Connected", "val": "Aavin, Kamdhenu+", "pct": 72},
            {"label": "MoRTH Hypothecation Pilot", "val": "Automated RC", "pct": 85},
        ],
    },
    "vs_aa": {
        "eyebrow": "HOW IT FITS INDIA’S DPI",
        "title": "ULI vs. Account Aggregator: Why India Needs Both",
        "left": {"name": "Account Aggregator (AA)", "focus": "Financial Accounts", "examples": "Bank balances, SIPs, mutual funds, GST & insurance via RBI-licensed AAs."},
        "right": {"name": "Unified Lending Interface (ULI)", "focus": "Non-Financial Registries", "examples": "Land titles, dairy co-op receipts, property valuation & vehicle RC clearance."},
        "bridge": "Together, AA + ULI form the twin data engines of frictionless formal credit.",
    },
    "limits": {
        "eyebrow": "WATCHOUTS",
        "title": "Three Real Gaps Still Being Solved",
        "items": [
            {"num": "01", "title": "Uneven State Digitization", "body": "API speed depends on how clean and updated each state’s land or municipal registry is."},
            {"num": "02", "title": "Borrower Consent Literacy", "body": "First-time rural borrowers need local-language prompts so consent stays informed."},
            {"num": "03", "title": "Over-Indebtedness Guardrails", "body": "Faster credit still requires strict affordability checks against household income."},
        ],
    },
    "closing": {
        "eyebrow": "SPECIMEN RECAP & SOURCES",
        "title": "The UPI Moment for Credit Is Underway",
        "takeaway": "ULI is not a loan app—it is the invisible public API switch uniting land, dairy, identity, and bureau data to lower India’s rural credit cost.",
        "sources": [
            "Reserve Bank of India (RBI) — Unified Lending Interface Announcements",
            "Reserve Bank Innovation Hub (RBIH) — Frictionless Credit & MoRTH Pilots",
            "Press Information Bureau (PIB) — Digital Public Infrastructure Updates",
        ],
        "cta": "Save this guide · Share with anyone tracking India’s DPI stack",
    },
    "extra_slides": [],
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
    extra = list(data.get("extra_slides") or [])
    total = 10 + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []

    # 1. Cover: Dictionary Specimen + Concentric Target SVG
    c = data["cover"]
    nd = c["nodes"]
    specimen_svg = f"""
    <svg viewBox="0 0 968 460" width="968" height="460" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="484" cy="230" r="208" fill="none" stroke="var(--hairline)" stroke-width="1.5" stroke-dasharray="8 8"/>
      <circle cx="484" cy="230" r="144" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="2"/>
      <circle cx="484" cy="230" r="88" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="4"/>
      <text x="484" y="222" font-size="30" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">ULI</text>
      <text x="484" y="252" font-size="18" font-weight="700" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(c['center_tag'])}</text>

      <!-- 4 Corner Specimen Nodes with leader lines -->
      <line x1="250" y1="92" x2="408" y2="178" stroke="var(--ink)" stroke-width="2.5"/>
      <rect x="28" y="48" width="230" height="72" rx="14" fill="var(--surface-glass)" stroke="var(--hairline-strong)" stroke-width="2"/>
      <text x="143" y="92" font-size="23" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(nd[0])}</text>

      <line x1="718" y1="92" x2="560" y2="178" stroke="var(--ink)" stroke-width="2.5"/>
      <rect x="710" y="48" width="230" height="72" rx="14" fill="var(--surface-glass)" stroke="var(--hairline-strong)" stroke-width="2"/>
      <text x="825" y="92" font-size="23" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(nd[1])}</text>

      <line x1="250" y1="368" x2="408" y2="282" stroke="var(--green)" stroke-width="2.5"/>
      <rect x="28" y="340" width="230" height="72" rx="14" fill="var(--surface-glass)" stroke="var(--green-border)" stroke-width="2"/>
      <text x="143" y="384" font-size="23" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(nd[2])}</text>

      <line x1="718" y1="368" x2="560" y2="282" stroke="var(--green)" stroke-width="2.5"/>
      <rect x="710" y="340" width="230" height="72" rx="14" fill="var(--surface-glass)" stroke="var(--green-border)" stroke-width="2"/>
      <text x="825" y="384" font-size="23" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(nd[3])}</text>
    </svg>
    """
    body1 = f"""
    <div class="w-top">
      <span>{esc(handle)}</span>
      <span class="w-badge">{esc(m['mode_label'])} · {esc(m['issue_code'])}</span>
    </div>
    <div class="w-pron mono">{esc(c['pronunciation'])}</div>
    <h1 class="display-num w-h1">{esc(c['title'])}</h1>
    <p class="w-sub">{esc(c['subtitle'])}</p>
    <div class="w-svg">{specimen_svg}</div>
    <div class="w-foot-note">{esc(c['bottom_fact'])}</div>
    """
    css1 = """
    .w-top { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:26px; font-size:21px; font-weight:900; color:var(--ink); }
    .w-badge { color:var(--accent); font-size:19px; letter-spacing:1.4px; }
    .w-pron { font-size:22px; color:var(--accent); font-weight:700; margin-bottom:10px; }
    .w-h1 { font-size:74px; font-weight:900; line-height:1.0; color:var(--ink-strong); margin-bottom:18px; }
    .w-sub { font-size:25px; line-height:1.38; color:var(--body); margin-bottom:18px; }
    .w-svg { flex:1; display:flex; align-items:center; }
    .w-foot-note { border-top:2px solid var(--hairline-strong); padding-top:16px; font-size:21px; font-weight:800; color:var(--green); }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Definition Plate
    df = data["definition"]
    pils = "".join(
        f'<div class="d-pil"><div class="display-num d-num">{esc(p["code"])}</div><div class="d-lbl">{esc(p["label"])}</div><div class="d-txt">{esc(p["text"])}</div></div>'
        for p in df["pillars"]
    )
    body2 = f"""
    {header_block(df['eyebrow'], df['title'])}
    <div class="d-quote-wrap">
      <div class="d-quote serif-accent">“{esc(df['quote'])}”</div>
    </div>
    <div class="d-pils">{pils}</div>
    """
    css2 = editorial_head_css(48) + """
    .d-quote-wrap { border-top:3px solid var(--ink); border-bottom:3px solid var(--ink); padding:34px 0; margin:24px 0 36px; }
    .d-quote { font-size:31px; line-height:1.38; color:var(--ink-strong); }
    .d-pils { flex:1; display:grid; grid-template-columns:repeat(3,1fr); gap:26px; }
    .d-pil { border-left:3px solid var(--accent); padding-left:18px; display:flex; flex-direction:column; }
    .d-num { font-size:52px; font-weight:900; color:var(--accent); line-height:1; margin-bottom:10px; }
    .d-lbl { font-size:26px; font-weight:900; color:var(--ink-strong); margin-bottom:10px; }
    .d-txt { font-size:22px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3. Not This vs Actually This
    bn = data["boundaries"]
    not_col = "".join(f'<div class="b-item"><div class="b-it-t" style="color:var(--accent);">✕ &nbsp;{esc(x["title"])}</div><div class="b-it-b">{esc(x["body"])}</div></div>' for x in bn["not_items"])
    is_col = "".join(f'<div class="b-item"><div class="b-it-t" style="color:var(--green);">✓ &nbsp;{esc(x["title"])}</div><div class="b-it-b">{esc(x["body"])}</div></div>' for x in bn["is_items"])
    body3 = f"""
    {header_block(bn['eyebrow'], bn['title'])}
    <div class="b-grid">
      <div class="b-col">
        <div class="b-head" style="color:var(--accent);border-color:var(--accent);">WHAT IT IS NOT</div>
        <div class="b-list">{not_col}</div>
      </div>
      <div class="b-sep"></div>
      <div class="b-col">
        <div class="b-head" style="color:var(--green);border-color:var(--green);">WHAT IT ACTUALLY IS</div>
        <div class="b-list">{is_col}</div>
      </div>
    </div>
    """
    css3 = editorial_head_css(48) + """
    .b-grid { flex:1; display:grid; grid-template-columns:1fr 2px 1fr; gap:26px; margin-top:16px; }
    .b-sep { background:var(--hairline-strong); }
    .b-col { display:flex; flex-direction:column; }
    .b-head { font-size:21px; font-weight:900; letter-spacing:1.4px; border-bottom:3px solid; padding-bottom:12px; margin-bottom:18px; }
    .b-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; }
    .b-item { border-bottom:1.5px solid var(--hairline); padding:18px 0; }
    .b-item:last-child { border-bottom:none; }
    .b-it-t { font-size:25px; font-weight:900; margin-bottom:8px; }
    .b-it-b { font-size:22px; line-height:1.38; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=body3, footer_text=m["footer_text"], extra_css=css3))

    # 4. Concentric Layers Cross-Section
    ly = data["layers"]
    rg = ly["rings"]
    onion_svg = f"""
    <svg viewBox="0 0 968 420" width="968" height="420" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <ellipse cx="484" cy="210" rx="450" ry="190" fill="var(--surface-tint)" stroke="var(--green)" stroke-width="3"/>
      <ellipse cx="484" cy="210" rx="310" ry="132" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/>
      <ellipse cx="484" cy="210" rx="165" ry="74" fill="var(--panel-dark)" stroke="var(--ink)" stroke-width="3"/>
      <text x="484" y="205" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(rg[0]['title'])}</text>
      <text x="484" y="234" font-size="18" font-weight="700" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(rg[0]['tag'])}</text>
      <text x="484" y="108" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(rg[1]['tag'])}: {esc(rg[1]['title'])}</text>
      <text x="484" y="46" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(rg[2]['tag'])}: {esc(rg[2]['title'])}</text>
    </svg>
    """
    ring_notes = "".join(f'<div class="ly-row"><span class="ly-tag">{esc(r["tag"])}</span><span class="ly-txt">{esc(r["body"])}</span></div>' for r in rg)
    body4 = f"""
    {header_block(ly['eyebrow'], ly['title'], ly['subtitle'])}
    <div class="ly-svg">{onion_svg}</div>
    <div class="ly-notes">{ring_notes}</div>
    """
    css4 = editorial_head_css(47) + """
    .ly-svg { margin:14px 0 22px; }
    .ly-notes { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--hairline-strong); padding-top:12px; }
    .ly-row { display:grid; grid-template-columns:200px 1fr; gap:18px; align-items:baseline; border-bottom:1.5px solid var(--hairline); padding:16px 0; }
    .ly-row:last-child { border-bottom:none; }
    .ly-tag { font-size:20px; font-weight:900; color:var(--accent); letter-spacing:1px; }
    .ly-txt { font-size:22px; line-height:1.38; color:var(--body); font-weight:500; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=body4, footer_text=m["footer_text"], extra_css=css4))

    # 5. 5 Unexpected Data Pipes (Numbered Blueprint Index)
    pp = data["pipes"]
    spokes_html = "".join(
        f"""
        <div class="pp-row">
          <div class="display-num pp-num">{esc(s['num'])}</div>
          <div class="pp-ico">{svg_icon(s['icon'], 30, 'var(--accent)', 2.1)}</div>
          <div>
            <div class="pp-name">{esc(s['name'])}</div>
            <div class="pp-det">{esc(s['detail'])}</div>
          </div>
        </div>
        """
        for s in pp["spokes"]
    )
    body5 = f"""{header_block(pp['eyebrow'], pp['title'], pp['subtitle'])}<div class="pp-list">{spokes_html}</div>"""
    css5 = editorial_head_css(47) + """
    .pp-list { flex:1; display:flex; flex-direction:column; justify-content:space-between; border-top:2px solid var(--ink); margin-top:8px; }
    .pp-row { flex:1; display:grid; grid-template-columns:68px 46px 1fr; gap:14px; align-items:center; border-bottom:1.5px solid var(--hairline); padding:12px 0; }
    .pp-row:last-child { border-bottom:none; }
    .pp-num { font-size:38px; font-weight:900; color:var(--accent); }
    .pp-name { font-size:25px; font-weight:900; color:var(--ink-strong); margin-bottom:4px; }
    .pp-det { font-size:21px; line-height:1.35; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=body5, footer_text=m["footer_text"], extra_css=css5))

    # 6. Walkthrough Trace (Vertical Rail + Outcome Banner)
    wk = data["walkthrough"]
    wk_html = "".join(
        f"""
        <div class="wk-step">
          <div class="wk-badge">{esc(s['step'])}</div>
          <div class="wk-content">
            <div class="wk-t">{esc(s['title'])}</div>
            <div class="wk-b">{esc(s['body'])}</div>
          </div>
        </div>
        """
        for s in wk["steps"]
    )
    body6 = f"""
    {header_block(wk['eyebrow'], wk['title'], wk['subtitle'])}
    <div class="wk-rail">{wk_html}</div>
    <div class="wk-metric">{svg_icon('bolt', 28, 'var(--green)', 2.2)}<span>{esc(wk['metric'])}</span></div>
    """
    css6 = editorial_head_css(46) + """
    .wk-rail { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-left:4px solid var(--accent); padding-left:26px; margin:16px 0 20px 14px; }
    .wk-step { display:flex; flex-direction:column; gap:6px; padding:12px 0; border-bottom:1.5px solid var(--hairline); }
    .wk-step:last-child { border-bottom:none; }
    .wk-badge { font-size:19px; font-weight:900; letter-spacing:1.4px; color:var(--accent); }
    .wk-t { font-size:27px; font-weight:900; color:var(--ink-strong); }
    .wk-b { font-size:22px; line-height:1.38; color:var(--body); }
    .wk-metric { display:flex; align-items:center; gap:12px; border-top:2px solid var(--green); padding-top:16px; font-size:23px; font-weight:800; color:var(--green); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=body6, footer_text=m["footer_text"], extra_css=css6))

    # 7. Real Traction (Hero Metric + Proportion Bars)
    tr = data["traction"]
    bar_svg_rows = ""
    y = 20
    for b in tr["bars"]:
        w = int(680 * (b["pct"] / 100.0))
        bar_svg_rows += f"""
        <text x="0" y="{y + 22}" font-size="23" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(b['label'])}</text>
        <text x="968" y="{y + 22}" font-size="22" font-weight="900" fill="var(--accent)" text-anchor="end" font-family="Segoe UI, sans-serif">{esc(b['val'])}</text>
        <rect x="0" y="{y + 36}" width="968" height="24" rx="12" fill="var(--track-muted)"/>
        <rect x="0" y="{y + 36}" width="{int(968 * b['pct'] / 100.0)}" height="24" rx="12" fill="var(--green)"/>
        """
        y += 126
    bars_svg = f'<svg viewBox="0 0 968 390" width="968" height="390" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{bar_svg_rows}</svg>'
    body7 = f"""
    {header_block(tr['eyebrow'], tr['title'])}
    <div class="tr-hero">
      <div class="display-num tr-num">{esc(tr['hero_stat'])}</div>
      <div class="tr-sub">{esc(tr['hero_sub'])}</div>
    </div>
    <div class="tr-bars">{bars_svg}</div>
    """
    css7 = editorial_head_css(48) + """
    .tr-hero { border-top:3px solid var(--ink); border-bottom:2px solid var(--hairline-strong); padding:28px 0; margin:16px 0 28px; }
    .tr-num { font-size:84px; font-weight:900; color:var(--accent); line-height:0.95; margin-bottom:10px; }
    .tr-sub { font-size:24px; font-weight:600; color:var(--body); line-height:1.35; }
    .tr-bars { flex:1; display:flex; align-items:center; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=body7, footer_text=m["footer_text"], extra_css=css7))

    # 8. ULI vs AA Venn/Dual Diagram
    va = data["vs_aa"]
    venn_svg = f"""
    <svg viewBox="0 0 968 420" width="968" height="420" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="310" cy="210" r="190" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3.5"/>
      <circle cx="658" cy="210" r="190" fill="var(--green-soft)" stroke="var(--green)" stroke-width="3.5"/>
      <text x="240" y="164" font-size="25" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(va['left']['focus'])}</text>
      <text x="728" y="164" font-size="25" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(va['right']['focus'])}</text>
      <text x="484" y="205" font-size="22" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">SHARED</text>
      <text x="484" y="234" font-size="22" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">CONSENT</text>
    </svg>
    """
    body8 = f"""
    {header_block(va['eyebrow'], va['title'])}
    <div class="va-svg">{venn_svg}</div>
    <div class="va-cols">
      <div><h3 class="va-h" style="color:var(--accent);">{esc(va['left']['name'])}</h3><p class="va-p">{esc(va['left']['examples'])}</p></div>
      <div class="va-sep"></div>
      <div><h3 class="va-h" style="color:var(--green);">{esc(va['right']['name'])}</h3><p class="va-p">{esc(va['right']['examples'])}</p></div>
    </div>
    <div class="va-br">{esc(va['bridge'])}</div>
    """
    css8 = editorial_head_css(46) + """
    .va-svg { margin:6px 0 18px; }
    .va-cols { display:grid; grid-template-columns:1fr 2px 1fr; gap:24px; border-top:2px solid var(--hairline-strong); padding-top:22px; flex:1; }
    .va-sep { background:var(--hairline); }
    .va-h { font-size:26px; font-weight:900; margin-bottom:10px; }
    .va-p { font-size:22px; line-height:1.4; color:var(--body); }
    .va-br { border-top:2px solid var(--ink); padding-top:16px; font-size:22px; font-weight:800; color:var(--ink-strong); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=body8, footer_text=m["footer_text"], extra_css=css8))

    # 9. Limits & Watchouts
    lm = data["limits"]
    lim_rows = "".join(
        f'<div class="lm-row"><div class="display-num lm-num">{esc(it["num"])}</div><div><div class="lm-t">{esc(it["title"])}</div><div class="lm-b">{esc(it["body"])}</div></div></div>'
        for it in lm["items"]
    )
    body9 = f"""{header_block(lm['eyebrow'], lm['title'])}<div class="lm-list">{lim_rows}</div>"""
    css9 = editorial_head_css(48) + """
    .lm-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:14px; }
    .lm-row { display:grid; grid-template-columns:82px 1fr; gap:20px; align-items:start; border-bottom:1.5px solid var(--hairline); padding:26px 0; }
    .lm-row:last-child { border-bottom:none; }
    .lm-num { font-size:56px; font-weight:900; color:var(--accent); line-height:0.95; }
    .lm-t { font-size:28px; font-weight:900; color:var(--ink-strong); margin-bottom:8px; }
    .lm-b { font-size:23px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=body9, footer_text=m["footer_text"], extra_css=css9))

    # Extra dynamic slides (if user specifies 11..20)
    for idx, spec in enumerate(extra, start=10):
        pts = "".join(f'<div class="ex-r"><div class="ex-t">{esc(p.get("title",""))}</div><div class="ex-b">{esc(p.get("body",""))}</div></div>' for p in spec.get("points", []))
        ebody = f"{header_block(spec.get('eyebrow','EXTENDED'), spec.get('title',''), spec.get('subtitle',''))}<div class='ex-l'>{pts}</div>"
        ecss = editorial_head_css(46) + ".ex-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;}.ex-r{border-top:1.5px solid var(--hairline);padding:18px 0;}.ex-t{font-size:26px;font-weight:800;color:var(--ink-strong);margin-bottom:6px;}.ex-b{font-size:22px;line-height:1.38;color:var(--body);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=ebody, footer_text=m["footer_text"], extra_css=ecss))

    # 10. Closing Plate
    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body10 = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div>
    <div class="cl-src-box">
      <div class="cl-src-h">VERIFIED SOURCES</div>
      <ul class="cl-src-l">{srcs}</ul>
    </div>
    <div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    css10 = editorial_head_css(48) + """
    .cl-take { flex:1; display:flex; align-items:center; font-size:33px; line-height:1.38; color:var(--ink-strong); border-top:3px solid var(--ink); border-bottom:3px solid var(--ink); padding:28px 0; margin:16px 0 28px; }
    .cl-src-box { margin-bottom:24px; }
    .cl-src-h { font-size:19px; font-weight:900; letter-spacing:1.4px; color:var(--accent); margin-bottom:10px; }
    .cl-src-l { list-style:none; display:flex; flex-direction:column; gap:8px; font-size:21px; font-weight:600; color:var(--body); }
    .cl-cta { display:flex; align-items:center; gap:12px; font-size:23px; font-weight:800; color:var(--accent); max-width:620px; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body10, footer_text=m["closing_footer_text"], extra_css=css10))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="What Is This?",
        default_pptx_name="02_What_Is_This_Template.pptx",
        preview_slug="02_what_is_this",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
