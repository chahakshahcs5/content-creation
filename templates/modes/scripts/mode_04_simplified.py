"""Simplified Mode Carousel Builder (10-Slide Everyday Analogy Storyboard Deck).

Visual Signature: Zero-jargon geometric metaphors (water tank & tap, seesaw balance,
4-domino chain, dial gauges), one big idea per slide, oversized approachable typography.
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
        "mode_label": "SIMPLIFIED",
        "issue_code": "ZERO JARGON 04",
        "footer_text": "ONE BIG IDEA PER SLIDE  ·  SIMPLIFIED",
        "closing_footer_text": "SAVE  ·  SHARE  ·  LEARN",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "kicker": "Economics Without the Headache",
        "title": "What a 6.00% RBI Repo Rate Actually Does to Your EMI",
        "subtitle": "Skip the finance textbook. Here is the exact plumbing between Mint Road and your monthly bank debit.",
        "hero_badge": "DEC 2026 RBI POLICY: 6.00%",
        "promise": "10 plain-English visual slides · Zero jargon",
    },
    "tank": {
        "eyebrow": "ANALOGY 01 · THE RESERVOIR",
        "title": "RBI Runs the Wholesale Money Tap",
        "big_idea": "Commercial banks don’t print money. When they run short, they borrow overnight cash from RBI — and the Repo Rate is RBI’s wholesale price tag.",
        "labels": ["RBI Money Tank", "Repo Price Tag: 6.00%", "Your Bank Fills Up", "Passes Cost to Loans"],
    },
    "corridor": {
        "eyebrow": "THE RATE CORRIDOR (DEC 2026)",
        "title": "One Headline Number, Three Policy Anchors",
        "subtitle": "Following calibrated tightening in late 2026, RBI set clear upper and lower guardrails.",
        "rates": [
            {"name": "Standing Deposit (SDF)", "val": "5.75%", "role": "Floor: what banks earn parking excess cash with RBI"},
            {"name": "Policy Repo Rate", "val": "6.00%", "role": "Benchmark: base wholesale cost of borrowing from RBI"},
            {"name": "Marginal Standing (MSF)", "val": "6.25%", "role": "Ceiling: emergency overnight borrowing rate"},
        ],
    },
    "seesaw": {
        "eyebrow": "ANALOGY 02 · THE SEESAW",
        "title": "Why Would RBI Ever Raise the Price of Money?",
        "left_label": "MONEY COSTS MORE (6.00%)",
        "right_label": "INFLATION COOLS DOWN",
        "explain": "When prices of food, fuel, or goods rise too fast, making loans slightly costlier slows down excess borrowing and cools price spikes.",
    },
    "dominoes": {
        "eyebrow": "THE 4-DOMINO CHAIN",
        "title": "How a Mint Road Decision Hits Your Bank App",
        "steps": [
            {"n": "1", "title": "RBI Sets 6.00%", "desc": "MPC adjusts repo rate every 2 months."},
            {"n": "2", "title": "External Benchmark", "desc": "Most retail loans link directly to Repo (EBLR)."},
            {"n": "3", "title": "Bank Resets Rate", "desc": "Lenders pass hikes within 1–3 months."},
            {"n": "4", "title": "EMI or Tenure Shifts", "desc": "Your monthly bill or loan years go up."},
        ],
    },
    "math": {
        "eyebrow": "ILLUSTRATIVE MATH",
        "title": "What a +0.50% Rate Shift Looks Like on a ₹50L Loan",
        "subtitle": "Illustrative 20-year floating home loan math showing how small rate bumps compound.",
        "case_a": {"rate": "8.50% p.a.", "emi": "₹43,391 / mo", "interest": "₹54.1L total interest"},
        "case_b": {"rate": "9.00% p.a.", "emi": "₹44,986 / mo", "interest": "₹58.0L total interest"},
        "delta": "+₹1,595/mo higher EMI — or +18 extra months if EMI stays frozen",
    },
    "savings": {
        "eyebrow": "THE FLIP SIDE",
        "title": "Borrowers Feel Hikes Fast; Savers Wait Longer",
        "left": {"title": "Home & Auto Borrowers", "speed": "IMMEDIATE RESET", "body": "Repo-linked loans reprice automatically within 1 quarterly reset cycle."},
        "right": {"title": "FD & Savings Depositors", "speed": "GRADUAL LAG", "body": "Banks raise Fixed Deposit rates selectively depending on deposit hunger."},
    },
    "trap": {
        "eyebrow": "THE HIDDEN CATCH",
        "title": "Same EMI ≠ Same Debt: Watch Your Loan Tenure",
        "body": "Banks often keep your monthly EMI unchanged after a rate hike and quietly stretch your loan years instead—meaning you pay far more interest.",
        "bar_old": {"label": "Original 20-Yr Schedule", "years": "20.0 Years", "pct": 78},
        "bar_new": {"label": "Frozen EMI After Hike", "years": "21.5+ Years", "pct": 100},
    },
    "moves": {
        "eyebrow": "3 SMART MOVES",
        "title": "What Any Everyday Borrower Can Do Today",
        "actions": [
            {"num": "01", "title": "Prepay 1 Extra EMI a Year", "body": "Knocks years off principal far faster than waiting for rate cuts."},
            {"num": "02", "title": "Check Your Spread Over Repo", "body": "Repo = 6.00%, so check how many extra % points your bank adds on top."},
            {"num": "03", "title": "Compare Balance Transfer Fees", "body": "Switching lenders makes sense only if rate relief beats processing charges."},
        ],
    },
    "closing": {
        "eyebrow": "PLAIN-ENGLISH RECAP",
        "title": "One Sentence to Remember Forever",
        "takeaway": "The Repo Rate is RBI’s wholesale interest price to banks—when it rises, loans cool inflation; when it falls, borrowing gets cheaper.",
        "sources": [
            "Reserve Bank of India (RBI) — Monetary Policy Statements (Dec 2026: 6.00% Repo)",
            "RBI External Benchmark Lending Rate (EBLR) Guidelines",
            "Standard 20-year amortizing loan calculation (illustrative)",
        ],
        "cta": "Save this jargon-free guide · Send to a friend buying a home",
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

    # 1. Cover: Friendly Giant Dial
    c = data["cover"]
    dial_svg = """
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <path d="M 184 300 A 300 300 0 0 1 784 300" fill="none" stroke="var(--track-muted)" stroke-width="44" stroke-linecap="round"/>
      <path d="M 184 300 A 300 300 0 0 1 595 22" fill="none" stroke="var(--accent)" stroke-width="44" stroke-linecap="round"/>
      <line x1="484" y1="300" x2="578" y2="78" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/>
      <circle cx="484" cy="300" r="24" fill="var(--ink)"/>
      <text x="484" y="232" font-size="82" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">6.00%</text>
      <text x="150" y="352" font-size="21" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">CHEAPER LOANS</text>
      <text x="818" y="352" font-size="21" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">COOL INFLATION</text>
    </svg>
    """
    body1 = f"""
    <div class="s-top"><span>{esc(handle)}</span><span class="s-tag">{esc(m['mode_label'])}</span></div>
    <div class="s-kicker serif-accent">{esc(c['kicker'])}</div>
    <h1 class="display-num s-h1">{esc(c['title'])}</h1>
    <p class="s-sub">{esc(c['subtitle'])}</p>
    <div class="s-dial">{dial_svg}</div>
    <div class="s-foot"><span>{esc(c['hero_badge'])}</span><span>{esc(c['promise'])}</span></div>
    """
    css1 = """
    .s-top { display:flex; justify-content:space-between; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:24px; font-size:21px; font-weight:900; color:var(--ink); }
    .s-tag { color:var(--accent); letter-spacing:1.5px; }
    .s-kicker { font-size:32px; color:var(--accent); margin-bottom:8px; }
    .s-h1 { font-size:66px; font-weight:900; line-height:1.02; color:var(--ink-strong); margin-bottom:18px; }
    .s-sub { font-size:25px; line-height:1.38; color:var(--body); margin-bottom:14px; }
    .s-dial { flex:1; display:flex; align-items:center; }
    .s-foot { display:flex; justify-content:space-between; border-top:2px solid var(--hairline-strong); padding-top:16px; font-size:20px; font-weight:800; color:var(--ink); }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Analogy 1: Money Water Tank & Tap
    tk = data["tank"]
    lb = tk["labels"]
    tank_svg = f"""
    <svg viewBox="0 0 968 420" width="968" height="420" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Main RBI Tank -->
      <rect x="44" y="42" width="270" height="270" rx="26" fill="var(--panel-dark)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="58" y="130" width="242" height="168" rx="16" fill="var(--accent)" fill-opacity="0.35"/>
      <text x="179" y="106" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(lb[0])}</text>
      <text x="179" y="232" font-size="36" font-weight="900" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">₹ CASH</text>

      <!-- Pipe + Valve -->
      <rect x="314" y="160" width="230" height="28" fill="var(--ink)"/>
      <circle cx="429" cy="140" r="34" fill="var(--accent)"/>
      <text x="429" y="88" font-size="20" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(lb[1])}</text>

      <!-- Commercial Bank Bucket -->
      <rect x="544" y="96" width="220" height="216" rx="22" fill="var(--surface-glass)" stroke="var(--green)" stroke-width="3.5"/>
      <text x="654" y="178" font-size="24" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(lb[2])}</text>
      <text x="654" y="234" font-size="20" font-weight="700" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(lb[3])}</text>

      <!-- Arrow out to consumer -->
      <line x1="774" y1="204" x2="906" y2="204" stroke="var(--green)" stroke-width="6" stroke-linecap="round"/>
      <polygon points="926,204 898,188 898,220" fill="var(--green)"/>
      <text x="845" y="250" font-size="20" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">YOUR LOAN</text>
    </svg>
    """
    body2 = f"""{header_block(tk['eyebrow'], tk['title'])}<div class="tk-svg">{tank_svg}</div><p class="tk-p">{esc(tk['big_idea'])}</p>"""
    css2 = editorial_head_css(48) + """
    .tk-svg { flex:1; display:flex; align-items:center; }
    .tk-p { border-top:3px solid var(--ink); padding-top:24px; font-size:29px; font-weight:600; line-height:1.38; color:var(--ink-strong); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3. Policy Corridor (3 Big Rates)
    cr = data["corridor"]
    r_rows = "".join(
        f'<div class="cr-r {"cr-mid" if i==1 else ""}"><div class="display-num cr-v">{esc(r["val"])}</div><div><div class="cr-n">{esc(r["name"])}</div><div class="cr-d">{esc(r["role"])}</div></div></div>'
        for i, r in enumerate(cr["rates"])
    )
    body3 = f"""{header_block(cr['eyebrow'], cr['title'], cr['subtitle'])}<div class="cr-rows">{r_rows}</div>"""
    css3 = editorial_head_css(47) + """
    .cr-rows { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:16px; }
    .cr-r { display:grid; grid-template-columns:220px 1fr; gap:24px; align-items:center; border-bottom:1.5px solid var(--hairline); padding:26px 14px; }
    .cr-mid { background:var(--accent-soft); border-radius:16px; border-bottom:none; }
    .cr-v { font-size:66px; font-weight:900; color:var(--accent); line-height:1; }
    .cr-n { font-size:28px; font-weight:900; color:var(--ink-strong); margin-bottom:6px; }
    .cr-d { font-size:22px; line-height:1.38; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=body3, footer_text=m["footer_text"], extra_css=css3))

    # 4. Seesaw Analogy
    sw = data["seesaw"]
    seesaw_svg = f"""
    <svg viewBox="0 0 968 390" width="968" height="390" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <polygon points="484,210 426,336 542,336" fill="var(--ink)"/>
      <line x1="60" y1="154" x2="908" y2="262" stroke="var(--accent)" stroke-width="14" stroke-linecap="round"/>
      <rect x="28" y="64" width="350" height="76" rx="14" fill="var(--accent)"/>
      <text x="203" y="110" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(sw['left_label'])}</text>
      <rect x="590" y="172" width="350" height="76" rx="14" fill="var(--green)"/>
      <text x="765" y="218" font-size="20" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(sw['right_label'])}</text>
    </svg>
    """
    body4 = f"""{header_block(sw['eyebrow'], sw['title'])}<div class="sw-svg">{seesaw_svg}</div><p class="sw-p">{esc(sw['explain'])}</p>"""
    css4 = editorial_head_css(48) + """
    .sw-svg { flex:1; display:flex; align-items:center; }
    .sw-p { border-top:3px solid var(--ink); padding-top:24px; font-size:29px; font-weight:600; line-height:1.4; color:var(--ink-strong); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=body4, footer_text=m["footer_text"], extra_css=css4))

    # 5. Domino Chain
    dm = data["dominoes"]
    dom_html = "".join(
        f'<div class="dm-col"><div class="display-num dm-n">{esc(s["n"])}</div><div class="dm-t">{esc(s["title"])}</div><div class="dm-d">{esc(s["desc"])}</div></div>'
        for s in dm["steps"]
    )
    body5 = f"""{header_block(dm['eyebrow'], dm['title'])}<div class="dm-grid">{dom_html}</div>"""
    css5 = editorial_head_css(48) + """
    .dm-grid { flex:1; display:grid; grid-template-columns:repeat(2,1fr); grid-template-rows:repeat(2,1fr); gap:26px; margin-top:20px; }
    .dm-col { border-top:5px solid var(--accent); padding-top:18px; display:flex; flex-direction:column; justify-content:center; }
    .dm-n { font-size:74px; font-weight:900; color:var(--accent); line-height:0.95; margin-bottom:12px; }
    .dm-t { font-size:30px; font-weight:900; color:var(--ink-strong); margin-bottom:10px; }
    .dm-d { font-size:24px; line-height:1.38; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=body5, footer_text=m["footer_text"], extra_css=css5))

    # 6. Real Math Contrast
    mt = data["math"]
    body6 = f"""
    {header_block(mt['eyebrow'], mt['title'], mt['subtitle'])}
    <div class="mt-split">
      <div class="mt-col">
        <div class="mt-rate">{esc(mt['case_a']['rate'])}</div>
        <div class="display-num mt-emi">{esc(mt['case_a']['emi'])}</div>
        <div class="mt-int">{esc(mt['case_a']['interest'])}</div>
      </div>
      <div class="mt-sep"></div>
      <div class="mt-col">
        <div class="mt-rate" style="color:var(--accent);">{esc(mt['case_b']['rate'])}</div>
        <div class="display-num mt-emi" style="color:var(--accent);">{esc(mt['case_b']['emi'])}</div>
        <div class="mt-int">{esc(mt['case_b']['interest'])}</div>
      </div>
    </div>
    <div class="mt-delta">{esc(mt['delta'])}</div>
    """
    css6 = editorial_head_css(46) + """
    .mt-split { flex:1; display:grid; grid-template-columns:1fr 2px 1fr; gap:26px; align-items:center; border-top:2px solid var(--ink); border-bottom:2px solid var(--ink); margin:18px 0 24px; }
    .mt-sep { height:70%; background:var(--hairline-strong); }
    .mt-col { display:flex; flex-direction:column; gap:14px; }
    .mt-rate { font-size:28px; font-weight:900; color:var(--green); }
    .mt-emi { font-size:62px; font-weight:900; color:var(--ink-strong); line-height:1; }
    .mt-int { font-size:24px; font-weight:600; color:var(--muted); }
    .mt-delta { font-size:25px; font-weight:900; color:var(--accent); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=body6, footer_text=m["footer_text"], extra_css=css6))

    # 7. Borrowers vs Savers Speed
    sv = data["savings"]
    body7 = f"""
    {header_block(sv['eyebrow'], sv['title'])}
    <div class="sv-rows">
      <div class="sv-r">
        <div class="sv-tag" style="color:var(--accent);">{esc(sv['left']['speed'])}</div>
        <div class="sv-t">{esc(sv['left']['title'])}</div>
        <div class="sv-b">{esc(sv['left']['body'])}</div>
      </div>
      <div class="sv-r">
        <div class="sv-tag" style="color:var(--green);">{esc(sv['right']['speed'])}</div>
        <div class="sv-t">{esc(sv['right']['title'])}</div>
        <div class="sv-b">{esc(sv['right']['body'])}</div>
      </div>
    </div>
    """
    css7 = editorial_head_css(48) + """
    .sv-rows { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:16px; }
    .sv-r { border-bottom:1.5px solid var(--hairline); padding:32px 0; }
    .sv-r:last-child { border-bottom:none; }
    .sv-tag { font-size:21px; font-weight:900; letter-spacing:1.4px; margin-bottom:10px; }
    .sv-t { font-size:34px; font-weight:900; color:var(--ink-strong); margin-bottom:10px; }
    .sv-b { font-size:25px; line-height:1.42; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=body7, footer_text=m["footer_text"], extra_css=css7))

    # 8. Hidden Tenure Stretch Bar
    tp = data["trap"]
    stretch_svg = f"""
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="0" y="34" font-size="23" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(tp['bar_old']['label'])}</text>
      <rect x="0" y="50" width="{int(700 * tp['bar_old']['pct'] / 100)}" height="36" rx="10" fill="var(--green)"/>
      <text x="{int(700 * tp['bar_old']['pct'] / 100) + 18}" y="76" font-size="25" font-weight="900" fill="var(--green)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(tp['bar_old']['years'])}</text>

      <text x="0" y="150" font-size="23" font-weight="800" fill="var(--accent)" font-family="Segoe UI, sans-serif">{esc(tp['bar_new']['label'])}</text>
      <rect x="0" y="166" width="{int(700 * tp['bar_new']['pct'] / 100)}" height="36" rx="10" fill="var(--accent)"/>
      <text x="718" y="192" font-size="25" font-weight="900" fill="var(--accent)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(tp['bar_new']['years'])}</text>
    </svg>
    """
    body8 = f"""{header_block(tp['eyebrow'], tp['title'])}<p class="tp-p">{esc(tp['body'])}</p><div class="tp-svg">{stretch_svg}</div>"""
    css8 = editorial_head_css(47) + """
    .tp-p { font-size:28px; line-height:1.42; color:var(--ink); border-left:5px solid var(--accent); padding-left:20px; margin:22px 0 34px; }
    .tp-svg { flex:1; display:flex; align-items:center; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=body8, footer_text=m["footer_text"], extra_css=css8))

    # 9. 3 Smart Moves
    mv = data["moves"]
    mv_html = "".join(
        f'<div class="mv-r"><div class="display-num mv-n">{esc(a["num"])}</div><div><div class="mv-t">{esc(a["title"])}</div><div class="mv-b">{esc(a["body"])}</div></div></div>'
        for a in mv["actions"]
    )
    body9 = f"""{header_block(mv['eyebrow'], mv['title'])}<div class="mv-list">{mv_html}</div>"""
    css9 = editorial_head_css(48) + """
    .mv-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:16px; }
    .mv-r { display:grid; grid-template-columns:84px 1fr; gap:20px; border-bottom:1.5px solid var(--hairline); padding:26px 0; }
    .mv-r:last-child { border-bottom:none; }
    .mv-n { font-size:58px; font-weight:900; color:var(--green); line-height:0.95; }
    .mv-t { font-size:29px; font-weight:900; color:var(--ink-strong); margin-bottom:8px; }
    .mv-b { font-size:23px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=body9, footer_text=m["footer_text"], extra_css=css9))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    # 10. Closing
    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body10 = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div>
    <div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div>
    <div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    css10 = editorial_head_css(48) + """
    .cl-take { flex:1; display:flex; align-items:center; font-size:33px; line-height:1.38; color:var(--ink-strong); border-top:3px solid var(--ink); border-bottom:3px solid var(--ink); padding:28px 0; margin:16px 0 28px; }
    .cl-sb { margin-bottom:24px; }
    .cl-sh { font-size:19px; font-weight:900; letter-spacing:1.4px; color:var(--accent); margin-bottom:10px; }
    .cl-sl { list-style:none; display:flex; flex-direction:column; gap:8px; font-size:21px; font-weight:600; color:var(--body); }
    .cl-cta { display:flex; align-items:center; gap:12px; font-size:23px; font-weight:800; color:var(--accent); max-width:620px; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body10, footer_text=m["closing_footer_text"], extra_css=css10))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Simplified",
        default_pptx_name="04_Simplified_Template.pptx",
        preview_slug="04_simplified",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
