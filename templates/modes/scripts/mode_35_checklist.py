"""
Mode 35 — CHECKLIST (RBI Digital Lending & KFS: 10-Point Borrower Safety Audit)
Visually unique layout: Clean verification ticket SVG + numbered green [✓] audit checkboxes across stages
(Pre-Signing KFS, APR & Fee Transparency, Cooling-Off Rights, Data Privacy & Red-Flag Detector).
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
        "mode_label": "CHECKLIST",
        "footer_text": "ACTIONABLE VERIFICATION • CHECKLIST",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "BORROWER SAFETY • RBI KFS RULES",
        "title": "Before You Tap ‘Accept’ on Any Loan App: 10-Point RBI Checklist",
        "subtitle": "From mandatory upfront Key Fact Statements (KFS) to penalty-free cooling-off exits—verify these 10 regulatory protections before borrowing a rupee.",
        "hero_badge": "RBI DIGITAL LENDING & KFS MANDATE",
    },
    "stages": [
        {
            "eyebrow": "PART 1 • BEFORE YOU SIGN (ITEMS 1–3)",
            "title": "Verify the Lender & Key Fact Statement First",
            "checks": [
                {"num": "01", "t": "Upfront Key Fact Statement (KFS) Issued", "b": "Mandatory standardized summary MUST reach you before clicking accept or executing any contract."},
                {"num": "02", "t": "Named RBI Regulated Entity (Bank / NBFC)", "b": "The app is only a tech LSP; check which licensed Bank or NBFC actually holds your loan on RBI’s list."},
                {"num": "03", "t": "Minimum 3-Working-Day KFS Validity", "b": "For loans of 7+ days, offered KFS terms remain valid for a minimum window so you aren’t rushed."},
            ],
        },
        {
            "eyebrow": "PART 2 • COST CLARITY (ITEMS 4–6)",
            "title": "Catch Hidden Charges Inside the APR Math",
            "checks": [
                {"num": "04", "t": "All-Inclusive Annual Percentage Rate (APR)", "b": "Must combine interest rate + processing fee + insurance + platform fee into one true annual percentage."},
                {"num": "05", "t": "Zero Direct App Fee Charged to You", "b": "Lending Service Providers (apps) cannot bill separate direct fees; everything routes via the Regulated Entity."},
                {"num": "06", "t": "Exact Net Disbursal & Non-Compounded Penalties", "b": "Upfront deductions & penal charges must be clearly itemized—no compounding interest on penalty fees."},
            ],
        },
        {
            "eyebrow": "PART 3 • EXIT & GRIEVANCE (ITEMS 7–8)",
            "title": "Know Your Cooling-Off Right Before Disbursal",
            "checks": [
                {"num": "07", "t": "Minimum 1+ Day Cooling-Off / Look-Up Exit", "b": "RBI rules guarantee an explicit cancellation window (not less than 1 day) with zero prepayment penalty—pay only principal + proportionate APR."},
                {"num": "08", "t": "Named Grievance Redressal Officer (GRO)", "b": "KFS must state the designated officer’s direct email/phone—escalate unresolved complaints on RBI CMS (cms.rbi.org.in)."},
            ],
        },
    ],
    "red_flags": {
        "eyebrow": "PART 4 • DATA & SAFETY (ITEMS 9–10)",
        "title": "Two Instant Walk-Away Triggers on Any Loan App",
        "items": [
            {"num": "09", "t": "Refuse Persistent Contact-List & Gallery Access", "b": "Apps may only take one-time camera/mic/location consent during KYC—never harvest your phonebook for harassment."},
            {"num": "10", "t": "Repay Only Into the Licensed Bank / NBFC Pool", "b": "Disbursal and EMI repayments flow directly between your bank account and the regulated entity—never transfer EMIs to random personal UPI IDs."},
        ],
    },
    "cool_off_math": {
        "eyebrow": "HOW COOLING-OFF WORKS IN PRACTICE",
        "title": "Changed Your Mind Within the Look-Up Window?",
        "stat": "0% PENALTY",
        "body": "Cancel digitally -> refund principal received -> pay only proportionate APR for days funds were held (plus explicitly pre-disclosed proportionate processing fee if any). Bundled insurance cancels too.",
    },
    "kfs_vs_ad": {
        "eyebrow": "MARKETING VS. LEGAL REALITY",
        "title": "Why Headline ‘1.5% Monthly’ Ads Hide 28%+ True APR",
        "left": {"val": "1.5%/mo", "lbl": "Banner Ad Copy (excludes processing & upfront cuts)", "col": "var(--muted)"},
        "right": {"val": "APR %", "lbl": "KFS Mandatory True Annualized Cost of Credit", "col": "var(--green)"},
    },
    "reporting": {
        "eyebrow": "IF AN APP CROSSES THE LINE",
        "title": "Three Documentation Habits That Win Escalations",
        "points": [
            {"num": "01", "t": "Download the KFS PDF & Sanction Letter Immediately", "b": "Apps occasionally hide screens after acceptance; save screenshots right away."},
            {"num": "02", "t": "Save All Bank UTR Numbers", "b": "Prove exact net amount received vs deducted charges."},
            {"num": "03", "t": "Log Complaint on Sachet / RBI CMS + Cyber 1930", "b": "Unlicensed apps threatening contacts fall straight under Sachet & Cyber Crime reporting."},
        ],
    },
    "quick_recap": {
        "eyebrow": "ONE-SCREEN SUMMARY",
        "title": "If Any App Skips the KFS — Close the App Immediately",
        "body": "No legitimate bank or NBFC-backed digital lender operates without an upfront Key Fact Statement, disclosed APR, Grievance Officer, and board-approved cooling-off policy.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "CHECKLIST SAVED",
        "title": "Five Minutes Checking Beats Five Months Regretting",
        "takeaway": "Bookmark this 10-point RBI KFS & cooling-off checklist—share it with friends or family before anyone downloads a quick-cash app.",
        "sources": [
            "Reserve Bank of India (RBI): Guidelines on Digital Lending & Harmonized Key Fact Statement (KFS)",
            "RBI Complaint Management System (cms.rbi.org.in) & Sachet Portal Rules",
        ],
        "cta": "Save this 10-point loan safety audit before accepting credit.",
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
    stages = data["stages"]
    rf = data["red_flags"]
    cm = data["cool_off_math"]
    ka = data["kfs_vs_ad"]
    rp = data["reporting"]
    qr = data["quick_recap"]
    extra = data.get("extra_slides", [])
    total = 7 + len(stages) + len(extra)
    slides: List[str] = []

    # 1. Cover with Ticket Checkmark Graphic SVG
    chk_svg = """
    <svg viewBox="0 0 968 235" width="968" height="235" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="70" y="34" width="245" height="72" rx="10" fill="var(--green)"/>
      <text x="192" y="79" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">✓ KFS UPFRONT</text>
      <rect x="361" y="34" width="246" height="72" rx="10" fill="var(--ink)"/>
      <text x="484" y="79" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">✓ TRUE APR %</text>
      <rect x="653" y="34" width="245" height="72" rx="10" fill="var(--accent)"/>
      <text x="775" y="79" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">✓ COOLING-OFF</text>
      <text x="484" y="168" font-size="24" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">10 MANDATORY RBI PROTECTIONS — AUDIT EVERY ONE</text>
    </svg>
    """
    body1 = f"""
    <div class="ck-top"><span>{esc(handle)}</span><span class="ck-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num ck-h1">{esc(c['title'])}</h1>
    <p class="ck-sub">{esc(c['subtitle'])}</p>
    <div class="ck-svg">{chk_svg}</div>
    <div class="ck-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .ck-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .ck-tg{color:var(--accent);letter-spacing:1.3px;}
    .ck-h1{font-size:60px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .ck-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .ck-svg{flex:1;display:flex;align-items:center;}
    .ck-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2-4. Checklist Stages
    for idx, st in enumerate(stages, start=2):
        rows = "".join(
            f'<div class="ck-r"><div class="ck-bx">{svg_icon("check", 28, "#FFFFFF", 3)}</div><div><div class="ck-t"><span class="display-num">{esc(c_i["num"])}.</span> {esc(c_i["t"])}</div><div class="ck-b">{esc(c_i["b"])}</div></div></div>'
            for c_i in st["checks"]
        )
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=f"{header_block(st['eyebrow'], st['title'])}<div class='ck-l'>{rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ck-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.ck-r{display:grid;grid-template-columns:48px 1fr;gap:18px;align-items:start;border-bottom:1.5px solid var(--hairline);padding:18px 0;}.ck-r:last-child{border-bottom:none;}.ck-bx{width:46px;height:46px;border-radius:10px;background:var(--green);display:flex;align-items:center;justify-content:center;margin-top:4px;}.ck-t{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.ck-t span{color:var(--green);margin-right:6px;}.ck-b{font-size:22px;line-height:1.4;color:var(--body);}"))

    # 5. Items 9-10 Walkaway Triggers
    cur = 2 + len(stages)
    rfrows = "".join(f'<div class="rf5-r"><div class="rf5-x">✕</div><div><div class="rf5-t">{esc(i["num"])}. {esc(i["t"])}</div><div class="rf5-b">{esc(i["b"])}</div></div></div>' for i in rf["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(rf['eyebrow'], rf['title'])}<div class='rf5-l'>{rfrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".rf5-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rf5-r{display:grid;grid-template-columns:56px 1fr;gap:20px;align-items:start;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.rf5-r:last-child{border-bottom:none;}.rf5-x{width:52px;height:52px;border-radius:10px;background:var(--accent);color:#FFFFFF;font-size:30px;font-weight:900;display:flex;align-items:center;justify-content:center;}.rf5-t{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.rf5-b{font-size:24px;line-height:1.42;color:var(--ink-strong);}"))
    cur += 1

    # 6. Cooling-Off Math Hero
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(cm['eyebrow'], cm['title'])}<div class='cm6'><div class='display-num cm6-s'>{esc(cm['stat'])}</div><p class='cm6-p'>{esc(cm['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".cm6{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.cm6-s{font-size:108px;font-weight:900;color:var(--green);line-height:0.95;margin-bottom:24px;}.cm6-p{font-size:28px;line-height:1.44;color:var(--ink-strong);}"))
    cur += 1

    # 7. Marketing vs KFS APR
    ka_body = f"""{header_block(ka['eyebrow'], ka['title'])}
    <div class="ka7">
      <div><div class="display-num ka7-v" style="color:{ka['left']['col']};">{esc(ka['left']['val'])}</div><div class="ka7-l">{esc(ka['left']['lbl'])}</div></div>
      <div class="ka7-d"></div>
      <div><div class="display-num ka7-v" style="color:{ka['right']['col']};">{esc(ka['right']['val'])}</div><div class="ka7-l">{esc(ka['right']['lbl'])}</div></div>
    </div>"""
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=ka_body, footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".ka7{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:3px solid var(--ink);margin-top:18px;padding-top:46px;}.ka7-d{background:var(--hairline-strong);}.ka7-v{font-size:84px;font-weight:900;line-height:0.95;margin-bottom:20px;}.ka7-l{font-size:25px;font-weight:700;line-height:1.4;color:var(--body);}"))
    cur += 1

    # 8. Escalation Playbook
    rp_rows = "".join(f'<div class="rp8-r"><div class="display-num rp8-n">{esc(p["num"])}</div><div><div class="rp8-t">{esc(p["t"])}</div><div class="rp8-b">{esc(p["b"])}</div></div></div>' for p in rp["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(rp['eyebrow'], rp['title'])}<div class='rp8-l'>{rp_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rp8-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.rp8-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:20px 0;}.rp8-r:last-child{border-bottom:none;}.rp8-n{font-size:58px;font-weight:900;color:var(--ink);line-height:0.95;}.rp8-t{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.rp8-b{font-size:23px;line-height:1.4;color:var(--body);}"))
    cur += 1

    # 9. Quick Rule
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(qr['eyebrow'], qr['title'])}<div class='qr9'><p class='qr9-p serif-accent'>{esc(qr['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".qr9{flex:1;display:flex;align-items:center;border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);margin-top:20px;}.qr9-p{font-size:33px;line-height:1.44;color:var(--ink-strong);}"))
    cur += 1

    for idx, spec in enumerate(extra, start=cur):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:32px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Checklist",
        default_pptx_name="35_Checklist_Template.pptx",
        preview_slug="35_checklist",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
