"""
Mode 20 — BEFORE / AFTER (India's Welfare Rail Before & After DBT + JAM Trinity)
Visually unique layout: Split editorial Before-vs-After transformation canvas—leaky multi-hop SVG pipeline vs
direct account transfer rail, paired top/bottom & split-column contrasts with ₹5.14L Cr savings macro plate.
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
        "mode_label": "BEFORE / AFTER",
        "footer_text": "SYSTEM TRANSFORMATION • BEFORE / AFTER",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "STRUCTURAL SHIFT • INDIA’S WELFARE RAIL",
        "title": "Welfare Plumbing: Before & After Direct Benefit Transfer",
        "subtitle": "How replacing paper muster rolls and multi-tier cash handlers with the JAM Trinity (Jan Dhan, Aadhaar, Mobile) plugged ₹5.14+ lakh crore in leakage.",
        "hero_badge": "₹54.9L CR+ SENT • ₹5.14L CR+ SAVED",
    },
    "plumbing_shift": {
        "eyebrow": "THE CORE MECHANISM CHANGE",
        "title": "From Multi-Hop Leakage to Direct Bank Settlement",
        "subtitle": "The plumbing mattered more than the slogan: money moved from Treasury directly into Aadhaar-seeded citizen accounts.",
    },
    "shifts": [
        {
            "num": "01",
            "domain": "COOKING GAS SUBSIDY (PAHAL / LPG)",
            "before": "Subsidized cylinders sold at artificially cheap shop prices, encouraging hoarding & black-market diversion to commercial hotels.",
            "after": "Every household pays market price; subsidy lands straight in bank accounts—weeding out millions of duplicate or ghost connections.",
            "gain": "DUPLICATE CONNECTIONS PRUNED",
        },
        {
            "num": "02",
            "domain": "RATION SHOPS (PDS & ONE NATION ONE RATION)",
            "before": "Locked to a single home-village dealer; migrant workers lost food access when they moved cities for jobs.",
            "after": "e-PoS Aadhaar authentication enables grain portability across states with electronic stock trails.",
            "gain": "PORTABILITY ACROSS STATE BORDERS",
        },
        {
            "num": "03",
            "domain": "RURAL WAGE PAYMENTS (MGNREGS)",
            "before": "Paper attendance muster rolls & cash middlemen delayed wages for weeks while fictitious names padded books.",
            "after": "Geo-tagged worksite checks plus Aadhaar-Payment Bridge push wages into worker-owned Jan Dhan accounts.",
            "gain": "TRACEABLE TREASURY TO BANK TRAIL",
        },
        {
            "num": "04",
            "domain": "STUDENT SCHOLARSHIPS & FARM SUPPORT",
            "before": "Multiple state/central portals let ghost institutions siphon funds; cheques cleared months after term fees were due.",
            "after": "National Scholarship Portal & PM-KISAN batch transfers hit seeded accounts directly on announced tranche dates.",
            "gain": "SIMULTANEOUS MILLION-FARMER PAYOUTS",
        },
        {
            "num": "05",
            "domain": "BANKING EXCLUSION BASELINE",
            "before": "Over half of adult citizens lacked formal zero-balance bank accounts—forcing benefits into cash envelopes.",
            "after": "56–59 crore+ Jan Dhan accounts paired with 144 crore+ Aadhaar IDs created near-universal last-mile rails.",
            "gain": "WOMEN HOLD >55% OF PMJDY ACCOUNTS",
        },
    ],
    "macro_ledger": {
        "eyebrow": "THE CUMULATIVE LEDGER (DBT BHARAT / PIB)",
        "title": "What 12+ Years of Direct Transfers Added Up To",
        "stats": [
            {"val": "₹54.9L Cr+", "lbl": "Cumulative Direct Benefit Transfers sent straight to citizens", "col": "var(--green)"},
            {"val": "₹5.14L Cr+", "lbl": "Estimated cumulative savings by plugging fake/duplicate leakage", "col": "var(--accent)"},
            {"val": "56–59 Cr+", "lbl": "Jan Dhan zero-balance bank accounts anchoring the last mile", "col": "var(--ink)"},
        ],
    },
    "remaining_gaps": {
        "eyebrow": "NO SYSTEM IS ZERO-FRICTION",
        "title": "Three Real-World Failures That Still Need Fixing",
        "points": [
            {"num": "01", "t": "Biometric Misfires for Manual Workers", "b": "Worn fingerprints or rural connectivity drops can still stall ration collection without robust OTP/iris fallbacks."},
            {"num": "02", "t": "Silent Aadhaar-NPCI Seeding Glitches", "b": "A citizen with two bank accounts may see money route to an old dormant branch they rarely visit."},
            {"num": "03", "t": "Grievance Redressal Latency", "b": "Wrongly flagged deletions take too long for vulnerable families to appeal and restore locally."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "BEFORE / AFTER TAKEAWAY",
        "title": "Architecture Beat Policing",
        "takeaway": "India didn’t fix welfare leakage by hiring more inspectors—it re-engineered the pipe so subsidies only flow to verified, de-duplicated accounts.",
        "sources": [
            "DBT Bharat Official Portal (Cumulative Transfers & Savings Ledger)",
            "PIB / Ministry of Finance Financial Inclusion & PMJDY Milestones",
            "UIDAI Aadhaar Enrolment Saturation Briefs",
        ],
        "cta": "Save this Before & After breakdown of India’s JAM public infrastructure.",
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
    ps = data["plumbing_shift"]
    shifts = data["shifts"]
    ml = data["macro_ledger"]
    rg = data["remaining_gaps"]
    extra = data.get("extra_slides", [])
    total = 5 + len(shifts) + len(extra)
    slides: List[str] = []

    # 1. Cover with SVG Pipe Comparison
    pipe_svg = """
    <svg viewBox="0 0 968 290" width="968" height="290" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Before leaky hops -->
      <text x="20" y="34" font-size="19" font-weight="900" fill="var(--accent)" font-family="Segoe UI, sans-serif">BEFORE • MULTI-HOP LEAKY CASH</text>
      <rect x="20" y="52" width="180" height="58" rx="8" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <text x="110" y="88" font-size="18" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">TREASURY</text>
      <line x1="206" y1="81" x2="262" y2="81" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 5"/>
      <rect x="268" y="52" width="250" height="58" rx="8" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <text x="393" y="88" font-size="18" font-weight="800" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">MIDDLEMEN / CASH</text>
      <line x1="524" y1="81" x2="580" y2="81" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 5"/>
      <text x="393" y="136" font-size="18" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">↓ GHOSTS &amp; DELAYS</text>
      <rect x="586" y="52" width="250" height="58" rx="8" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <text x="711" y="88" font-size="18" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">PARTIAL DELIVERY</text>

      <!-- After direct rail -->
      <text x="20" y="182" font-size="19" font-weight="900" fill="var(--green)" font-family="Segoe UI, sans-serif">AFTER • DIRECT JAM RAIL</text>
      <rect x="20" y="200" width="210" height="66" rx="10" fill="var(--ink)"/>
      <text x="125" y="240" font-size="21" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">TREASURY / DBT</text>
      <line x1="236" y1="233" x2="626" y2="233" stroke="var(--green)" stroke-width="7" stroke-linecap="round"/>
      <polygon points="622,220 650,233 622,246" fill="var(--green)"/>
      <text x="436" y="220" font-size="18" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">AADHAAR + NPCI BRIDGE</text>
      <rect x="656" y="200" width="286" height="66" rx="10" fill="var(--green)"/>
      <text x="799" y="240" font-size="21" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">YOUR BANK ACCOUNT</text>
    </svg>
    """
    body1 = f"""
    <div class="ba-top"><span>{esc(handle)}</span><span class="ba-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num ba-h1">{esc(c['title'])}</h1>
    <p class="ba-sub">{esc(c['subtitle'])}</p>
    <div class="ba-svg">{pipe_svg}</div>
    <div class="ba-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .ba-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .ba-tg{color:var(--accent);letter-spacing:1.3px;}
    .ba-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .ba-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .ba-svg{flex:1;display:flex;align-items:center;}
    .ba-bdg{align-self:flex-start;background:var(--green);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Structural Shift Split
    split_body = f"""{header_block(ps['eyebrow'], ps['title'], ps['subtitle'])}
    <div class="sp-grid">
      <div class="sp-col sp-b">
        <div class="sp-tag" style="color:var(--accent);">OLD ERA (PRE-2014)</div>
        <ul class="sp-ul">
          <li>• Subsidies baked into physical goods prices</li>
          <li>• Paper identity checks at local counters</li>
          <li>• Physical cash disbursed down 4–5 tiers</li>
          <li>• Duplicate &amp; ghost names inflated rolls</li>
        </ul>
      </div>
      <div class="sp-div"></div>
      <div class="sp-col sp-a">
        <div class="sp-tag" style="color:var(--green);">JAM ERA (POST-DBT)</div>
        <ul class="sp-ul">
          <li>• Goods priced cleanly; money transferred separately</li>
          <li>• Aadhaar biometric/e-KYC de-duplication</li>
          <li>• Direct treasury credit via NPCI rails</li>
          <li>• Instant SMS trail on citizen mobile numbers</li>
        </ul>
      </div>
    </div>
    """
    split_css = editorial_head_css(47) + ".sp-grid{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:3px solid var(--ink);margin-top:16px;padding-top:34px;}.sp-div{background:var(--hairline-strong);}.sp-tag{font-size:21px;font-weight:900;letter-spacing:1.3px;margin-bottom:20px;}.sp-ul{list-style:none;display:flex;flex-direction:column;gap:22px;font-size:25px;line-height:1.4;color:var(--ink-strong);font-weight:600;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=split_body, footer_text=m["footer_text"], extra_css=split_css))

    # 3-7. Individual Before/After Transformations
    for idx, sh in enumerate(shifts, start=3):
        sbody = f"""
        <div class="sh-hd">
          <span class="display-num sh-n">{esc(sh['num'])}</span>
          <span class="sh-dm">{esc(sh['domain'])}</span>
        </div>
        <div class="sh-stack">
          <div class="sh-blk" style="border-left-color:var(--accent);">
            <div class="sh-lbl" style="color:var(--accent);">BEFORE</div>
            <div class="sh-txt" style="color:var(--muted);">{esc(sh['before'])}</div>
          </div>
          <div class="sh-blk" style="border-left-color:var(--green);">
            <div class="sh-lbl" style="color:var(--green);">AFTER</div>
            <div class="sh-txt" style="color:var(--ink-strong);font-weight:800;">{esc(sh['after'])}</div>
          </div>
        </div>
        <div class="sh-gain"><span>OUTCOME:</span> {esc(sh['gain'])}</div>
        """
        scss = """
        .sh-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:22px;}
        .sh-n{font-size:66px;font-weight:900;color:var(--ink);line-height:0.9;}
        .sh-dm{font-size:19px;font-weight:900;letter-spacing:1.2px;color:var(--accent);text-align:right;max-width:660px;}
        .sh-stack{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:22px;}
        .sh-blk{border-left:6px solid;padding-left:24px;}
        .sh-lbl{font-size:20px;font-weight:900;letter-spacing:1.4px;margin-bottom:10px;}
        .sh-txt{font-size:30px;line-height:1.36;}
        .sh-gain{border-top:2px solid var(--ink);padding-top:18px;font-size:22px;font-weight:800;color:var(--green);letter-spacing:0.6px;}
        .sh-gain span{color:var(--muted);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=sbody, footer_text=m["footer_text"], extra_css=scss))

    # 8. Macro Ledger Plate
    s_ml = 3 + len(shifts)
    ml_rows = "".join(f'<div class="ml-r"><div class="display-num ml-v" style="color:{st["col"]};">{esc(st["val"])}</div><div class="ml-l">{esc(st["lbl"])}</div></div>' for st in ml["stats"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_ml, total_slides=total, body_html=f"{header_block(ml['eyebrow'], ml['title'])}<div class='ml-g'>{ml_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".ml-g{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ml-r{border-bottom:1.5px solid var(--hairline);padding:18px 0;}.ml-r:last-child{border-bottom:none;}.ml-v{font-size:74px;font-weight:900;line-height:0.95;margin-bottom:8px;}.ml-l{font-size:24px;font-weight:600;color:var(--body);line-height:1.38;}"))

    # 9. Remaining Friction
    s_rg = s_ml + 1
    r_rows = "".join(f'<div class="rg-r"><div class="display-num rg-n">{esc(p["num"])}</div><div><div class="rg-t">{esc(p["t"])}</div><div class="rg-b">{esc(p["b"])}</div></div></div>' for p in rg["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_rg, total_slides=total, body_html=f"{header_block(rg['eyebrow'], rg['title'])}<div class='rg-l'>{r_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rg-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.rg-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.rg-r:last-child{border-bottom:none;}.rg-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.rg-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.rg-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_rg + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Before / After",
        default_pptx_name="20_Before_After_Template.pptx",
        preview_slug="20_before_after",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
