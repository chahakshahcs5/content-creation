"""Analytical Mode Carousel Builder (10-Slide Causal Chain & Systems Investigation Deck).

Visual Signature: Multi-tier causal tree SVG, value-chain 'Smiling Curve' margin SVG,
trade-balance bridge waterfall, and bottleneck-to-lever diagnostic framework.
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
        "mode_label": "ANALYTICAL",
        "issue_code": "INVESTIGATION 11",
        "footer_text": "CAUSAL REASONING  ·  ANALYTICAL",
        "closing_footer_text": "SAVE  ·  SHARE  ·  ANALYZE",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "TRADE & INDUSTRIAL ANALYSIS",
        "title": "Why India’s Electronics Exports Surged — Yet Imports Stayed High",
        "subtitle": "Electronics outbound shipments crossed $50B+ annualized scale heading toward FY27. Here is the causal anatomy behind the headline.",
        "nodes": ["PLI Incentive Spark", "60% Smartphone Share", "Component Import Gap", "Next-Phase Local Value-Add"],
    },
    "headline": {
        "eyebrow": "THE SCALE JUMP",
        "title": "From Net Importer to $50B+ Export Track",
        "num": "$50B+",
        "sub": "Annualized electronics exports trajectory, with smartphones accounting for ~60% of shipments",
        "drivers": [
            "PLI (Large Scale Electronics Manufacturing) pulled global Apple vendors & EMS players",
            "Domestic assembly scaled rapidly across Tamil Nadu, Karnataka & UP",
        ],
    },
    "causal_tree": {
        "eyebrow": "CAUSAL MECHANISM",
        "title": "How One Policy Triggered Three Structural Shifts",
        "trigger": "PLI INCENTIVE (4–6% ON INCREMENTAL SALES)",
        "branches": [
            {"num": "01", "effect": "Anchor Vendor Relocation", "detail": "Foxconn, Tata Electronics & Samsung expanded mega-assembly lines."},
            {"num": "02", "effect": "Export-First Scale", "detail": "Shipments pivoted from domestic-only to global export markets."},
            {"num": "03", "effect": "Supply-Chain Pull", "detail": "Created urgent demand for domestic chargers, enclosures & PCBs."},
        ],
    },
    "bridge": {
        "eyebrow": "THE TRADE PARADOX",
        "title": "Why Higher Phone Exports Still Pull In Imports",
        "subtitle": "Final assembly is Stage 1 — high-value semiconductors, displays & camera modules still arrive from abroad.",
        "export_side": "FINISHED PHONES SHIPPED OUT (~60% SHARE)",
        "import_side": "CHIPS, DISPLAYS & SUB-ASSEMBLIES IMPORTED IN",
        "verdict": "Assembly creates jobs first; localizing components raises domestic value-add second.",
    },
    "smiling_curve": {
        "eyebrow": "THE ‘SMILING CURVE’",
        "title": "Where Value Capture Actually Sits in Electronics",
        "subtitle": "Final screw-driving sits at the bottom of the margin curve; IP & precision components sit high.",
        "left": "R&D, Chip Design & Core IP",
        "mid": "Final Assembly & Testing (Current India Base)",
        "right": "Brand, OS Ecosystem & Distribution",
    },
    "players": {
        "eyebrow": "INDUSTRIAL CLUSTERS",
        "title": "Who Drives the Assembly Wave?",
        "rows": [
            {"group": "Global Anchor Vendors", "desc": "Apple supplier ecosystems (Foxconn, Tata Electronics) & Samsung."},
            {"group": "Indian EMS Champions", "desc": "Domestic contract manufacturers (like Dixon) scaling across phones & IT hardware."},
            {"group": "Component Suppliers", "desc": "Emerging battery-pack, PCB, precision mechanics & enclosure makers."},
        ],
    },
    "bottleneck": {
        "eyebrow": "DOMESTIC VALUE-ADD",
        "title": "Three Chokepoints Keeping Component Imports Sticky",
        "items": [
            {"num": "01", "t": "Zero-Tariff Input Complexity", "b": "Sub-assembly components need competitive duty parity against Vietnam & China."},
            {"num": "02", "t": "Scale Thresholds for Fabless/Fabs", "b": "Display & wafer fabs need massive volume before unit costs drop."},
            {"num": "03", "t": "Deep Supplier Ecosystems", "b": "Thousands of tier-2/3 precision toolmakers take years to co-locate."},
        ],
    },
    "next_phase": {
        "eyebrow": "PHASE 2 SHIFT",
        "title": "How ISM & Component Schemes Close the Gap",
        "levers": [
            {"title": "India Semiconductor Mission (₹76,000 Cr)", "desc": "12+ approved fab & OSAT projects supply domestic logic, power & memory packaging."},
            {"title": "Component-Specific Manufacturing Push", "desc": "Targeting PCBs, camera modules, lithium cells & passive parts locally."},
            {"title": "3nm Design Centers (Noida & Bengaluru)", "desc": "Moving India up the high-margin R&D end of the Smiling Curve."},
        ],
    },
    "metrics_check": {
        "eyebrow": "WHAT TO WATCH NEXT",
        "title": "Three Ratios That Prove Real Industrial Depth",
        "metrics": [
            {"m": "Net Domestic Value Addition (DVA %)", "why": "Separates pure kit-assembly from true component depth."},
            {"m": "Non-Smartphone Share", "why": "Tracks growth in laptops, servers, telecom & auto electronics."},
            {"m": "Tier-2 Supplier Exports", "why": "Measures when Indian sub-assemblies sell globally too."},
        ],
    },
    "closing": {
        "eyebrow": "ANALYTICAL VERDICT & SOURCES",
        "title": "Assembly Was the On-Ramp — Components Are the Prize",
        "takeaway": "India proved it can assemble and export $50B+ of electronics fast; locking in component fabs and R&D will decide long-term trade surplus.",
        "sources": [
            "Press Information Bureau (PIB) — PLI Large Scale Electronics & ISM Releases",
            "Industry / Tele.net & IBEF Trade Summaries (FY25–FY27 Trajectory)",
        ],
        "cta": "Save this breakdown · Share with industrial & macro trackers",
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
    chain_svg = "".join(
        f'<rect x="{20 + i*235}" y="90" width="205" height="120" rx="14" fill="var(--surface-glass)" stroke="var(--accent)" stroke-width="2.5"/>'
        f'<foreignObject x="{32 + i*235}" y="114" width="181" height="80"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:21px;font-weight:800;line-height:1.25;color:var(--ink);text-align:center;">{esc(nd)}</div></foreignObject>'
        + (f'<polygon points="{232 + i*235},150 {218 + i*235},140 {218 + i*235},160" fill="var(--accent)"/>' if i < 3 else "")
        for i, nd in enumerate(c["nodes"])
    )
    body1 = f"""
    <div class="anl-top"><span>{esc(handle)}</span><span class="anl-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num anl-h1">{esc(c['title'])}</h1>
    <p class="anl-sub">{esc(c['subtitle'])}</p>
    <div class="anl-svg"><svg viewBox="0 0 968 290" width="968" height="290" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{chain_svg}</svg></div>
    """
    css1 = """
    .anl-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .anl-tg{color:var(--accent);letter-spacing:1.4px;}
    .anl-h1{font-size:64px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:18px;}
    .anl-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:20px;}
    .anl-svg{flex:1;display:flex;align-items:center;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Headline Scale
    hl = data["headline"]
    drs = "".join(f'<div class="hl-d">• &nbsp;{esc(d)}</div>' for d in hl["drivers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(hl['eyebrow'], hl['title'])}<div class='hl-box'><div class='display-num hl-n'>{esc(hl['num'])}</div><div class='hl-s'>{esc(hl['sub'])}</div></div><div class='hl-ds'>{drs}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".hl-box{border-top:3px solid var(--ink);border-bottom:2px solid var(--hairline-strong);padding:32px 0;margin:18px 0 28px;}.hl-n{font-size:108px;font-weight:900;color:var(--accent);line-height:0.9;}.hl-s{font-size:25px;font-weight:600;color:var(--ink-strong);margin-top:12px;line-height:1.36;}.hl-ds{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:25px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3. Causal Tree
    ct = data["causal_tree"]
    brs = "".join(f'<div class="ct-b"><div class="display-num ct-n">{esc(b["num"])}</div><div><div class="ct-e">{esc(b["effect"])}</div><div class="ct-d">{esc(b["detail"])}</div></div></div>' for b in ct["branches"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(ct['eyebrow'], ct['title'])}<div class='ct-trig'>{esc(ct['trigger'])}</div><div class='ct-brs'>{brs}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".ct-trig{background:var(--panel-dark);color:var(--panel-dark-gold);font-size:22px;font-weight:900;letter-spacing:1.2px;padding:18px 24px;border-radius:12px;margin:14px 0 22px;text-align:center;}.ct-brs{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-left:4px solid var(--accent);padding-left:24px;margin-left:14px;}.ct-b{display:grid;grid-template-columns:72px 1fr;gap:16px;border-bottom:1.5px solid var(--hairline);padding:18px 0;}.ct-b:last-child{border-bottom:none;}.ct-n{font-size:52px;font-weight:900;color:var(--accent);line-height:0.95;}.ct-e{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.ct-d{font-size:22px;line-height:1.38;color:var(--body);}"))

    # 4. Trade Paradox Bridge
    br = data["bridge"]
    br_svg = f"""
    <svg viewBox="0 0 968 320" width="968" height="320" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="0" y="34" width="968" height="84" rx="14" fill="var(--green)"/>
      <text x="484" y="86" font-size="23" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">EXPORTS ↑ &nbsp;{esc(br['export_side'])}</text>
      <rect x="0" y="182" width="720" height="84" rx="14" fill="var(--accent)"/>
      <text x="360" y="234" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">IMPORTS ↑ &nbsp;{esc(br['import_side'])}</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(br['eyebrow'], br['title'], br['subtitle'])}<div class='br-svg'>{br_svg}</div><div class='br-v'>{esc(br['verdict'])}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".br-svg{flex:1;display:flex;align-items:center;}.br-v{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;font-weight:800;color:var(--ink-strong);}"))

    # 5. Smiling Curve SVG (clean separation between curve, dots, and labels)
    sm = data["smiling_curve"]
    smile_svg = f"""
    <svg viewBox="0 0 968 420" width="968" height="420" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="60" y1="360" x2="908" y2="360" stroke="var(--hairline-strong)" stroke-width="2"/>
      <text x="60" y="396" font-size="19" font-weight="800" fill="var(--muted)" font-family="Segoe UI, sans-serif">HIGH MARGIN (UPSTREAM IP)</text>
      <text x="484" y="396" font-size="19" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">ASSEMBLY BASE</text>
      <text x="908" y="396" font-size="19" font-weight="800" fill="var(--muted)" text-anchor="end" font-family="Segoe UI, sans-serif">HIGH MARGIN (BRAND)</text>
      <path d="M 80 78 Q 484 444 888 78" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round"/>
      <circle cx="105" cy="103" r="16" fill="var(--green)"/>
      <circle cx="484" cy="261" r="18" fill="var(--accent)"/>
      <circle cx="863" cy="103" r="16" fill="var(--green)"/>
      <text x="72" y="54" font-size="22" font-weight="900" fill="var(--green)" text-anchor="start" font-family="Segoe UI, sans-serif">{esc(sm['left'])}</text>
      <text x="896" y="54" font-size="22" font-weight="900" fill="var(--green)" text-anchor="end" font-family="Segoe UI, sans-serif">{esc(sm['right'])}</text>
      <text x="484" y="314" font-size="22" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(sm['mid'])}</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(sm['eyebrow'], sm['title'], sm['subtitle'])}<div class='sm-w'>{smile_svg}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sm-w{flex:1;display:flex;align-items:center;}"))

    # 6. Clusters & Players
    pl = data["players"]
    pl_r = "".join(f'<div class="pl6-r"><div class="pl6-g">{esc(r["group"])}</div><div class="pl6-d">{esc(r["desc"])}</div></div>' for r in pl["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(pl['eyebrow'], pl['title'])}<div class='pl6-l'>{pl_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".pl6-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.pl6-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.pl6-r:last-child{border-bottom:none;}.pl6-g{font-size:29px;font-weight:900;color:var(--accent);margin-bottom:8px;}.pl6-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 7. Chokepoints
    bt = data["bottleneck"]
    bt_r = "".join(f'<div class="bt-r"><div class="display-num bt-n">{esc(x["num"])}</div><div><div class="bt-t">{esc(x["t"])}</div><div class="bt-b">{esc(x["b"])}</div></div></div>' for x in bt["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(bt['eyebrow'], bt['title'])}<div class='bt-l'>{bt_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".bt-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.bt-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.bt-r:last-child{border-bottom:none;}.bt-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.bt-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.bt-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. Phase 2 Levers
    nx = data["next_phase"]
    nx_r = "".join(f'<div class="nx-r"><div class="nx-t">{esc(l["title"])}</div><div class="nx-d">{esc(l["desc"])}</div></div>' for l in nx["levers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(nx['eyebrow'], nx['title'])}<div class='nx-l'>{nx_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".nx-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.nx-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.nx-r:last-child{border-bottom:none;}.nx-t{font-size:29px;font-weight:900;color:var(--green);margin-bottom:8px;}.nx-d{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 9. Ratios to Watch
    mc = data["metrics_check"]
    mc_r = "".join(f'<div class="mc-r"><div class="mc-m">{esc(x["m"])}</div><div class="mc-w">{esc(x["why"])}</div></div>' for x in mc["metrics"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(mc['eyebrow'], mc['title'])}<div class='mc-l'>{mc_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".mc-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.mc-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.mc-r:last-child{border-bottom:none;}.mc-m{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.mc-w{font-size:23px;line-height:1.4;color:var(--body);}"))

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
        mode_name="Analytical",
        default_pptx_name="11_Analytical_Template.pptx",
        preview_slug="11_analytical",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
