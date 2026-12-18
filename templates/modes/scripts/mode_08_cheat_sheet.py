"""Cheat Sheet Mode Carousel Builder (10-Slide Swiss Grid Reference Deck).

Visual Signature: Modular Swiss grids, stepped tax-bracket staircase SVG, capital gains
holding-period ruler bars, keep-vs-skip deduction tables, and decision tree.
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
        "mode_label": "CHEAT SHEET",
        "issue_code": "TAX REF 08",
        "footer_text": "BOOKMARK THIS SHEET  ·  CHEAT SHEET",
        "closing_footer_text": "SAVE  ·  SHARE  ·  FILE SMART",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "UNION BUDGET · NEW REGIME",
        "title": "Indian Income Tax & Capital Gains Cheat Sheet",
        "subtitle": "Slabs, ₹12.75L salaried tax-free threshold, LTCG 12.5%, STCG 20%, and regime picking in one crisp visual deck.",
        "highlights": [
            {"num": "₹12.75L", "lbl": "Salaried Tax-Free Limit (incl. ₹75k Std Ded.)"},
            {"num": "12.5%", "lbl": "Equity LTCG (>₹1.25L exempt)"},
            {"num": "20%", "lbl": "Equity STCG (<12 mo)"},
        ],
    },
    "slabs": {
        "eyebrow": "NEW TAX REGIME SLABS",
        "title": "The 7-Step Income Tax Staircase",
        "subtitle": "Up to ₹12 lakh taxable income pays ₹0 tax under Sec 87A rebate (normal income).",
        "steps": [
            {"band": "₹0 – ₹4L", "rate": "0%", "pct": 5},
            {"band": "₹4L – ₹8L", "rate": "5%", "pct": 18},
            {"band": "₹8L – ₹12L", "rate": "10%", "pct": 33},
            {"band": "₹12L – ₹16L", "rate": "15%", "pct": 50},
            {"band": "₹16L – ₹20L", "rate": "20%", "pct": 67},
            {"band": "₹20L – ₹24L", "rate": "25%", "pct": 83},
            {"band": "Above ₹24L", "rate": "30%", "pct": 100},
        ],
    },
    "rebate": {
        "eyebrow": "SALARIED MATH",
        "title": "How ₹12.75 Lakh Becomes Effectively Tax-Free",
        "blocks": [
            {"label": "Gross Salaried Income", "val": "₹12,75,000", "note": "Starting salary package"},
            {"label": "Less: Standard Deduction", "val": "− ₹75,000", "note": "Automatic deduction under New Regime"},
            {"label": "Net Taxable Income", "val": "₹12,00,000", "note": "Qualifies for full Sec 87A rebate"},
            {"label": "Final Normal Income Tax", "val": "₹0", "note": "Marginal relief cushions incomes just above ₹12L"},
        ],
    },
    "capgains": {
        "eyebrow": "CAPITAL GAINS MATRIX",
        "title": "Equity & Mutual Fund Tax Rules at a Glance",
        "short": {"tag": "SHORT TERM (< 12 MONTHS)", "rate": "20%", "note": "Flat STCG rate on listed equity & equity-oriented MFs."},
        "long": {"tag": "LONG TERM (>= 12 MONTHS)", "rate": "12.5%", "note": "Applies above ₹1.25 lakh annual LTCG exemption per FY."},
        "caveat": "Special-rate capital gains remain taxable even if salary is under the ₹12L rebate limit.",
    },
    "regimes": {
        "eyebrow": "OLD VS. NEW REGIME",
        "title": "Which Tax Regime Actually Wins for You?",
        "rows": [
            {"item": "Standard Deduction", "new": "₹75,000 (Salaried)", "old": "₹50,000"},
            {"item": "Sec 80C / 80D / HRA", "new": "Not available", "old": "Available (requires proofs)"},
            {"item": "Employer NPS (80CCD(2))", "new": "Up to 14% Basic allowed", "old": "10% Basic (14% Govt)"},
            {"item": "Best For", "new": "Most earners below ₹8L deductions", "old": "Very high HRA + home loan + 80C"},
        ],
    },
    "deductions": {
        "eyebrow": "DEDUCTION CHEAT CODE",
        "title": "What Still Saves Tax Under the New Regime",
        "items": [
            {"name": "₹75,000 Standard Deduction", "desc": "Automatic for all salaried taxpayers and family pensioners (₹25k)."},
            {"name": "Employer NPS (Sec 80CCD(2))", "desc": "Up to 14% of Basic+DA contributed via employer remains deductible."},
            {"name": "EPF & VPF Employer Share", "desc": "Within combined ₹7.5L annual cap with NPS & superannuation."},
        ],
    },
    "dates": {
        "eyebrow": "CALENDAR REMINDERS",
        "title": "4 Deadlines That Prevent Late Penalties",
        "dates": [
            {"dt": "15 JUN / SEP / DEC / MAR", "act": "Advance Tax Quarters (15% / 45% / 75% / 100%) if tax due > ₹10,000."},
            {"dt": "31 JULY", "act": "Standard ITR filing deadline for non-audit individuals."},
            {"dt": "31 DECEMBER", "act": "Belated or revised ITR cutoff (with late fee u/s 234F)."},
            {"dt": "31 MARCH", "act": "Last day for LTCG ₹1.25L tax-harvesting & FY investments."},
        ],
    },
    "mistakes": {
        "eyebrow": "COMMON ERRORS",
        "title": "Three Filing Traps to Dodge",
        "items": [
            {"t": "Assuming ₹12L Rebate Covers Equity Gains", "b": "Special capital-gains tax applies separately from normal slab rebate."},
            {"t": "Ignoring AIS & Form 26AS", "b": "Mismatched dividend or FD interest entries trigger automated tax notices."},
            {"t": "Missing 15-March Advance Tax on Gains", "b": "Late stock-sale taxes invite monthly 234B/234C interest penalties."},
        ],
    },
    "decision": {
        "eyebrow": "ONE-MINUTE DECISION RULE",
        "title": "How to Pick Your Regime in 30 Seconds",
        "steps": [
            {"q": "Step 1", "rule": "Add up genuine HRA + Home Loan Interest + 80C + 80D deductions."},
            {"q": "Step 2", "rule": "Compare total deductions against your break-even gap (~₹4L–₹8L+)."},
            {"q": "Step 3", "rule": "Use the official Income Tax portal calculator—switch cleanly before ITR deadline."},
        ],
    },
    "closing": {
        "eyebrow": "CHEAT SHEET RECAP & SOURCES",
        "title": "Simple Slabs, Fewer Paper Proofs",
        "takeaway": "New Regime gives salaried earners up to ₹12.75L tax-free normal income—just track special capital gains separately.",
        "sources": [
            "Press Information Bureau (PIB) — Union Budget New Tax Regime Highlights",
            "Income Tax Department / CBDT — Slabs, Sec 87A Rebate & Capital Gains Rules",
        ],
        "cta": "Save for tax season · Share with salaried colleagues",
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
    hl_html = "".join(f'<div class="cs-hl"><div class="display-num cs-hn">{esc(h["num"])}</div><div class="cs-hlb">{esc(h["lbl"])}</div></div>' for h in c["highlights"])
    body1 = f"""
    <div class="cs-top"><span>{esc(handle)}</span><span class="cs-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num cs-h1">{esc(c['title'])}</h1>
    <p class="cs-sub">{esc(c['subtitle'])}</p>
    <div class="cs-grid">{hl_html}</div>
    """
    css1 = """
    .cs-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:26px;font-size:21px;font-weight:900;color:var(--ink);}
    .cs-tg{color:var(--accent);letter-spacing:1.4px;}
    .cs-h1{font-size:68px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .cs-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:28px;}
    .cs-grid{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:3px solid var(--ink);}
    .cs-hl{display:grid;grid-template-columns:250px 1fr;gap:22px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:20px 0;}
    .cs-hl:last-child{border-bottom:none;}
    .cs-hn{font-size:64px;font-weight:900;color:var(--accent);line-height:1;}
    .cs-hlb{font-size:25px;font-weight:800;color:var(--ink-strong);line-height:1.3;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Stepped Staircase Slabs
    sl = data["slabs"]
    st_svg_rows = ""
    y = 14
    for s in sl["steps"]:
        bw = max(48, int(480 * s["pct"] / 100.0))
        st_svg_rows += f"""
        <text x="0" y="{y + 34}" font-size="24" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(s['band'])}</text>
        <rect x="260" y="{y + 6}" width="{bw}" height="40" rx="8" fill="var(--accent)"/>
        <text x="{260 + bw + 18}" y="{y + 35}" font-size="27" font-weight="900" fill="var(--ink-strong)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(s['rate'])}</text>
        """
        y += 92
    stair_svg = f'<svg viewBox="0 0 968 655" width="968" height="655" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{st_svg_rows}</svg>'
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(sl['eyebrow'], sl['title'], sl['subtitle'])}<div class='st-w'>{stair_svg}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".st-w{flex:1;display:flex;align-items:center;}"))

    # 3. Rebate Math Stack
    rb = data["rebate"]
    rb_rows = "".join(f'<div class="rb-r"><div class="rb-l"><div class="rb-lb">{esc(b["label"])}</div><div class="rb-nt">{esc(b["note"])}</div></div><div class="display-num rb-v">{esc(b["val"])}</div></div>' for b in rb["blocks"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(rb['eyebrow'], rb['title'])}<div class='rb-list'>{rb_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rb-list{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rb-r{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.rb-r:last-child{border-bottom:none;}.rb-lb{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:4px;}.rb-nt{font-size:20px;color:var(--muted);}.rb-v{font-size:48px;font-weight:900;color:var(--accent);}"))

    # 4. Capital Gains Matrix
    cg = data["capgains"]
    body4 = f"""
    {header_block(cg['eyebrow'], cg['title'])}
    <div class="cg-grid">
      <div class="cg-c"><div class="cg-t">{esc(cg['short']['tag'])}</div><div class="display-num cg-r" style="color:var(--accent);">{esc(cg['short']['rate'])}</div><p class="cg-n">{esc(cg['short']['note'])}</p></div>
      <div class="cg-sep"></div>
      <div class="cg-c"><div class="cg-t" style="color:var(--green);">{esc(cg['long']['tag'])}</div><div class="display-num cg-r" style="color:var(--green);">{esc(cg['long']['rate'])}</div><p class="cg-n">{esc(cg['long']['note'])}</p></div>
    </div>
    <div class="cg-cav">{esc(cg['caveat'])}</div>
    """
    css4 = editorial_head_css(47) + ".cg-grid{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:26px;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink);margin:16px 0 22px;padding:30px 0;}.cg-sep{background:var(--hairline-strong);}.cg-c{display:flex;flex-direction:column;justify-content:center;}.cg-t{font-size:20px;font-weight:900;color:var(--accent);letter-spacing:1.2px;margin-bottom:14px;}.cg-r{font-size:96px;font-weight:900;line-height:0.95;margin-bottom:18px;}.cg-n{font-size:24px;line-height:1.4;color:var(--body);}.cg-cav{font-size:22px;font-weight:800;color:var(--accent);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=body4, footer_text=m["footer_text"], extra_css=css4))

    # 5. Regime Matrix Table
    rg = data["regimes"]
    rg_rows = "".join(f'<div class="rg-row"><div class="rg-it">{esc(r["item"])}</div><div class="rg-nw">{esc(r["new"])}</div><div class="rg-ol">{esc(r["old"])}</div></div>' for r in rg["rows"])
    body5 = f"""{header_block(rg['eyebrow'], rg['title'])}<div class="rg-tbl"><div class="rg-hd"><div>FEATURE</div><div style="color:var(--green);">NEW REGIME</div><div>OLD REGIME</div></div>{rg_rows}</div>"""
    css5 = editorial_head_css(47) + ".rg-tbl{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:14px;}.rg-hd,.rg-row{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:18px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:18px 0;}.rg-hd{border-top:3px solid var(--ink);border-bottom:2px solid var(--ink);font-size:19px;font-weight:900;letter-spacing:1.2px;color:var(--ink);}.rg-it{font-size:23px;font-weight:900;color:var(--ink-strong);}.rg-nw{font-size:22px;font-weight:700;color:var(--green);}.rg-ol{font-size:22px;font-weight:500;color:var(--body);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=body5, footer_text=m["footer_text"], extra_css=css5))

    # 6. Deductions Left
    dd = data["deductions"]
    dd_rows = "".join(f'<div class="dd-r"><div class="dd-n">{esc(x["name"])}</div><div class="dd-d">{esc(x["desc"])}</div></div>' for x in dd["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(dd['eyebrow'], dd['title'])}<div class='dd-l'>{dd_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".dd-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dd-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.dd-r:last-child{border-bottom:none;}.dd-n{font-size:29px;font-weight:900;color:var(--green);margin-bottom:8px;}.dd-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 7. Deadlines
    dt = data["dates"]
    dt_rows = "".join(f'<div class="dt-r"><div class="mono dt-d">{esc(x["dt"])}</div><div class="dt-a">{esc(x["act"])}</div></div>' for x in dt["dates"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(dt['eyebrow'], dt['title'])}<div class='dt-l'>{dt_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dt-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dt-r{border-bottom:1.5px solid var(--hairline);padding:22px 0;}.dt-r:last-child{border-bottom:none;}.dt-d{font-size:22px;font-weight:900;color:var(--accent);margin-bottom:8px;}.dt-a{font-size:23px;line-height:1.38;color:var(--ink-strong);font-weight:600;}"))

    # 8. Mistakes
    ms = data["mistakes"]
    ms_rows = "".join(f'<div class="ms-r"><div class="ms-t">✕ &nbsp;{esc(x["t"])}</div><div class="ms-b">{esc(x["b"])}</div></div>' for x in ms["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(ms['eyebrow'], ms['title'])}<div class='ms-l'>{ms_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ms-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ms-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ms-r:last-child{border-bottom:none;}.ms-t{font-size:28px;font-weight:900;color:var(--accent);margin-bottom:8px;}.ms-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Decision Rule
    dc = data["decision"]
    dc_rows = "".join(f'<div class="dc-r"><div class="dc-q">{esc(s["q"])}</div><div class="dc-b">{esc(s["rule"])}</div></div>' for s in dc["steps"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(dc['eyebrow'], dc['title'])}<div class='dc-l'>{dc_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dc-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-left:5px solid var(--green);padding-left:26px;margin:20px 0 10px 16px;}.dc-r{border-bottom:1.5px solid var(--hairline);padding:22px 0;}.dc-r:last-child{border-bottom:none;}.dc-q{font-size:21px;font-weight:900;color:var(--green);letter-spacing:1.2px;margin-bottom:8px;}.dc-b{font-size:26px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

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
        mode_name="Cheat Sheet",
        default_pptx_name="08_Cheat_Sheet_Template.pptx",
        preview_slug="08_cheat_sheet",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
