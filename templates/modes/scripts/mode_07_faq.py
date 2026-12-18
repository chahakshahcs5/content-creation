"""FAQ Mode Carousel Builder (10-Slide Q&A Advice Column & Salary Breakdown Deck).

Visual Signature: Oversized serif 'Q?' / sans 'A.' dialogue anchors, structured salary-split
diagram, Q&A verdict spreads, and rapid-fire Yes/No truth ledger.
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
        "mode_label": "FAQ",
        "issue_code": "Q&A BRIEF 07",
        "footer_text": "SWIPE FOR ANSWERS  ·  FAQ",
        "closing_footer_text": "SAVE  ·  SHARE  ·  LEARN",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "kicker": "Reader Questions · Answered Plainly",
        "title": "New Labour Codes & Your Salary: 6 Big Questions",
        "subtitle": "Since India notified its 4 consolidated Labour Codes on Nov 21, 2025, here is what changes for take-home pay, PF, and gratuity.",
        "preview_qs": [
            "Q1 · Will take-home salary automatically drop?",
            "Q2 · What is the 50% Basic+DA wage rule?",
            "Q3 · Do PF & gratuity payouts go up?",
            "Q4 · What if allowances exceed 50% of CTC?",
        ],
    },
    "rule_visual": {
        "eyebrow": "THE CORE MECHANISM",
        "title": "The 50% Wage Floor Inside Your CTC",
        "subtitle": "Under the Code on Wages, Basic Pay + DA must be at least half of total remuneration.",
        "before": {"label": "OLD COMMON SPLIT", "basic": 35, "allow": 65, "note": "35% Basic · 65% Allowances (lower PF base)"},
        "after": {"label": "NEW 50% WAGE FLOOR", "basic": 50, "allow": 50, "note": "50%+ Wages · <=50% Excluded Allowances (higher PF/gratuity base)"},
    },
    "qas": [
        {
            "qnum": "Q1",
            "question": "Does take-home salary drop automatically for everyone?",
            "verdict": "ONLY IF BASIC WAS BELOW 50% & CTC STAYS FIXED",
            "answer": "If your Basic + DA was already 50%+ of CTC, nothing shrinks. If allowances exceeded 50%, restructuring shifts more into PF unless your company hikes total CTC.",
            "caveat": "Higher PF means more tax-deferred retirement savings—not lost wealth.",
        },
        {
            "qnum": "Q2",
            "question": "What happens if allowances exceed 50% of total pay?",
            "verdict": "EXCESS IS ADDED BACK TO ‘WAGES’",
            "answer": "Any HRA, special allowance, or non-statutory perks above the 50% cap legally count back toward the wage pool used to compute PF and gratuity.",
            "caveat": "Reimbursements genuinely tied to expenses follow strict statutory exclusions.",
        },
        {
            "qnum": "Q3",
            "question": "Why does gratuity payout climb under the new rule?",
            "verdict": "CALCULATED ON THE EXPANDED WAGE BASE",
            "answer": "Gratuity depends on your last drawn ‘wages’. Raising the wage share from 35% to 50% of CTC boosts end-of-tenure gratuity payouts proportionally.",
            "caveat": "Employer gratuity provisions also rise inside corporate payroll costs.",
        },
        {
            "qnum": "Q4",
            "question": "Does PF contribution go up for both you and your employer?",
            "verdict": "YES — IF PF WAS LINKED TO FULL WAGES",
            "answer": "Statutory EPF is 12% of wages. Moving a ₹10L CTC from 35% Basic to 50% Basic increases monthly PF accumulation—lowering net cash-in-hand unless CTC rises.",
            "caveat": "Some employers cap mandatory statutory EPF at the ₹15,000 wage ceiling where applicable.",
        },
        {
            "qnum": "Q5",
            "question": "Why did India consolidate 29 central labour laws into 4 Codes?",
            "verdict": "UNIFY COMPLIANCE & PORTABLE SOCIAL SECURITY",
            "answer": "Replacing 29 overlapping Acts with 4 unified Codes (Wages, Social Security, Industrial Relations, OSH) simplifies filings and extends coverage toward gig & platform workers.",
            "caveat": "Implementation depends on aligned Central + State rules rolling out through 2026.",
        },
    ],
    "rapid": {
        "eyebrow": "RAPID-FIRE ROUND",
        "title": "4 Quick Yes / No Checks",
        "items": [
            {"q": "Do the 4 Codes apply only to factory workers?", "a": "NO — covers formal, salaried, IT & gig frameworks."},
            {"q": "Is the 50% rule meant to cut employee wealth?", "a": "NO — it shifts pay from cash perks into retirement safety."},
            {"q": "Can companies still customize bonus & variable pay?", "a": "YES — subject to statutory exclusions & the 50% floor."},
            {"q": "Should you review your new payslip breakup?", "a": "YES — check Basic %, PF base & gratuity accrual."},
        ],
    },
    "actions": {
        "eyebrow": "WHAT TO CHECK ON YOUR PAYSLIP",
        "title": "Three Questions to Ask HR This Quarter",
        "points": [
            {"num": "01", "title": "Check Your Basic + DA Percentage", "body": "Divide (Basic + DA) by gross CTC—see if you already clear the 50% floor."},
            {"num": "02", "title": "Verify EPF Base Cap vs. Actual Wages", "body": "Confirm whether PF deducts 12% on actual 50% wages or statutory ceiling."},
            {"num": "03", "title": "Track Updated Gratuity Accrual", "body": "Ask how revised wage definitions affect long-term exit benefits."},
        ],
    },
    "closing": {
        "eyebrow": "FAQ SUMMARY & SOURCES",
        "title": "Less Cash Confusion, Clearer Payroll Rules",
        "takeaway": "India’s Labour Codes trade inflated tax-era allowances for a transparent 50% wage floor that strengthens long-term PF and gratuity.",
        "sources": [
            "Ministry of Labour & Employment / PIB — 4 Labour Codes Rollout (Nov 21, 2025)",
            "Code on Wages & Code on Social Security Statutory Definitions",
            "PRS Legislative Research — Labour Codes Overview",
        ],
        "cta": "Save for appraisal season · Share with salaried friends",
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
    qas = list(data["qas"])
    extra = list(data.get("extra_slides") or [])
    total = 5 + len(qas) + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []
    c = data["cover"]
    q_list = "".join(f'<div class="fq-q">{esc(q)}</div>' for q in c["preview_qs"])
    body1 = f"""
    <div class="fq-top"><span>{esc(handle)}</span><span class="fq-tag">{esc(m['mode_label'])} · {esc(m['issue_code'])}</span></div>
    <div class="fq-hero-row">
      <div class="serif-accent fq-bigq">Q?</div>
      <div>
        <div class="fq-k">{esc(c['kicker'])}</div>
        <h1 class="display-num fq-h1">{esc(c['title'])}</h1>
      </div>
    </div>
    <p class="fq-sub">{esc(c['subtitle'])}</p>
    <div class="fq-list">{q_list}</div>
    """
    css1 = """
    .fq-top { display:flex; justify-content:space-between; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:24px; font-size:21px; font-weight:900; color:var(--ink); }
    .fq-tag { color:var(--accent); font-size:19px; letter-spacing:1.4px; }
    .fq-hero-row { display:flex; align-items:flex-start; gap:20px; margin-bottom:18px; }
    .fq-bigq { font-size:128px; font-weight:900; line-height:0.82; color:var(--accent); flex-shrink:0; }
    .fq-k { font-size:21px; font-weight:900; text-transform:uppercase; letter-spacing:1.4px; color:var(--accent); margin-bottom:8px; }
    .fq-h1 { font-size:62px; font-weight:900; line-height:1.02; color:var(--ink-strong); }
    .fq-sub { font-size:24px; line-height:1.38; color:var(--body); margin-bottom:26px; }
    .fq-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); }
    .fq-q { border-bottom:1.5px solid var(--hairline); padding:18px 0; font-size:25px; font-weight:800; color:var(--ink-strong); }
    .fq-q:last-child { border-bottom:none; }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. 50% Wage Rule Split Visual
    rv = data["rule_visual"]
    bf, af = rv["before"], rv["after"]
    split_svg = f"""
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="0" y="34" font-size="22" font-weight="900" fill="var(--muted)" font-family="Segoe UI, sans-serif">{esc(bf['label'])}</text>
      <rect x="0" y="52" width="{int(968 * bf['basic']/100)}" height="68" rx="12" fill="var(--ink)"/>
      <rect x="{int(968 * bf['basic']/100) + 8}" y="52" width="{int(968 * bf['allow']/100) - 8}" height="68" rx="12" fill="var(--track-muted)"/>
      <text x="{int(968 * bf['basic']/200)}" y="95" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{bf['basic']}% BASIC</text>
      <text x="{int(968 * bf['basic']/100) + int(968 * bf['allow']/200)}" y="95" font-size="24" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{bf['allow']}% ALLOWANCES</text>
      <text x="0" y="152" font-size="20" font-weight="600" fill="var(--muted)" font-family="Segoe UI, sans-serif">{esc(bf['note'])}</text>

      <text x="0" y="232" font-size="22" font-weight="900" fill="var(--green)" font-family="Segoe UI, sans-serif">{esc(af['label'])}</text>
      <rect x="0" y="250" width="{int(968 * af['basic']/100)}" height="68" rx="12" fill="var(--green)"/>
      <rect x="{int(968 * af['basic']/100) + 8}" y="250" width="{int(968 * af['allow']/100) - 8}" height="68" rx="12" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
      <text x="{int(968 * af['basic']/200)}" y="293" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{af['basic']}%+ WAGES</text>
      <text x="{int(968 * af['basic']/100) + int(968 * af['allow']/200)}" y="293" font-size="24" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">&lt;={af['allow']}% ALLOWANCES</text>
      <text x="0" y="350" font-size="20" font-weight="700" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(af['note'])}</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(rv['eyebrow'], rv['title'], rv['subtitle'])}<div class='rv-s'>{split_svg}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rv-s{flex:1;display:flex;align-items:center;}"))

    # Slides 3..7: Dedicated Visual Q&A Spreads
    for idx, qa in enumerate(qas, start=3):
        qbody = f"""
        <div class="qa-qblock">
          <div class="serif-accent qa-qnum">{esc(qa['qnum'])}</div>
          <h2 class="display-num qa-qtxt">{esc(qa['question'])}</h2>
        </div>
        <div class="qa-verdict">{esc(qa['verdict'])}</div>
        <p class="qa-ans">{esc(qa['answer'])}</p>
        <div class="qa-cav"><span>CAVEAT:</span> {esc(qa['caveat'])}</div>
        """
        qcss = """
        .qa-qblock { display:flex; gap:20px; align-items:flex-start; border-bottom:3px solid var(--ink); padding-bottom:24px; margin-bottom:28px; }
        .qa-qnum { font-size:82px; font-weight:900; color:var(--accent); line-height:0.86; flex-shrink:0; }
        .qa-qtxt { font-size:44px; font-weight:900; color:var(--ink-strong); line-height:1.1; }
        .qa-verdict { align-self:flex-start; background:var(--green); color:#FFFFFF; font-size:20px; font-weight:900; letter-spacing:1.2px; padding:10px 20px; border-radius:10px; margin-bottom:26px; }
        .qa-ans { flex:1; font-size:29px; font-weight:500; line-height:1.45; color:var(--ink); }
        .qa-cav { border-top:2px solid var(--hairline-strong); padding-top:18px; font-size:22px; line-height:1.38; color:var(--body); }
        .qa-cav span { font-weight:900; color:var(--accent); }
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=qbody, footer_text=m["footer_text"], extra_css=qcss))

    # Rapid Fire
    rp = data["rapid"]
    rp_rows = "".join(f'<div class="rp-r"><div class="rp-q">{esc(it["q"])}</div><div class="rp-a">{esc(it["a"])}</div></div>' for it in rp["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3 + len(qas), total_slides=total, body_html=f"{header_block(rp['eyebrow'], rp['title'])}<div class='rp-l'>{rp_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".rp-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rp-r{border-bottom:1.5px solid var(--hairline);padding:20px 0;}.rp-r:last-child{border-bottom:none;}.rp-q{font-size:25px;font-weight:800;color:var(--ink-strong);margin-bottom:8px;}.rp-a{font-size:23px;font-weight:800;color:var(--accent);}"))

    # Actions
    ac = data["actions"]
    ac_rows = "".join(f'<div class="ac-r"><div class="display-num ac-n">{esc(p["num"])}</div><div><div class="ac-t">{esc(p["title"])}</div><div class="ac-b">{esc(p["body"])}</div></div></div>' for p in ac["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4 + len(qas), total_slides=total, body_html=f"{header_block(ac['eyebrow'], ac['title'])}<div class='ac-l'>{ac_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ac-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ac-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ac-r:last-child{border-bottom:none;}.ac-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.ac-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ac-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=5 + len(qas)):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div>
    <div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div>
    <div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="FAQ",
        default_pptx_name="07_FAQ_Template.pptx",
        preview_slug="07_faq",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
