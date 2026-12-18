"""
Mode 26 — WINNERS & LOSERS (Strong Dollar vs. Soft Rupee: Who Gains, Who Pays)
Visually unique layout: Balance-beam tug-of-war SVG, two-sided Gain/Squeeze balance sheet,
individual beneficiary & exposed sector plates, and RBI smoothing mechanics.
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
        "mode_label": "WINNERS & LOSERS",
        "footer_text": "ASYMMETRIC IMPACT • WINNERS & LOSERS",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "CURRENCY DYNAMICS • WINNERS & LOSERS",
        "title": "When the Rupee Softens vs. USD: Who Wins, Who Gets Squeezed",
        "subtitle": "Every 1–2 rupee slide against the US dollar creates immediate winners in Bengaluru & Kochi—and quiet margin pain for importers, oil refiners & overseas students.",
        "hero_badge": "EXPORT TAILWIND VS. IMPORT BILL",
    },
    "ledger_overview": {
        "eyebrow": "THE SPLIT LEDGER",
        "title": "Same Exchange Rate, Opposite Cash-Flow Effects",
        "winners": ["IT, GCC & SaaS Exporters", "NRI Remittance Families", "Export Pharma & Textiles"],
        "losers": ["Imported Crude & LNG Buyers", "Students Paying USD Tuition", "Unhedged Foreign-Debt Firms"],
    },
    "winner_plates": [
        {
            "tag": "WINNER 01 • SERVICES EXPORTS",
            "title": "IT, GCC & Consulting Earn USD, Pay Salaries in INR",
            "mech": "Revenues billed to US/European clients convert into more rupees per dollar while engineering & campus rents stay rupee-denominated.",
            "catch": "Competitive clients sometimes ask for rate cuts—so pure margin upside shrinks over multi-year renewals.",
        },
        {
            "tag": "WINNER 02 • HOUSEHOLD REMITTANCES",
            "title": "India Receives Over $125B+ Yearly—Worth More at Home",
            "mech": "Families receiving monthly dollars from the US or Gulf-pegged currencies see immediate extra rupee purchasing power at local branches.",
            "catch": "Local inflation on imported electronics partly offsets the windfall.",
        },
        {
            "tag": "WINNER 03 • PHARMA, TEXTILES & SPECIALTY CHEMICALS",
            "title": "Indian Factory Goods Stay Cheaper vs. Competing Currencies",
            "mech": "When Asian peers depreciate together, a soft rupee protects price competitiveness—provided imported active ingredients aren’t dollar-heavy.",
            "catch": "High import-content exporters (like electronics assembly) gain much less net value.",
        },
    ],
    "loser_plates": [
        {
            "tag": "SQUEEZED 01 • ENERGY & FERTILIZER IMPORTS",
            "title": "India Imports ~85%+ Crude Oil Needs in Dollars",
            "mech": "A higher USD/INR pushes up landed refinery crude cost, LNG bills & imported DAP/urea fertilizers—pressuring either retail pump prices or govt subsidy budgets.",
            "buffer": "Diversified crude sourcing & lower global Brent prices help cushion the currency hit.",
        },
        {
            "tag": "SQUEEZED 02 • FOREIGN TUITION & TRAVEL",
            "title": "Overseas University Fees Compound in Rupee Terms",
            "mech": "Families funding multi-year degrees in USD/GBP face an automatic budget jump plus 20% TCS compliance above annual LRS thresholds.",
            "buffer": "Pre-locking foreign currency accounts or local education loans helps manage timing.",
        },
        {
            "tag": "SQUEEZED 03 • IMPORTED TECH & UNHEDGED BORROWERS",
            "title": "Cloud Servers, GPUs & Dollar ECB Debt Cost More",
            "mech": "Firms buying GPUs, SaaS tools or servicing unhedged overseas External Commercial Borrowings (ECBs) suffer instant balance-sheet translation losses.",
            "buffer": "RBI rules push major corporates toward natural export hedges or forward swaps.",
        },
    ],
    "rbi_role": {
        "eyebrow": "THE STABILIZER IN THE MIDDLE",
        "title": "Why RBI Smooths Volatility Without Defending a Fixed Number",
        "points": [
            {"num": "01", "t": "No Artificial Peg", "b": "Burning $50B–$100B+ trying to freeze one exact exchange rate ruins competitiveness when Asian peers drop."},
            {"num": "02", "t": "Preventing Panic Jumps", "b": "With ~$698B–$785B reserves across 2026 cycles, RBI supplies dollars on jerky days so importers & exporters can hedge calmly."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "WINNERS & LOSERS WRAP-UP",
        "title": "Follow the Import Content, Not Just the Ticker",
        "takeaway": "A softer rupee rewards labor-heavy exporters and remittance families—while taxing energy importers, overseas budgets, and unhedged dollar borrowers.",
        "sources": [
            "Reserve Bank of India (RBI) Bulletin & External Sector Assessment",
            "Ministry of Commerce / Petroleum Planning & Analysis Cell Import Trends",
        ],
        "cta": "Save this guide to evaluate how any rupee headline hits different sectors.",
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
    lo = data["ledger_overview"]
    wp = data["winner_plates"]
    lp = data["loser_plates"]
    rb = data["rbi_role"]
    extra = data.get("extra_slides", [])
    total = 4 + len(wp) + len(lp) + len(extra)
    slides: List[str] = []

    # 1. Cover with Split Tug SVG
    tug_svg = """
    <svg viewBox="0 0 968 240" width="968" height="240" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="70" y1="120" x2="430" y2="120" stroke="var(--green)" stroke-width="8" stroke-linecap="round"/>
      <polygon points="78,104 42,120 78,136" fill="var(--green)"/>
      <circle cx="484" cy="120" r="36" fill="var(--ink)"/>
      <text x="484" y="129" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">FX</text>
      <line x1="538" y1="120" x2="898" y2="120" stroke="var(--accent)" stroke-width="8" stroke-linecap="round"/>
      <polygon points="890,104 926,120 890,136" fill="var(--accent)"/>
      <text x="240" y="72" font-size="23" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">NET GAINERS</text>
      <text x="240" y="176" font-size="19" font-weight="700" fill="var(--body)" text-anchor="middle" font-family="Segoe UI, sans-serif">IT • GCC • Remittances</text>
      <text x="728" y="72" font-size="23" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">MARGIN SQUEEZE</text>
      <text x="728" y="176" font-size="19" font-weight="700" fill="var(--body)" text-anchor="middle" font-family="Segoe UI, sans-serif">Crude • Tuition • Imported GPUs</text>
    </svg>
    """
    body1 = f"""
    <div class="wl-top"><span>{esc(handle)}</span><span class="wl-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num wl-h1">{esc(c['title'])}</h1>
    <p class="wl-sub">{esc(c['subtitle'])}</p>
    <div class="wl-svg">{tug_svg}</div>
    <div class="wl-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .wl-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .wl-tg{color:var(--accent);letter-spacing:1.3px;}
    .wl-h1{font-size:62px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .wl-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .wl-svg{flex:1;display:flex;align-items:center;}
    .wl-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Split Overview Ledger
    w_li = "".join(f'<li>+ {esc(w)}</li>' for w in lo["winners"])
    l_li = "".join(f'<li>− {esc(l)}</li>' for l in lo["losers"])
    body2 = f"""{header_block(lo['eyebrow'], lo['title'])}
    <div class="lo-g">
      <div class="lo-c"><div class="lo-h" style="color:var(--green);border-bottom-color:var(--green);">WINNERS (TAILWIND)</div><ul class="lo-u" style="color:var(--green);">{w_li}</ul></div>
      <div class="lo-d"></div>
      <div class="lo-c"><div class="lo-h" style="color:var(--accent);border-bottom-color:var(--accent);">LOSERS (COST PRESSURE)</div><ul class="lo-u" style="color:var(--accent);">{l_li}</ul></div>
    </div>
    """
    css2 = editorial_head_css(48) + ".lo-g{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:2px solid var(--ink);margin-top:16px;padding-top:34px;}.lo-d{background:var(--hairline-strong);}.lo-h{font-size:21px;font-weight:900;letter-spacing:1.2px;border-bottom:3px solid;padding-bottom:12px;margin-bottom:24px;}.lo-u{list-style:none;display:flex;flex-direction:column;gap:28px;font-size:28px;font-weight:900;line-height:1.3;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3-5. Winners
    for idx, w in enumerate(wp, start=3):
        pbody = f"""
        <div class="pl-tg" style="color:var(--green);">{esc(w['tag'])}</div>
        <h2 class="pl-hd">{esc(w['title'])}</h2>
        <div class="pl-mid" style="border-left-color:var(--green);"><p class="pl-b">{esc(w['mech'])}</p></div>
        <div class="pl-nt"><span>CAVEAT:</span> {esc(w['catch'])}</div>
        """
        pcss = """
        .pl-tg{font-size:20px;font-weight:900;letter-spacing:1.4px;margin-bottom:14px;}
        .pl-hd{font-size:46px;font-weight:900;line-height:1.1;color:var(--ink-strong);border-bottom:3px solid var(--ink);padding-bottom:18px;margin-bottom:26px;}
        .pl-mid{flex:1;display:flex;align-items:center;border-left:6px solid;padding-left:24px;}
        .pl-b{font-size:29px;line-height:1.45;color:var(--body);}
        .pl-nt{border-top:2px solid var(--ink);padding-top:18px;font-size:23px;line-height:1.4;color:var(--ink-strong);font-weight:600;margin-top:20px;}
        .pl-nt span{font-weight:900;color:var(--accent);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=pbody, footer_text=m["footer_text"], extra_css=pcss))

    # 6-8. Losers
    for idx, ls in enumerate(lp, start=3 + len(wp)):
        pbody = f"""
        <div class="pl-tg" style="color:var(--accent);">{esc(ls['tag'])}</div>
        <h2 class="pl-hd">{esc(ls['title'])}</h2>
        <div class="pl-mid" style="border-left-color:var(--accent);"><p class="pl-b">{esc(ls['mech'])}</p></div>
        <div class="pl-nt"><span>BUFFER:</span> {esc(ls['buffer'])}</div>
        """
        pcss = """
        .pl-tg{font-size:20px;font-weight:900;letter-spacing:1.4px;margin-bottom:14px;}
        .pl-hd{font-size:46px;font-weight:900;line-height:1.1;color:var(--ink-strong);border-bottom:3px solid var(--ink);padding-bottom:18px;margin-bottom:26px;}
        .pl-mid{flex:1;display:flex;align-items:center;border-left:6px solid;padding-left:24px;}
        .pl-b{font-size:29px;line-height:1.45;color:var(--body);}
        .pl-nt{border-top:2px solid var(--ink);padding-top:18px;font-size:23px;line-height:1.4;color:var(--ink-strong);font-weight:600;margin-top:20px;}
        .pl-nt span{font-weight:900;color:var(--green);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=pbody, footer_text=m["footer_text"], extra_css=pcss))

    # 9. RBI Stabilizer
    s_rb = 3 + len(wp) + len(lp)
    rrows = "".join(f'<div class="rb-r"><div class="display-num rb-n">{esc(p["num"])}</div><div><div class="rb-t">{esc(p["t"])}</div><div class="rb-b">{esc(p["b"])}</div></div></div>' for p in rb["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_rb, total_slides=total, body_html=f"{header_block(rb['eyebrow'], rb['title'])}<div class='rb-l'>{rrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".rb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rb-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.rb-r:last-child{border-bottom:none;}.rb-n{font-size:60px;font-weight:900;color:var(--ink);line-height:0.95;}.rb-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.rb-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_rb + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Winners & Losers",
        default_pptx_name="26_Winners_Losers_Template.pptx",
        preview_slug="26_winners_losers",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
