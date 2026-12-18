"""Statistics Mode Carousel Builder (10-Slide Official Census & Survey Telemetry Deck).

Visual Signature: Rural vs Urban dumbbell dot-plots, survey denominator callouts,
age-cohort distributions, official MoSPI PLFS telemetry grids, and caveat blocks.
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
        "mode_label": "STATISTICS",
        "issue_code": "SURVEY 10",
        "footer_text": "OFFICIAL AGGREGATES  ·  STATISTICS",
        "closing_footer_text": "SAVE  ·  SHARE  ·  CHECK SOURCE",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "MoSPI · MONTHLY PLFS BULLETIN",
        "title": "Inside India’s Women Workforce Numbers",
        "subtitle": "Female Labour Force Participation hit ~36.1% overall in late 2026 — here is what rural vs urban survey stats reveal.",
        "kpis": [
            {"v": "36.1%", "l": "All-India Female LFPR (15+ yrs)"},
            {"v": "40.8%", "l": "Rural Female LFPR"},
            {"v": "26.4%", "l": "Urban Female LFPR"},
        ],
    },
    "methodology": {
        "eyebrow": "DENOMINATOR CHECK",
        "title": "What LFPR Actually Measures (And What It Doesn’t)",
        "def_formula": "LFPR = (Working + Actively Seeking Work) ÷ Population Aged 15+",
        "notes": [
            "MoSPI now releases monthly PLFS bulletins using Current Weekly Status (CWS).",
            "Includes self-employed, unpaid family farm helpers & salaried workers.",
            "Does NOT directly equal formal salaried corporate jobs.",
        ],
    },
    "dumbbell": {
        "eyebrow": "RURAL VS. URBAN GAP",
        "title": "Why Rural Women’s Participation Leads Urban Cities",
        "rural": 40.8,
        "urban": 26.4,
        "all": 36.1,
        "explain": "A 14.4 percentage-point gap: rural women participate heavily in agriculture and livestock, whereas urban formal childcare, transit safety & salaried openings constrain city participation.",
    },
    "unemployment": {
        "eyebrow": "UNEMPLOYMENT RATE",
        "title": "Overall Unemployment Dipped Toward ~4.7%",
        "headline": "4.7%",
        "sub": "Overall unemployment rate in late 2026 PLFS CWS readings",
        "bullets": [
            "Headline unemployment stays low because self-employment absorbs workers",
            "Quality of earnings & salaried hours matter more than joblessness alone",
        ],
    },
    "sectors": {
        "eyebrow": "WHERE WOMEN WORK",
        "title": "Self-Employment Dominates Over Regular Salaries",
        "rows": [
            {"cat": "Own-Account & Unpaid Family Work", "note": "Largest share of rural female LFPR expansion (farm & dairy)."},
            {"cat": "Regular Salaried / Wage Jobs", "note": "Concentrated in urban services, education, health & tech."},
            {"cat": "Casual Labour", "note": "Construction & seasonal farm work with lower income stability."},
        ],
    },
    "urban_barriers": {
        "eyebrow": "THE 26.4% URBAN BOTTLENECK",
        "title": "Three Measurable Barriers in Indian Cities",
        "items": [
            {"num": "01", "title": "Unpaid Care Burden", "body": "Lack of affordable crèches pushes skilled women out post-motherhood."},
            {"num": "02", "title": "Safe Last-Mile Transit", "body": "Commute safety & night-shift rules narrow shift availability."},
            {"num": "03", "title": "Mid-Career Re-entry", "body": "Few structured returnship pathways after family breaks."},
        ],
    },
    "drivers": {
        "eyebrow": "POSITIVE SIGNALS",
        "title": "What Is Lifting Participation Gradually",
        "points": [
            {"name": "Higher Secondary & STEM Enrolment", "desc": "Younger cohorts bring stronger digital & vocational readiness."},
            {"name": "Self-Help Groups & Micro-Credit", "desc": "SHG bank linkages and AA/ULI credit formalize rural enterprises."},
            {"name": "Flexible & Hybrid White-Collar Work", "desc": "GCC & digital services expand urban female corporate roles."},
        ],
    },
    "caveats": {
        "eyebrow": "STATISTICAL CAVEAT",
        "title": "How to Read Monthly vs. Annual PLFS Data",
        "items": [
            {"t": "CWS vs. Usual Status", "b": "Monthly bulletins track a 7-day Current Weekly Status window; annual PLFS covers full-year Usual Status."},
            {"t": "Seasonal Farm Swings", "b": "Sowing and harvest months visibly shift rural female labour figures."},
        ],
    },
    "policy": {
        "eyebrow": "WHAT MOVES THE NEEDLE NEXT",
        "title": "Turning Participation Into Paid, Salaried Careers",
        "items": [
            "Scale affordable urban childcare & safe public buses/metros",
            "Shift rural self-employment into higher-margin FPO & food-processing chains",
            "Track gender wage parity & formal EPFO enrollment alongside headline LFPR",
        ],
    },
    "closing": {
        "eyebrow": "STATISTICS RECAP & SOURCES",
        "title": "Read the Denominator, Not Just the Headline",
        "takeaway": "Female LFPR climbing to ~36.1% is progress—yet unlocking urban salaried roles (currently 26.4% LFPR) is India’s next big growth lever.",
        "sources": [
            "Ministry of Statistics & Programme Implementation (MoSPI) — Monthly PLFS Bulletins (2026)",
            "DD India / PIB — Labour Force & Unemployment Rate Updates",
        ],
        "cta": "Save this data brief · Share for informed policy debate",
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
    k_html = "".join(f'<div class="st-k"><div class="display-num st-kv">{esc(k["v"])}</div><div class="st-kl">{esc(k["l"])}</div></div>' for k in c["kpis"])
    body1 = f"""
    <div class="st-top"><span>{esc(handle)}</span><span class="st-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num st-h1">{esc(c['title'])}</h1>
    <p class="st-sub">{esc(c['subtitle'])}</p>
    <div class="st-kgrid">{k_html}</div>
    """
    css1 = """
    .st-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:26px;font-size:21px;font-weight:900;color:var(--ink);}
    .st-tg{color:var(--accent);letter-spacing:1.3px;}
    .st-h1{font-size:68px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .st-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:30px;}
    .st-kgrid{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:3px solid var(--ink);}
    .st-k{display:grid;grid-template-columns:230px 1fr;gap:22px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:20px 0;}
    .st-k:last-child{border-bottom:none;}
    .st-kv{font-size:74px;font-weight:900;color:var(--accent);line-height:0.95;}
    .st-kl{font-size:26px;font-weight:800;color:var(--ink-strong);}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Methodology Formula
    mt = data["methodology"]
    nts = "".join(f'<div class="mt-n">• &nbsp;{esc(n)}</div>' for n in mt["notes"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(mt['eyebrow'], mt['title'])}<div class='mt-f mono'>{esc(mt['def_formula'])}</div><div class='mt-ns'>{nts}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".mt-f{border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:20px 0 28px;font-size:25px;font-weight:800;color:var(--accent);line-height:1.38;}.mt-ns{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:25px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3. Dumbbell Dot-Plot (Rural vs Urban, cropped dynamic scale + opposite-side All-India label)
    db = data["dumbbell"]
    vals = [float(db["urban"]), float(db["all"]), float(db["rural"])]
    lo = max(0.0, int(min(vals) // 5) * 5 - 5)
    hi = min(100.0, int((max(vals) + 4.99) // 5) * 5 + 5)
    span = max(10.0, hi - lo)
    x_urb = int(130 + 708 * ((float(db["urban"]) - lo) / span))
    x_all = int(130 + 708 * ((float(db["all"]) - lo) / span))
    x_rur = int(130 + 708 * ((float(db["rural"]) - lo) / span))
    x_lo = min(x_urb, x_all, x_rur)
    x_hi = max(x_urb, x_all, x_rur)
    dumb_svg = f"""
    <svg viewBox="0 0 968 310" width="968" height="310" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="130" y1="150" x2="838" y2="150" stroke="var(--hairline)" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="130" y="182" font-size="16" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">{int(lo)}%</text>
      <text x="838" y="182" font-size="16" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">{int(hi)}%</text>
      <line x1="{x_lo}" y1="150" x2="{x_hi}" y2="150" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/>
      <circle cx="{x_urb}" cy="150" r="22" fill="var(--accent)"/>
      <circle cx="{x_rur}" cy="150" r="22" fill="var(--green)"/>
      <circle cx="{x_all}" cy="150" r="17" fill="var(--ink)"/>
      <line x1="{x_all}" y1="167" x2="{x_all}" y2="212" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 4"/>
      <text x="{x_urb}" y="68" font-size="19" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">URBAN</text>
      <text x="{x_urb}" y="106" font-size="30" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{db['urban']}%</text>
      <text x="{x_rur}" y="68" font-size="19" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">RURAL</text>
      <text x="{x_rur}" y="106" font-size="30" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{db['rural']}%</text>
      <text x="{x_all}" y="246" font-size="28" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{db['all']}%</text>
      <text x="{x_all}" y="276" font-size="19" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">ALL-INDIA AVERAGE</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(db['eyebrow'], db['title'])}<div class='db-s'>{dumb_svg}</div><p class='db-p'>{esc(db['explain'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".db-s{flex:1;display:flex;align-items:center;}.db-p{border-top:2px solid var(--ink);padding-top:22px;font-size:25px;line-height:1.42;color:var(--body);}"))

    # 4. Unemployment Hero
    un = data["unemployment"]
    ubs = "".join(f'<div class="un-b">• &nbsp;{esc(b)}</div>' for b in un["bullets"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(un['eyebrow'], un['title'])}<div class='un-h'><div class='display-num un-n'>{esc(un['headline'])}</div><div class='un-s'>{esc(un['sub'])}</div></div><div class='un-bs'>{ubs}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".un-h{border-top:3px solid var(--ink);border-bottom:2px solid var(--hairline-strong);padding:34px 0;margin:18px 0 28px;}.un-n{font-size:112px;font-weight:900;color:var(--green);line-height:0.9;}.un-s{font-size:25px;font-weight:600;color:var(--ink-strong);margin-top:12px;}.un-bs{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:26px;line-height:1.42;color:var(--body);font-weight:600;}"))

    # 5. Sectors
    sc = data["sectors"]
    sc_r = "".join(f'<div class="sc-r"><div class="sc-c">{esc(r["cat"])}</div><div class="sc-n">{esc(r["note"])}</div></div>' for r in sc["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(sc['eyebrow'], sc['title'])}<div class='sc-l'>{sc_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".sc-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.sc-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.sc-r:last-child{border-bottom:none;}.sc-c{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.sc-n{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 6. Urban Barriers
    ub = data["urban_barriers"]
    ub_r = "".join(f'<div class="ub-r"><div class="display-num ub-n">{esc(x["num"])}</div><div><div class="ub-t">{esc(x["title"])}</div><div class="ub-b">{esc(x["body"])}</div></div></div>' for x in ub["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(ub['eyebrow'], ub['title'])}<div class='ub-l'>{ub_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".ub-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.ub-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.ub-r:last-child{border-bottom:none;}.ub-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.ub-t{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.ub-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 7. Positive Drivers
    dr = data["drivers"]
    dr_r = "".join(f'<div class="dr-r"><div class="dr-n">{esc(p["name"])}</div><div class="dr-d">{esc(p["desc"])}</div></div>' for p in dr["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(dr['eyebrow'], dr['title'])}<div class='dr-l'>{dr_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dr-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dr-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.dr-r:last-child{border-bottom:none;}.dr-n{font-size:29px;font-weight:900;color:var(--green);margin-bottom:8px;}.dr-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. Caveats
    cv = data["caveats"]
    cv_r = "".join(f'<div class="cv-r"><div class="cv-t">{esc(x["t"])}</div><div class="cv-b">{esc(x["b"])}</div></div>' for x in cv["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(cv['eyebrow'], cv['title'])}<div class='cv-l'>{cv_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".cv-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.cv-r{border-bottom:1.5px solid var(--hairline);padding:34px 0;}.cv-r:last-child{border-bottom:none;}.cv-t{font-size:31px;font-weight:900;color:var(--accent);margin-bottom:10px;}.cv-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 9. Policy Priorities
    pl = data["policy"]
    pl_r = "".join(f'<div class="pl-r"><span class="display-num pl-n">0{i+1}</span><span class="pl-t">{esc(it)}</span></div>' for i, it in enumerate(pl["items"]))
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(pl['eyebrow'], pl['title'])}<div class='pl-l'>{pl_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".pl-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.pl-r{display:grid;grid-template-columns:80px 1fr;gap:20px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.pl-r:last-child{border-bottom:none;}.pl-n{font-size:58px;font-weight:900;color:var(--green);line-height:1;}.pl-t{font-size:27px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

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
        mode_name="Statistics",
        default_pptx_name="10_Statistics_Template.pptx",
        preview_slug="10_statistics",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
