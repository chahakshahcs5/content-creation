"""
Mode 18 — COMPARISON (EPF vs NPS vs UPS: India's 3 Retirement Systems Compared)
Visually unique layout: Three-column open-canvas comparison ledger with hairline dividers,
contribution split SVG stacked bars, head-to-head payout rows, and decision guide.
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
        "mode_label": "COMPARISON",
        "footer_text": "SIDE BY SIDE • COMPARISON",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SIDE-BY-SIDE • RETIREMENT RULES",
        "title": "EPF vs. NPS vs. UPS: 3 Retirement Systems Compared",
        "subtitle": "With the Unified Pension Scheme active since April 1, 2025, Indian workers now navigate three very different payout designs. Here is the clean math.",
        "hero_badge": "EPFO • PFRDA • PIB RULES",
    },
    "contribution_bars": {
        "eyebrow": "WHO PUTS IN HOW MUCH?",
        "title": "Monthly Contribution Flows Across All Three",
        "rows": [
            {"name": "EPF (Private)", "emp": 12.0, "er": 12.0, "note": "12% Employee + 12% Employer (3.67% EPF + 8.33% EPS cap)", "color": "var(--ink)"},
            {"name": "NPS (Central Govt)", "emp": 10.0, "er": 14.0, "note": "10% Employee + 14% Govt (market-linked Tier-I corpus)", "color": "var(--accent)"},
            {"name": "UPS (Since Apr 2025)", "emp": 10.0, "er": 18.5, "note": "10% Employee + 10% individual + pooled boost (~18.5% Govt)", "color": "var(--green)"},
        ],
    },
    "matrix_a": {
        "eyebrow": "MATRIX PART 1",
        "title": "Eligibility, Risk & Core Guarantee",
        "rows": [
            {"dim": "Target Coverage", "epf": "Salaried private & organized sector", "nps": "Open to all citizens (18–70 yrs)", "ups": "Eligible Central Govt NPS staff"},
            {"dim": "Who Bears Risk", "epf": "Declared annual EPFO rate", "nps": "Subscriber (market equity/debt)", "ups": "Government backstops payout"},
            {"dim": "Minimum Vesting", "epf": "10 yrs service for EPS pension", "nps": "Exit at 60 (flexible partial rules)", "ups": "25 yrs full; 10 yrs pro-rata"},
        ],
    },
    "matrix_b": {
        "eyebrow": "MATRIX PART 2",
        "title": "Payout Structure & Inflation Indexation",
        "rows": [
            {"dim": "Monthly Pension", "epf": "Capped by ₹15,000 EPS ceiling", "nps": "Depends on 40% annuity rate", "ups": "50% avg basic pay (last 12 mo)"},
            {"dim": "Lump Sum at Exit", "epf": "100% EPF corpus tax-exempt (rules apply)", "nps": "Up to 60% corpus withdrawal", "ups": "1/10th monthly pay per 6-mo + gratuity"},
            {"dim": "Inflation Protection", "epf": "None after pension starts (EPS fixed)", "nps": "Flat annuity unless escalating plan", "ups": "Dearness Relief linked to AICPI-IW"},
        ],
    },
    "epf_focus": {
        "eyebrow": "SYSTEM 01 DEEP CHECK",
        "title": "EPF: Strong Compounding, Weak EPS Pension",
        "badge": "ORGANIZED PRIVATE SECTOR",
        "points": [
            {"k": "Fixed Income Power", "v": "Employee 12% + 3.67% employer share builds a sovereign-backed debt cushion."},
            {"k": "The EPS Catch", "v": "8.33% goes to EPS only up to ₹15,000 basic ceiling (₹1,250/mo) for most post-2014 joiners."},
            {"k": "Best Role", "v": "Core safe debt base—not a complete inflation-proof retirement engine by itself."},
        ],
    },
    "nps_focus": {
        "eyebrow": "SYSTEM 02 DEEP CHECK",
        "title": "NPS: Highest Growth Potential, Annuity Lock-In",
        "badge": "MARKET-LINKED FLEXIBILITY",
        "points": [
            {"k": "Equity Compounding", "v": "Allows up to 75% equity allocation (Auto/Active choice) for long 25–30 year horizons."},
            {"k": "Mandatory 40% Annuity", "v": "Up to 60% corpus is withdrawable at 60; at least 40% buys an annuity plan whose payout is taxable."},
            {"k": "Best Role", "v": "Self-employed & private earners who want low-fee equity compounding over decades."},
        ],
    },
    "ups_focus": {
        "eyebrow": "SYSTEM 03 DEEP CHECK",
        "title": "UPS: 50% Pay Floor Without Breaking Contributory Math",
        "badge": "ACTIVE FROM APRIL 1, 2025",
        "points": [
            {"k": "Assured 50% Formula", "v": "Guarantees 50% of last 12 months’ average basic pay after 25+ years of qualifying service."},
            {"k": "Minimum Safety Floor", "v": "Retiring with 10+ years triggers at least ₹10,000/month assured pension + 60% family pension."},
            {"k": "Funded Architecture", "v": "Unlike pre-2004 OPS, UPS stays contributory (10% staff + enhanced ~18.5% Govt commitment)."},
        ],
    },
    "decision_guide": {
        "eyebrow": "WHICH FITS WHO?",
        "title": "How Each Worker Profile Compares",
        "profiles": [
            {"who": "Private Salaried (25–40)", "pick": "EPF + NPS Equity Tilt", "why": "Pairs safe EPF debt with equity compounding + extra Sec 80CCD tax-efficient employer routes."},
            {"who": "Central Govt Long Career", "pick": "Evaluate UPS vs NPS Corpus", "why": "Long-tenured roles gain inflation-indexed 50% basic pay + DR certainty under UPS."},
            {"who": "Short-Tenure Govt / Mobile", "pick": "Standard NPS Portability", "why": "Under 10 years’ service or frequent sector switches favor portable individual corpus ownership."},
        ],
    },
    "blindspots": {
        "eyebrow": "THREE FINE-PRINT TRAPS",
        "title": "What Workers Miss Until Retirement",
        "traps": [
            {"num": "01", "t": "Leaving High Basic Pay Untapped", "b": "Under EPF, high special-allowance splits shrink mandatory PF contributions unless restructured."},
            {"num": "02", "t": "Forgetting Annuity Tax Drag", "b": "NPS annuity income is taxed at your slab rate in retirement; only the lump-sum withdrawal escapes."},
            {"num": "03", "t": "25-Year Pro-Rata Rule in UPS", "b": "Full 50% basic requires 25 qualifying years; shorter stints scale down proportionately."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "COMPARISON WRAP-UP",
        "title": "One Compiles Wealth, One Promises a Floor",
        "takeaway": "EPF builds stable debt, NPS maximizes long-horizon market growth with a 40% annuity lock-in, and UPS trades upside for a 50% inflation-indexed government pension.",
        "sources": [
            "PIB Notification: Unified Pension Scheme (UPS) Operational Framework (Effective Apr 1, 2025)",
            "EPFO Contribution Split & EPS ₹15,000 Wage Ceiling Rules",
            "PFRDA National Pension System Exit & Annuity Guidelines",
        ],
        "cta": "Save this cheat sheet before choosing or switching your retirement mix.",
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
    cb = data["contribution_bars"]
    ma = data["matrix_a"]
    mb = data["matrix_b"]
    extra = data.get("extra_slides", [])
    total = 10 + len(extra)
    slides: List[str] = []

    # 1. Cover with 3-pillar comparison columns
    cover_svg = """
    <svg viewBox="0 0 968 290" width="968" height="290" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="40" y="70" width="250" height="175" rx="14" fill="var(--ink)"/>
      <text x="165" y="135" font-size="44" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">EPF</text>
      <text x="165" y="178" font-size="21" font-weight="700" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">12% + 12%</text>
      <text x="165" y="212" font-size="18" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">DECLARED DEBT</text>

      <rect x="359" y="45" width="250" height="200" rx="14" fill="var(--accent)"/>
      <text x="484" y="122" font-size="44" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">NPS</text>
      <text x="484" y="166" font-size="21" font-weight="700" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">10% + 14%</text>
      <text x="484" y="202" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">MARKET CORPUS</text>

      <rect x="678" y="20" width="250" height="225" rx="14" fill="var(--green)"/>
      <text x="803" y="108" font-size="44" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">UPS</text>
      <text x="803" y="154" font-size="21" font-weight="700" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">10% + ~18.5%</text>
      <text x="803" y="192" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">50% ASSURED</text>
    </svg>
    """
    body1 = f"""
    <div class="cm-top"><span>{esc(handle)}</span><span class="cm-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num cm-h1">{esc(c['title'])}</h1>
    <p class="cm-sub">{esc(c['subtitle'])}</p>
    <div class="cm-svg">{cover_svg}</div>
    <div class="cm-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .cm-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .cm-tg{color:var(--accent);letter-spacing:1.3px;}
    .cm-h1{font-size:64px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:16px;}
    .cm-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .cm-svg{flex:1;display:flex;align-items:center;}
    .cm-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Stacked Contribution Bars
    bar_rows = ""
    for r in cb["rows"]:
        tot = r["emp"] + r["er"]
        w_emp = int(r["emp"] / 30.0 * 100)
        w_er = int(r["er"] / 30.0 * 100)
        bar_rows += f"""
        <div class="cb-r">
          <div class="cb-t"><span>{esc(r['name'])}</span><span class="display-num cb-tot" style="color:{r['color']};">{tot:.1f}% TOTAL</span></div>
          <div class="cb-bar"><div class="cb-e" style="width:{w_emp}%;background:var(--ink);"><span>{r['emp']:.0f}% YOU</span></div><div class="cb-g" style="width:{w_er}%;background:{r['color']};"><span>{r['er']:.1f}% EMPLOYER</span></div></div>
          <div class="cb-n">{esc(r['note'])}</div>
        </div>
        """
    body2 = f"{header_block(cb['eyebrow'], cb['title'])}<div class='cb-l'>{bar_rows}</div>"
    css2 = editorial_head_css(48) + ".cb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.cb-r{border-bottom:1.5px solid var(--hairline);padding:18px 0;}.cb-r:last-child{border-bottom:none;}.cb-t{display:flex;justify-content:space-between;align-items:baseline;font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:12px;}.cb-tot{font-size:32px;}.cb-bar{display:flex;gap:8px;height:46px;margin-bottom:10px;}.cb-e,.cb-g{display:flex;align-items:center;justify-content:center;border-radius:8px;color:#FFFFFF;font-size:18px;font-weight:900;}.cb-n{font-size:21px;color:var(--body);line-height:1.35;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3 & 4. 3-Column Comparison Matrix Slides
    def _matrix_slide(num: int, mat: Dict[str, Any]) -> str:
        mrows = "".join(
            f'<div class="mx-r"><div class="mx-d">{esc(r["dim"])}</div><div class="mx-v">{esc(r["epf"])}</div><div class="mx-v" style="color:var(--accent);font-weight:700;">{esc(r["nps"])}</div><div class="mx-v" style="color:var(--green);font-weight:700;">{esc(r["ups"])}</div></div>'
            for r in mat["rows"]
        )
        mbody = f"""{header_block(mat['eyebrow'], mat['title'])}
        <div class="mx-tbl">
          <div class="mx-hd"><div>FACTOR</div><div>EPF</div><div style="color:var(--accent);">NPS</div><div style="color:var(--green);">UPS</div></div>
          {mrows}
        </div>"""
        mcss = editorial_head_css(48) + ".mx-tbl{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:16px;}.mx-hd{display:grid;grid-template-columns:160px 1fr 1fr 1fr;gap:16px;border-bottom:3px solid var(--ink);padding-bottom:12px;font-size:20px;font-weight:900;letter-spacing:1.2px;color:var(--ink);}.mx-r{display:grid;grid-template-columns:160px 1fr 1fr 1fr;gap:16px;align-items:start;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.mx-r:last-child{border-bottom:none;}.mx-d{font-size:22px;font-weight:900;color:var(--ink-strong);}.mx-v{font-size:22px;line-height:1.38;color:var(--body);}"
        return wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=num, total_slides=total, body_html=mbody, footer_text=m["footer_text"], extra_css=mcss)

    slides.append(_matrix_slide(3, ma))
    slides.append(_matrix_slide(4, mb))

    # 5-7. Single-System Deep Checks
    for snum, key, col in [(5, "epf_focus", "var(--ink)"), (6, "nps_focus", "var(--accent)"), (7, "ups_focus", "var(--green)")]:
        sysd = data[key]
        pts = "".join(f'<div class="sf-r"><div class="sf-k" style="color:{col};">{esc(p["k"])}</div><div class="sf-v">{esc(p["v"])}</div></div>' for p in sysd["points"])
        sbody = f"""{header_block(sysd['eyebrow'], sysd['title'])}<div class="sf-bd" style="background:{col};">{esc(sysd['badge'])}</div><div class="sf-l">{pts}</div>"""
        scss = editorial_head_css(46) + ".sf-bd{align-self:flex-start;color:#FFFFFF;font-size:19px;font-weight:900;letter-spacing:1.3px;padding:8px 18px;border-radius:8px;margin-bottom:18px;}.sf-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);}.sf-r{border-bottom:1.5px solid var(--hairline);padding:22px 0;}.sf-r:last-child{border-bottom:none;}.sf-k{font-size:26px;font-weight:900;margin-bottom:8px;}.sf-v{font-size:24px;line-height:1.42;color:var(--body);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=sbody, footer_text=m["footer_text"], extra_css=scss))

    # 8. Decision Guide
    dg = data["decision_guide"]
    dg_rows = "".join(
        f'<div class="dg-r"><div class="dg-w">{esc(p["who"])}</div><div class="dg-p">{esc(p["pick"])}</div><div class="dg-y">{esc(p["why"])}</div></div>'
        for p in dg["profiles"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(dg['eyebrow'], dg['title'])}<div class='dg-l'>{dg_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dg-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dg-r{border-bottom:1.5px solid var(--hairline);padding:22px 0;}.dg-r:last-child{border-bottom:none;}.dg-w{font-size:21px;font-weight:900;letter-spacing:1.2px;color:var(--muted);text-transform:uppercase;margin-bottom:6px;}.dg-p{font-size:30px;font-weight:900;color:var(--green);margin-bottom:8px;}.dg-y{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Blindspots
    bl = data["blindspots"]
    bl_rows = "".join(
        f'<div class="bl-r"><div class="display-num bl-n">{esc(t["num"])}</div><div><div class="bl-t">{esc(t["t"])}</div><div class="bl-b">{esc(t["b"])}</div></div></div>'
        for t in bl["traps"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(bl['eyebrow'], bl['title'])}<div class='bl-l'>{bl_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".bl-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.bl-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.bl-r:last-child{border-bottom:none;}.bl-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.bl-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.bl-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:32px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Comparison",
        default_pptx_name="18_Comparison_Template.pptx",
        preview_slug="18_comparison",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
