"""
Mode 17 — RANKING / TOP N (India's Top GCC Hubs Ranked 2026)
Visually unique layout: Horizontal leaderboard SVG bar chart on open canvas,
oversized rank stamps (#01..#06), proportion tracks, Tier-2 challenger matrix, and concentration warning.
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
        "mode_label": "RANKING",
        "footer_text": "RANKING BY TALENT SHARE • TOP N",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "TOP N RANKING • INDIA GCC MAP",
        "title": "India’s Top 6 GCC Hubs Ranked (2026)",
        "subtitle": "Over 2,100 Global Capability Centres and 2.3 million professionals cluster tightly around six metro corridors. Here is how they rank.",
        "hero_badge": "NASSCOM • ZINNOV BENCHMARKS",
        "bars": [
            {"city": "Bengaluru", "share": 34},
            {"city": "Hyderabad", "share": 14},
            {"city": "Pune", "share": 13},
            {"city": "Chennai", "share": 12},
            {"city": "Mumbai", "share": 11},
            {"city": "Delhi NCR", "share": 10},
        ],
    },
    "overview_chart": {
        "eyebrow": "THE LEADERBOARD VIEW",
        "title": "Six Metros Hold ~94% of India’s GCC Talent Pool",
        "subtitle": "Share of total GCC talent across Indian cities; Tier-2/3 hubs account for the remaining ~6%.",
        "note": "Nearly two-thirds (~66%) of all new GCC setups choose either Bengaluru or Hyderabad for faster talent time-to-market.",
    },
    "ranked_hubs": [
        {
            "rank": "#01",
            "city": "Bengaluru",
            "share_pct": 34,
            "headline": "~34% Talent Share — Unmatched Deep-Tech Anchor",
            "specialization": "Global HQ mandates, AI/ML labs, semiconductor design, and cloud platform engineering.",
            "corridors": "Outer Ring Road (ORR), Whitefield, Manyata Tech Park — deep senior-architect liquidity.",
            "color": "var(--accent)",
        },
        {
            "rank": "#02",
            "city": "Hyderabad",
            "share_pct": 14,
            "headline": "~14% Talent Share — Fastest Mega-GCC Challenger",
            "specialization": "Pharma/life-sciences R&D, enterprise SaaS, and silicon verification centres.",
            "corridors": "HITEC City, Gachibowli & Financial District — modern floorplates & proactive clearances.",
            "color": "var(--green)",
        },
        {
            "rank": "#03",
            "city": "Pune",
            "share_pct": 13,
            "headline": "~13% Talent Share — Auto ER&D & BFSI Powerhouse",
            "specialization": "Connected automotive software, embedded EV systems, German/European engineering hubs & banking IT.",
            "corridors": "Hinjewadi, Kharadi & Magarpatta — lower attrition & strong local engineering colleges.",
            "color": "var(--ink)",
        },
        {
            "rank": "#04",
            "city": "Chennai",
            "share_pct": 12,
            "headline": "~12% Talent Share — SaaS, Auto & Industrial Engineering",
            "specialization": "Core fintech platforms, manufacturing digital twins, B2B SaaS, and telecom software.",
            "corridors": "OMR IT Corridor & Guindy — stable senior retention rates across long engineering cycles.",
            "color": "var(--green)",
        },
        {
            "rank": "#05",
            "city": "Mumbai",
            "share_pct": 11,
            "headline": "~11% Talent Share — Global Banking, Risk & Quant Core",
            "specialization": "Investment banking risk engines, algorithmic trading, actuarial science & treasury operations.",
            "corridors": "BKC, Powai & Goregaon/Malad — close proximity to Indian capital markets & regulators.",
            "color": "var(--ink)",
        },
        {
            "rank": "#06",
            "city": "Delhi NCR",
            "share_pct": 10,
            "headline": "~10% Talent Share — Consulting, Telecom & Consumer Tech",
            "specialization": "Global analytics, consulting delivery pods, semiconductor IP (Noida) & e-commerce tech.",
            "corridors": "Gurugram Cyber City/Udyog Vihar & Noida Sector-62/144 expressway clusters.",
            "color": "var(--accent)",
        },
    ],
    "tier2_rising": {
        "eyebrow": "THE NEXT FRONTIER (~6% SHARE)",
        "title": "Why Tier-2 & Fintech enclaves Are Catching Spillover",
        "challengers": [
            {"city": "GIFT City (Ahmedabad)", "edge": "IFSC tax & cross-border treasury hubs", "score": "FINANCE GATEWAY"},
            {"city": "Coimbatore & Kochi", "edge": "Embedded engineering & lower attrition", "score": "HIGH RETENTION"},
            {"city": "Jaipur, Indore & Bhubaneswar", "edge": "State subsidies & multi-university pipelines", "score": "COST ADVANTAGE"},
        ],
    },
    "concentration": {
        "eyebrow": "WHAT THE RANKING MISSES",
        "title": "The Cost of Over-Concentrating in Two Corridors",
        "points": [
            {"num": "2/3", "t": "Two-Thirds Pick Two Cities", "b": "~66% of brand-new setups land in Bengaluru or Hyderabad, bidding up prime office rents & senior engineering pay."},
            {"num": "3,700+", "t": "Single Firms Running Multi-City Pods", "b": "India's 2,100+ GCCs operate 3,700+ individual units—splitting core IP in Bengaluru with back-up execution hubs in Pune/Chennai."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "RANKING WRAP-UP",
        "title": "Cities Win on Domain Depth, Not Just Headcount",
        "takeaway": "Bengaluru leads in scale by more than 2x, yet Pune owns automotive ER&D, Mumbai owns banking quant, and Hyderabad is closing the gap fastest.",
        "sources": [
            "NASSCOM-Zinnov India GCC Landscape Reports (2,100+ GCCs / 2.3M+ workforce)",
            "Zinnov City Talent Distribution & New Center Setup Tracking",
        ],
        "cta": "Which Indian city should expand its R&D infrastructure next? Drop it below.",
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
    oc = data["overview_chart"]
    hubs = data["ranked_hubs"]
    t2 = data["tier2_rising"]
    con = data["concentration"]
    extra = data.get("extra_slides", [])
    total = 5 + len(hubs) + len(extra)
    slides: List[str] = []

    # 1. Cover with mini leaderboard bars
    cover_bars = ""
    for idx, b in enumerate(c["bars"][:4]):
        y = 26 + idx * 54
        w = int(620 * (float(b["share"]) / 36.0))
        fill = "var(--accent)" if idx == 0 else ("var(--green)" if idx == 1 else "var(--ink)")
        cover_bars += f"""
        <text x="20" y="{y+22}" font-size="22" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">{esc(b['city'])}</text>
        <rect x="200" y="{y}" width="{w}" height="32" rx="6" fill="{fill}"/>
        <text x="{214+w}" y="{y+24}" font-size="24" font-weight="900" fill="{fill}" font-family="Bahnschrift, Segoe UI, sans-serif">{b['share']}%</text>
        """
    cover_svg = f'<svg viewBox="0 0 968 248" width="968" height="248" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{cover_bars}</svg>'
    body1 = f"""
    <div class="rk-top"><span>{esc(handle)}</span><span class="rk-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num rk-h1">{esc(c['title'])}</h1>
    <p class="rk-sub">{esc(c['subtitle'])}</p>
    <div class="rk-svg">{cover_svg}</div>
    <div class="rk-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .rk-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .rk-tg{color:var(--accent);letter-spacing:1.3px;}
    .rk-h1{font-size:68px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .rk-sub{font-size:25px;line-height:1.4;color:var(--body);margin-bottom:18px;}
    .rk-svg{flex:1;display:flex;align-items:center;}
    .rk-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Full 6-Hub Leaderboard Chart
    full_bars = ""
    max_sh = max([float(h["share_pct"]) for h in hubs] + [35.0])
    for idx, h in enumerate(hubs):
        y = 18 + idx * 72
        w = int(580 * (float(h["share_pct"]) / max_sh))
        full_bars += f"""
        <text x="10" y="{y+34}" font-size="23" font-weight="900" fill="{h['color']}" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(h['rank'])}</text>
        <text x="78" y="{y+34}" font-size="24" font-weight="800" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">{esc(h['city'])}</text>
        <rect x="260" y="{y+8}" width="590" height="36" rx="8" fill="var(--surface-tint)"/>
        <rect x="260" y="{y+8}" width="{w}" height="36" rx="8" fill="{h['color']}"/>
        <text x="{274+w}" y="{y+34}" font-size="25" font-weight="900" fill="{h['color']}" font-family="Bahnschrift, Segoe UI, sans-serif">{h['share_pct']}%</text>
        """
    full_svg = f'<svg viewBox="0 0 968 465" width="968" height="465" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{full_bars}</svg>'
    body2 = f"{header_block(oc['eyebrow'], oc['title'], oc['subtitle'])}<div class='oc-s'>{full_svg}</div><p class='oc-n'>{esc(oc['note'])}</p>"
    css2 = editorial_head_css(46) + ".oc-s{flex:1;display:flex;align-items:center;}.oc-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3-8. Ranked Hub Spotlights
    for idx, h in enumerate(hubs, start=3):
        bar_w = int(100 * (float(h["share_pct"]) / max_sh))
        hbody = f"""
        <div class="hb-top">
          <span class="display-num hb-rk" style="color:{h['color']};">{esc(h['rank'])}</span>
          <span class="hb-ct">{esc(h['city'].upper())}</span>
          <span class="display-num hb-pc" style="color:{h['color']};">{h['share_pct']}%</span>
        </div>
        <div class="hb-trk"><div class="hb-fil" style="width:{bar_w}%;background:{h['color']};"></div></div>
        <h2 class="hb-hd">{esc(h['headline'])}</h2>
        <div class="hb-cols">
          <div class="hb-c">
            <div class="hb-cl">CORE SPECIALIZATION</div>
            <div class="hb-cb">{esc(h['specialization'])}</div>
          </div>
          <div class="hb-c">
            <div class="hb-cl" style="color:var(--green);">CLUSTERS &amp; ADVANTAGE</div>
            <div class="hb-cb">{esc(h['corridors'])}</div>
          </div>
        </div>
        """
        hcss = """
        .hb-top{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px;}
        .hb-rk{font-size:88px;font-weight:900;line-height:0.9;}
        .hb-ct{font-size:34px;font-weight:900;letter-spacing:1.2px;color:var(--ink-strong);}
        .hb-pc{font-size:66px;font-weight:900;line-height:0.9;}
        .hb-trk{height:14px;background:var(--surface-tint);border-radius:99px;overflow:hidden;margin-bottom:30px;}
        .hb-fil{height:100%;border-radius:99px;}
        .hb-hd{font-size:40px;font-weight:900;line-height:1.15;color:var(--ink-strong);margin-bottom:32px;}
        .hb-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:34px;border-top:3px solid var(--ink);padding-top:30px;}
        .hb-cl{font-size:20px;font-weight:900;letter-spacing:1.3px;color:var(--accent);margin-bottom:14px;}
        .hb-cb{font-size:26px;line-height:1.45;color:var(--body);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=hbody, footer_text=m["footer_text"], extra_css=hcss))

    # 9. Tier-2 Rising Challengers
    s_t2 = 3 + len(hubs)
    ch_rows = "".join(
        f'<div class="t2-r"><div class="t2-t"><span class="t2-c">{esc(ch["city"])}</span><span class="t2-s">{esc(ch["score"])}</span></div><div class="t2-b">{esc(ch["edge"])}</div></div>'
        for ch in t2["challengers"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_t2, total_slides=total, body_html=f"{header_block(t2['eyebrow'], t2['title'])}<div class='t2-l'>{ch_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".t2-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.t2-r{border-bottom:1.5px solid var(--hairline);padding:26px 0;}.t2-r:last-child{border-bottom:none;}.t2-t{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;}.t2-c{font-size:32px;font-weight:900;color:var(--ink-strong);}.t2-s{font-size:19px;font-weight:900;letter-spacing:1.2px;color:var(--green);}.t2-b{font-size:25px;line-height:1.4;color:var(--body);}"))

    # 10. Concentration Watch
    s_con = s_t2 + 1
    c_rows = "".join(
        f'<div class="cn-r"><div class="display-num cn-n">{esc(p["num"])}</div><div><div class="cn-t">{esc(p["t"])}</div><div class="cn-b">{esc(p["b"])}</div></div></div>'
        for p in con["points"]
    )
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_con, total_slides=total, body_html=f"{header_block(con['eyebrow'], con['title'])}<div class='cn-l'>{c_rows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".cn-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.cn-r{display:grid;grid-template-columns:230px 1fr;gap:24px;align-items:start;border-bottom:1.5px solid var(--hairline);padding:28px 0;}.cn-r:last-child{border-bottom:none;}.cn-n{font-size:74px;font-weight:900;color:var(--accent);line-height:0.95;}.cn-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:10px;}.cn-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_con + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Ranking / Top N",
        default_pptx_name="17_Ranking_Top_N_Template.pptx",
        preview_slug="17_ranking_top_n",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
