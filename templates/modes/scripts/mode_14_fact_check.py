"""Fact Check / Data Check Mode Carousel Builder (10-Slide Forensic Audit Dossier).

Visual Signature: Claim quote-tape, semicircular Truth/Context Verdict Meter SVG,
numerator-vs-denominator breakdown, peer debt-to-GDP calibration, and source audit.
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
        "mode_label": "FACT CHECK",
        "issue_code": "AUDIT 14",
        "footer_text": "PRIMARY DATA AUDIT  ·  FACT CHECK",
        "closing_footer_text": "SAVE  ·  SHARE  ·  VERIFY CLAIMS",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "RBI FINANCIAL STABILITY REPORT",
        "claim_quote": "“Indian households are drowning in record-breaking debt like Western economies.”",
        "title": "Fact-Checking India’s Household Debt Narrative",
        "verdict_badge": "VERDICT: NEEDS CONTEXT",
        "sub": "Rising fast toward ~45.9% of GDP, yet still structurally far lower than advanced peers — here is the full RBI audit.",
    },
    "meter": {
        "eyebrow": "THE VERDICT METER",
        "title": "Rising Rapidly — Not Yet a Systemic Debt Crisis",
        "rating": "MISSING CONTEXT",
        "explain": "Household debt rose from 41.3% of GDP (Mar 2025, Dec 2025 FSR) toward 45.5%–45.9% of GDP in 2026 cycles—significant growth, yet well below major peer averages.",
    },
    "numbers": {
        "eyebrow": "WHAT RBI ACTUALLY REPORTED",
        "title": "Three Anchor Ratios From the FSR Audit",
        "rows": [
            {"num": "41.3%", "label": "Household Debt / GDP (End-Mar 2025, Dec 2025 FSR)", "note": "Baseline official FSR benchmark"},
            {"num": "~45.9%", "label": "Household Debt / GDP (2026 FSR Cycles)", "note": "Driven by retail & digital-backed credit growth"},
            {"num": "~6.0%", "label": "Net Financial Savings / GDP", "note": "Recovered as households balanced debt with assets"},
        ],
    },
    "who": {
        "eyebrow": "BORROWER QUALITY",
        "title": "Who Actually Took On the New Debt?",
        "points": [
            {"t": "Skewed Toward Prime & Above Borrowers", "b": "RBI’s FSR notes bulk of retail expansion sits with higher-rated credit profiles."},
            {"t": "Asset-Backed Housing Leads Value", "b": "Mortgages build long-term housing equity, unlike pure consumption borrowing."},
            {"t": "Watch Pocket: Small Unsecured Personal Loans", "b": "Sub-₹50,000 digital personal loans drew RBI risk-weight tightening."},
        ],
    },
    "peers": {
        "eyebrow": "GLOBAL CALIBRATION",
        "title": "Why Denominator Context Changes the Headline",
        "bars": [
            {"country": "India (Mar 2025 FSR)", "pct": 41.3, "disp": "41.3% GDP"},
            {"country": "India (2026 Trend)", "pct": 45.9, "disp": "~45.9% GDP"},
            {"country": "Peer Emerging & Major Economies", "pct": 75.0, "disp": "60%–100%+ GDP"},
        ],
        "note": "India’s debt-to-GDP sits materially below major advanced & many emerging markets—though the speed of growth matters.",
    },
    "split": {
        "eyebrow": "GOOD DEBT VS. RISKY DEBT",
        "title": "Not All Household Loans Carry Equal Risk",
        "left": {"tag": "PRODUCTIVE / SECURED", "items": ["Home loans & Loans Against Property", "MSME working-capital loans", "Vehicle & gold-backed credit"]},
        "right": {"tag": "WATCHLIST / UNSECURED", "items": ["Repeat small-ticket digital personal loans", "Revolving credit card balances", "Leveraged F&O speculation"]},
    },
    "rbi_action": {
        "eyebrow": "REGULATORY GUARDRAILS",
        "title": "How RBI Pre-Emptively Stepped In",
        "items": [
            {"title": "Higher Risk Weights on Unsecured Credit", "body": "Forced banks & NBFCs to hold extra capital buffers against consumer loans."},
            {"title": "Stricter Digital Lending Guidelines", "body": "Required transparent Key Fact Statements (KFS) & direct bank-to-borrower flows."},
        ],
    },
    "claims": {
        "eyebrow": "CLAIM-BY-CLAIM LEDGER",
        "title": "Checking 3 Viral Social Media Lines",
        "rows": [
            {"claim": "“Debt is growing faster than GDP”", "status": "TRUE", "note": "Moved from ~41.3% toward ~45.9% of GDP."},
            {"claim": "“Savings vanished completely”", "status": "FALSE", "note": "Net financial savings recovered near ~6% of GDP."},
            {"claim": "“India equals US/China debt”", "status": "FALSE", "note": "Major peers carry far higher household debt ratios."},
        ],
    },
    "verdict_summary": {
        "eyebrow": "HOW TO READ HEADLINES",
        "title": "Separate Growth Rate From Crisis Threshold",
        "points": [
            "Check whether the loan buys an asset (home) or funds monthly survival",
            "Watch small-ticket delinquency ratios, not just total outstanding credit",
            "Track household net wealth (financial + physical assets minus debt)",
        ],
    },
    "closing": {
        "eyebrow": "AUDIT VERDICT & SOURCES",
        "title": "Verify the Ratio Before Sharing Panic",
        "takeaway": "India’s household debt rose toward ~45.9% of GDP—warranting careful monitoring in unsecured loans, not alarmist comparisons to 80%+ global peers.",
        "sources": [
            "Reserve Bank of India (RBI) — Financial Stability Reports (Dec 2025 & 2026 Cycles)",
            "Parliament / Sansad Replies & Macro Indicators Data (2025–26)",
        ],
        "cta": "Save this fact-check · Share to counter viral half-truths",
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
    body1 = f"""
    <div class="fc1-top"><span>{esc(handle)}</span><span class="fc1-tg">{esc(c['tag'])}</span></div>
    <div class="fc1-tape serif-accent">{esc(c['claim_quote'])}</div>
    <h1 class="display-num fc1-h1">{esc(c['title'])}</h1>
    <p class="fc1-sub">{esc(c['sub'])}</p>
    <div class="fc1-bdg">{esc(c['verdict_badge'])}</div>
    """
    css1 = """
    .fc1-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:26px;font-size:21px;font-weight:900;color:var(--ink);}
    .fc1-tg{color:var(--accent);letter-spacing:1.3px;}
    .fc1-tape{border-left:6px solid var(--accent);padding:16px 22px;background:var(--accent-soft);font-size:30px;line-height:1.35;color:var(--ink-strong);margin-bottom:28px;}
    .fc1-h1{font-size:66px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:20px;}
    .fc1-sub{flex:1;font-size:26px;line-height:1.4;color:var(--body);}
    .fc1-bdg{align-self:flex-start;background:var(--panel-dark);color:var(--panel-dark-gold);font-size:24px;font-weight:900;letter-spacing:1.5px;padding:16px 28px;border-radius:12px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Semicircular Verdict Meter
    mt = data["meter"]
    meter_svg = f"""
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <path d="M 164 310 A 320 320 0 0 1 364 40" fill="none" stroke="var(--accent)" stroke-width="46"/>
      <path d="M 378 36 A 320 320 0 0 1 590 36" fill="none" stroke="var(--gold)" stroke-width="46"/>
      <path d="M 604 40 A 320 320 0 0 1 804 310" fill="none" stroke="var(--green)" stroke-width="46"/>
      <line x1="484" y1="310" x2="484" y2="80" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/>
      <circle cx="484" cy="310" r="24" fill="var(--ink)"/>
      <text x="164" y="360" font-size="20" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">FALSE</text>
      <text x="484" y="365" font-size="22" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(mt['rating'])}</text>
      <text x="804" y="360" font-size="20" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">TRUE</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(mt['eyebrow'], mt['title'])}<div class='mt2-s'>{meter_svg}</div><p class='mt2-p'>{esc(mt['explain'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".mt2-s{flex:1;display:flex;align-items:center;}.mt2-p{border-top:2px solid var(--ink);padding-top:22px;font-size:25px;line-height:1.42;color:var(--body);font-weight:500;}"))

    # 3. Anchor Ratios
    nb = data["numbers"]
    n_rows = "".join(f'<div class="nb-r"><div class="display-num nb-v">{esc(r["num"])}</div><div><div class="nb-l">{esc(r["label"])}</div><div class="nb-n">{esc(r["note"])}</div></div></div>' for r in nb["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(nb['eyebrow'], nb['title'])}<div class='nb-lwrap'>{n_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".nb-lwrap{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.nb-r{display:grid;grid-template-columns:230px 1fr;gap:22px;border-bottom:1.5px solid var(--hairline);padding:24px 0;align-items:center;}.nb-r:last-child{border-bottom:none;}.nb-v{font-size:68px;font-weight:900;color:var(--accent);line-height:0.95;}.nb-l{font-size:25px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.nb-n{font-size:21px;color:var(--muted);}"))

    # 4. Borrower Quality
    wh = data["who"]
    w_rows = "".join(f'<div class="wh-r"><div class="wh-t">{esc(p["t"])}</div><div class="wh-b">{esc(p["b"])}</div></div>' for p in wh["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(wh['eyebrow'], wh['title'])}<div class='wh-l'>{w_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".wh-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.wh-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.wh-r:last-child{border-bottom:none;}.wh-t{font-size:29px;font-weight:900;color:var(--green);margin-bottom:8px;}.wh-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 5. Peer Bars
    pr = data["peers"]
    pr_rows = ""
    y = 20
    for i, b in enumerate(pr["bars"]):
        w = int(660 * (b["pct"] / 85.0))
        col = "var(--ink)" if i == 0 else ("var(--accent)" if i == 1 else "var(--green)")
        pr_rows += f"""
        <text x="0" y="{y + 24}" font-size="23" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(b['country'])}</text>
        <rect x="0" y="{y + 38}" width="660" height="32" rx="10" fill="var(--track-muted)"/>
        <rect x="0" y="{y + 38}" width="{w}" height="32" rx="10" fill="{col}"/>
        <text x="682" y="{y + 62}" font-size="25" font-weight="900" fill="{col}" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b['disp'])}</text>
        """
        y += 126
    p_svg = f'<svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{pr_rows}</svg>'
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(pr['eyebrow'], pr['title'])}<div class='pr-s'>{p_svg}</div><p class='pr-n'>{esc(pr['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".pr-s{flex:1;display:flex;align-items:center;}.pr-n{border-top:2px solid var(--ink);padding-top:18px;font-size:23px;font-weight:700;color:var(--body);line-height:1.38;}"))

    # 6. Good vs Risky Debt
    sp = data["split"]
    l_it = "".join(f'<div class="sp-i">✓ &nbsp;{esc(x)}</div>' for x in sp["left"]["items"])
    r_it = "".join(f'<div class="sp-i">! &nbsp;{esc(x)}</div>' for x in sp["right"]["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(sp['eyebrow'], sp['title'])}<div class='sp-g'><div><div class='sp-h' style='color:var(--green);border-color:var(--green);'>{esc(sp['left']['tag'])}</div><div class='sp-l'>{l_it}</div></div><div class='sp-s'></div><div><div class='sp-h' style='color:var(--accent);border-color:var(--accent);'>{esc(sp['right']['tag'])}</div><div class='sp-l'>{r_it}</div></div></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".sp-g{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:26px;margin-top:18px;}.sp-s{background:var(--hairline-strong);}.sp-h{font-size:20px;font-weight:900;letter-spacing:1.3px;border-bottom:3px solid;padding-bottom:12px;margin-bottom:24px;}.sp-l{display:flex;flex-direction:column;gap:28px;font-size:25px;font-weight:700;line-height:1.35;color:var(--ink-strong);}"))

    # 7. RBI Guardrails
    ra = data["rbi_action"]
    ra_rows = "".join(f'<div class="ra-r"><div class="ra-t">{esc(x["title"])}</div><div class="ra-b">{esc(x["body"])}</div></div>' for x in ra["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(ra['eyebrow'], ra['title'])}<div class='ra-l'>{ra_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ra-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ra-r{border-bottom:1.5px solid var(--hairline);padding:34px 0;}.ra-r:last-child{border-bottom:none;}.ra-t{font-size:32px;font-weight:900;color:var(--accent);margin-bottom:12px;}.ra-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 8. Claim-by-Claim Audit Ledger
    clm = data["claims"]
    c_rows = "".join(
        f'<div class="clm-r"><div class="clm-c">{esc(r["claim"])}</div><div class="clm-st" style="color:{"var(--green)" if r["status"]=="TRUE" else "var(--accent)"};">{esc(r["status"])}</div><div class="clm-n">{esc(r["note"])}</div></div>'
        for r in clm["rows"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(clm['eyebrow'], clm['title'])}<div class='clm-l'>{c_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".clm-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.clm-r{border-bottom:1.5px solid var(--hairline);padding:20px 0;}.clm-r:last-child{border-bottom:none;}.clm-c{font-size:25px;font-weight:800;color:var(--ink-strong);margin-bottom:6px;}.clm-st{font-size:22px;font-weight:900;letter-spacing:1.2px;margin-bottom:6px;}.clm-n{font-size:22px;line-height:1.36;color:var(--body);}"))

    # 9. How to Read Headlines
    vs = data["verdict_summary"]
    vs_rows = "".join(f'<div class="vs-r"><span class="display-num vs-n">0{i+1}</span><span class="vs-t">{esc(p)}</span></div>' for i, p in enumerate(vs["points"]))
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(vs['eyebrow'], vs['title'])}<div class='vs-l'>{vs_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".vs-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.vs-r{display:grid;grid-template-columns:80px 1fr;gap:20px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.vs-r:last-child{border-bottom:none;}.vs-n{font-size:58px;font-weight:900;color:var(--accent);line-height:1;}.vs-t{font-size:27px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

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
        mode_name="Fact Check",
        default_pptx_name="14_Fact_Check_Template.pptx",
        preview_slug="14_fact_check",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
