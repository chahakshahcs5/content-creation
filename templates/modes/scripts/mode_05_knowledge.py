"""Knowledge Mode Carousel Builder (10-Slide Broadsheet Almanac & Vault Dossier Deck).

Visual Signature: Newspaper almanac proportions, stacked reserve asset bars, import-cover
horizon ruler, central-bank intervention tug-of-war, and historical crisis contrast.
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
        "mode_label": "KNOWLEDGE",
        "issue_code": "ALMANAC 05",
        "footer_text": "EVERGREEN BRIEF  ·  KNOWLEDGE",
        "closing_footer_text": "SAVE  ·  SHARE  ·  LEARN",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "kicker": "Macro Literacy · Evergreen Guide",
        "title": "How India’s Forex Reserves Actually Shield the Rupee",
        "subtitle": "Beyond the weekly headline figure: what sits inside RBI’s vault, how import cover works, and why gold crossed 880 tonnes.",
        "anchors": [
            {"num": "$785.7B", "label": "All-Time Peak (Sep 2026)"},
            {"num": "~$700B", "label": "Late-2026 Buffer Zone"},
            {"num": "10–11 Mo", "label": "Import Cover Runway"},
        ],
    },
    "jobs": {
        "eyebrow": "THE 3 CORE JOBS",
        "title": "Why Any Country Needs a Foreign Currency War Chest",
        "items": [
            {"num": "01", "title": "Pay Critical Import Bills", "body": "Guarantees dollars to keep crude oil, electronics & fertilizers flowing even in global crunches."},
            {"num": "02", "title": "Smooth Sudden Rupee Swings", "body": "Lets RBI supply USD when foreign investors exit rapidly—preventing panic currency crashes."},
            {"num": "03", "title": "Anchor Sovereign Credit Trust", "body": "Signals external debt safety to global bond markets, lowering India’s borrowing spreads."},
        ],
    },
    "vault": {
        "eyebrow": "INSIDE THE VAULT",
        "title": "What Makes Up India’s ~$700 Billion Reserves?",
        "subtitle": "Forex reserves are not piles of cash—they are diversified sovereign assets.",
        "segments": [
            {"label": "Foreign Currency Assets (FCAs)", "pct": 83, "desc": "US Treasuries, Euro/Yen sovereign bonds & foreign central-bank deposits (~83%).", "color": "var(--ink)"},
            {"label": "Gold Reserves", "pct": 14, "desc": "Crossed 880+ tonnes (~14% of total value), providing an inflation & sanctions hedge.", "color": "var(--accent)"},
            {"label": "SDRs & IMF Reserve Tranche", "pct": 3, "desc": "IMF Special Drawing Rights & India’s reserve position (~3%).", "color": "var(--green)"},
        ],
    },
    "intervention": {
        "eyebrow": "HOW RBI INTERVENES",
        "title": "Inside the Central Bank’s Rupee Stabiliser",
        "left": {"title": "When Foreign Capital Exits", "body": "FPI outflows create sudden dollar demand that pushes USD/INR up fast."},
        "center": "RBI SELLS USD FROM RESERVES",
        "right": {"title": "Orderly Exchange Market", "body": "Extra dollar supply absorbs volatility without defending an artificial fixed peg."},
        "note": "RBI targets smooth transitions—not a rigid rupee price.",
    },
    "gold": {
        "eyebrow": "STRATEGIC SHIFT",
        "title": "Why RBI’s Gold Vault Crossed 880+ Tonnes",
        "hero": "880+ TONNES",
        "sub": "Gold share climbed toward ~14% of total reserves in 2026 for multi-currency resilience.",
        "reasons": [
            "Reduces single-currency concentration risk in US Dollar assets",
            "Hedges global geopolitical & sovereign sanction shocks",
            "Tracks central-bank bullion accumulation worldwide",
        ],
    },
    "cover_ruler": {
        "eyebrow": "SAFETY METRIC",
        "title": "The 3-Month Floor vs. India’s 11-Month Shield",
        "subtitle": "Economists judge reserve strength by how many months of imports a nation can pay without fresh inflows.",
        "floor": {"label": "IMF Minimum Crisis Floor", "val": "3 Months", "pct": 27},
        "india": {"label": "India Import Cover (2026)", "val": "10–11 Months", "pct": 95},
    },
    "fluctuations": {
        "eyebrow": "READING WEEKLY DATA",
        "title": "Why Reserves Rise or Drop Every Friday",
        "drivers": [
            {"name": "Spot & Forward Market Operations", "desc": "Net USD bought during FPI booms or sold to curb rupee volatility."},
            {"name": "Valuation Repricing", "desc": "Even zero RBI action moves totals if gold prices or EUR/GBP rates swing."},
            {"name": "Trade Deficit & Crude Oil", "desc": "Oil import spikes pull net FX outflows unless offset by services & remittances."},
        ],
    },
    "myths": {
        "eyebrow": "BOUNDARY CHECK",
        "title": "What Forex Reserves Cannot Do",
        "items": [
            {"title": "Cannot Fund Fiscal Budgets", "body": "Reserves are RBI balance-sheet assets matched by rupee liabilities—not free tax revenue."},
            {"title": "Cannot Defend an Overvalued Currency Forever", "body": "Burning reserves to fight fundamentals only delays adjustment."},
            {"title": "Cannot Replace Export Competitiveness", "body": "Durable currency strength relies on manufacturing & services surpluses."},
        ],
    },
    "history": {
        "eyebrow": "HISTORICAL PERSPECTIVE",
        "title": "From Weeks of Import Cover (1991) to ~$700B+",
        "left": {"era": "1991 CRISIS", "stat": "~3 Weeks", "desc": "Barely $1B liquid FX; forced emergency gold pledging and structural reforms."},
        "right": {"era": "2026 BUFFER", "stat": "10–11 Months", "desc": "Peaked at $785.7B (Sep 2026), giving India top-tier global external buffers."},
    },
    "closing": {
        "eyebrow": "ALMANAC RECAP & SOURCES",
        "title": "Why Reserves Make Everyday News Make Sense",
        "takeaway": "India’s ~$700B+ reserve chest—83% foreign assets and 880+ tonnes of gold—buys 10–11 months of import insurance against global shocks.",
        "sources": [
            "Reserve Bank of India (RBI) — Weekly Statistical Supplement & External Sector Reports",
            "Press Information Bureau (PIB) — Economic Survey Import Cover Metrics",
            "TradingEconomics / Market Reserve Tracking (Sep–Dec 2026)",
        ],
        "cta": "Save this macro primer · Share with curious news readers",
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
    c = data["cover"]
    vault_svg = """
    <svg viewBox="0 0 968 290" width="968" height="290" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="0" y="34" width="803" height="84" rx="14" fill="var(--ink)"/>
      <rect x="811" y="34" width="135" height="84" rx="14" fill="var(--accent)"/>
      <rect x="954" y="34" width="14" height="84" rx="7" fill="var(--green)"/>
      <text x="28" y="84" font-size="25" font-weight="900" fill="#FFFFFF" font-family="Segoe UI, sans-serif">~83% FOREIGN CURRENCY ASSETS</text>
      <text x="878" y="84" font-size="21" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">14% GOLD</text>
      <text x="0" y="164" font-size="21" font-weight="800" fill="var(--muted)" font-family="Segoe UI, sans-serif">880+ TONNES GOLD  ·  10–11 MONTHS IMPORT COVER  ·  PEAK $785.7B (SEP 2026)</text>
    </svg>
    """
    anc = "".join(f'<div class="k-a"><div class="display-num k-an">{esc(a["num"])}</div><div class="k-al">{esc(a["label"])}</div></div>' for a in c["anchors"])
    body1 = f"""
    <div class="k-top"><span>{esc(handle)}</span><span class="k-tag">{esc(m['mode_label'])} · {esc(m['issue_code'])}</span></div>
    <div class="k-kicker serif-accent">{esc(c['kicker'])}</div>
    <h1 class="display-num k-h1">{esc(c['title'])}</h1>
    <p class="k-sub">{esc(c['subtitle'])}</p>
    <div class="k-svg">{vault_svg}</div>
    <div class="k-anc">{anc}</div>
    """
    css1 = """
    .k-top { display:flex; justify-content:space-between; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:24px; font-size:21px; font-weight:900; color:var(--ink); }
    .k-tag { color:var(--accent); font-size:19px; letter-spacing:1.4px; }
    .k-kicker { font-size:32px; color:var(--accent); margin-bottom:8px; }
    .k-h1 { font-size:68px; font-weight:900; line-height:1.01; color:var(--ink-strong); margin-bottom:18px; }
    .k-sub { font-size:24px; line-height:1.38; color:var(--body); margin-bottom:14px; }
    .k-svg { flex:1; display:flex; align-items:center; }
    .k-anc { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; border-top:2px solid var(--hairline-strong); padding-top:20px; }
    .k-an { font-size:50px; font-weight:900; color:var(--ink); line-height:1; margin-bottom:6px; }
    .k-al { font-size:20px; font-weight:600; color:var(--muted); }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. 3 Core Jobs
    jb = data["jobs"]
    j_rows = "".join(f'<div class="jb-r"><div class="display-num jb-n">{esc(x["num"])}</div><div><div class="jb-t">{esc(x["title"])}</div><div class="jb-b">{esc(x["body"])}</div></div></div>' for x in jb["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(jb['eyebrow'], jb['title'])}<div class='jb-l'>{j_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".jb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.jb-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.jb-r:last-child{border-bottom:none;}.jb-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.jb-t{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.jb-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 3. Vault Proportions
    vl = data["vault"]
    seg_rows = "".join(
        f'<div class="vl-r"><div class="display-num vl-p" style="color:{s["color"]};">{s["pct"]}%</div><div><div class="vl-n">{esc(s["label"])}</div><div class="vl-d">{esc(s["desc"])}</div></div></div>'
        for s in vl["segments"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(vl['eyebrow'], vl['title'], vl['subtitle'])}<div class='vl-l'>{seg_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".vl-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.vl-r{display:grid;grid-template-columns:150px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;align-items:center;}.vl-r:last-child{border-bottom:none;}.vl-p{font-size:66px;font-weight:900;line-height:1;}.vl-n{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.vl-d{font-size:22px;line-height:1.38;color:var(--body);}"))

    # 4. RBI Intervention Mechanism
    iv = data["intervention"]
    body4 = f"""
    {header_block(iv['eyebrow'], iv['title'])}
    <div class="iv-flow">
      <div class="iv-b"><div class="iv-t">{esc(iv['left']['title'])}</div><div class="iv-p">{esc(iv['left']['body'])}</div></div>
      <div class="iv-mid">{esc(iv['center'])}</div>
      <div class="iv-b"><div class="iv-t" style="color:var(--green);">{esc(iv['right']['title'])}</div><div class="iv-p">{esc(iv['right']['body'])}</div></div>
    </div>
    <div class="iv-n">{esc(iv['note'])}</div>
    """
    css4 = editorial_head_css(48) + ".iv-flow{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:12px;}.iv-b{border-left:5px solid var(--ink);padding-left:22px;}.iv-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.iv-p{font-size:24px;line-height:1.38;color:var(--body);}.iv-mid{background:var(--accent);color:#FFFFFF;font-size:23px;font-weight:900;letter-spacing:1.2px;padding:22px 26px;border-radius:14px;text-align:center;}.iv-n{border-top:2px solid var(--hairline-strong);padding-top:16px;font-size:22px;font-weight:800;color:var(--accent);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=body4, footer_text=m["footer_text"], extra_css=css4))

    # 5. Gold Vault Surge
    gd = data["gold"]
    gd_rs = "".join(f'<div class="gd-li">• &nbsp;{esc(r)}</div>' for r in gd["reasons"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(gd['eyebrow'], gd['title'])}<div class='gd-hero'><div class='display-num gd-h'>{esc(gd['hero'])}</div><div class='gd-s'>{esc(gd['sub'])}</div></div><div class='gd-list'>{gd_rs}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".gd-hero{border-top:3px solid var(--ink);border-bottom:2px solid var(--hairline-strong);padding:32px 0;margin:18px 0 28px;}.gd-h{font-size:84px;font-weight:900;color:var(--accent);line-height:0.95;margin-bottom:12px;}.gd-s{font-size:25px;font-weight:600;color:var(--ink-strong);line-height:1.36;}.gd-list{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:25px;font-weight:600;color:var(--body);line-height:1.38;}"))

    # 6. Import Cover Ruler
    cr = data["cover_ruler"]
    ruler_svg = f"""
    <svg viewBox="0 0 968 320" width="968" height="320" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="0" y="42" font-size="24" font-weight="800" fill="var(--muted)" font-family="Segoe UI, sans-serif">{esc(cr['floor']['label'])}</text>
      <rect x="0" y="60" width="968" height="44" rx="12" fill="var(--track-muted)"/>
      <rect x="0" y="60" width="{int(968 * cr['floor']['pct'] / 100)}" height="44" rx="12" fill="var(--accent)"/>
      <text x="{int(968 * cr['floor']['pct'] / 100) + 18}" y="91" font-size="26" font-weight="900" fill="var(--accent)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(cr['floor']['val'])}</text>

      <text x="0" y="190" font-size="24" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(cr['india']['label'])}</text>
      <rect x="0" y="208" width="968" height="44" rx="12" fill="var(--track-muted)"/>
      <rect x="0" y="208" width="{int(968 * cr['india']['pct'] / 100)}" height="44" rx="12" fill="var(--green)"/>
      <text x="24" y="239" font-size="26" font-weight="900" fill="#FFFFFF" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(cr['india']['val'])}</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(cr['eyebrow'], cr['title'], cr['subtitle'])}<div class='cr-svg'>{ruler_svg}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".cr-svg{flex:1;display:flex;align-items:center;}"))

    # 7. Weekly Drivers
    fl = data["fluctuations"]
    fl_rows = "".join(f'<div class="fl-r"><div class="fl-n">{esc(d["name"])}</div><div class="fl-d">{esc(d["desc"])}</div></div>' for d in fl["drivers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(fl['eyebrow'], fl['title'])}<div class='fl-l'>{fl_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".fl-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.fl-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.fl-r:last-child{border-bottom:none;}.fl-n{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.fl-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. What Reserves Cannot Do
    my = data["myths"]
    my_rows = "".join(f'<div class="my-r"><div class="my-t">✕ &nbsp;{esc(it["title"])}</div><div class="my-b">{esc(it["body"])}</div></div>' for it in my["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(my['eyebrow'], my['title'])}<div class='my-l'>{my_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".my-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.my-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.my-r:last-child{border-bottom:none;}.my-t{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.my-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. 1991 vs 2026
    hs = data["history"]
    body9 = f"""
    {header_block(hs['eyebrow'], hs['title'])}
    <div class="hs-grid">
      <div class="hs-c"><div class="hs-e">{esc(hs['left']['era'])}</div><div class="display-num hs-s" style="color:var(--accent);">{esc(hs['left']['stat'])}</div><div class="hs-d">{esc(hs['left']['desc'])}</div></div>
      <div class="hs-sep"></div>
      <div class="hs-c"><div class="hs-e" style="color:var(--green);">{esc(hs['right']['era'])}</div><div class="display-num hs-s" style="color:var(--green);">{esc(hs['right']['stat'])}</div><div class="hs-d">{esc(hs['right']['desc'])}</div></div>
    </div>
    """
    css9 = editorial_head_css(47) + ".hs-grid{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;border-top:2px solid var(--ink);margin-top:18px;padding-top:34px;}.hs-sep{background:var(--hairline-strong);}.hs-e{font-size:22px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:18px;}.hs-s{font-size:74px;font-weight:900;line-height:1;margin-bottom:22px;}.hs-d{font-size:25px;line-height:1.42;color:var(--body);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=body9, footer_text=m["footer_text"], extra_css=css9))

    for idx, spec in enumerate(extra, start=10):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body10 = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div>
    <div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div>
    <div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    css10 = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body10, footer_text=m["closing_footer_text"], extra_css=css10))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Knowledge",
        default_pptx_name="05_Knowledge_Template.pptx",
        preview_slug="05_knowledge",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
