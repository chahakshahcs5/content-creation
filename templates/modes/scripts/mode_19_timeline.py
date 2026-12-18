"""
Mode 19 — TIMELINE (42 Years of India's Semiconductor Push: 1984–2026)
Visually unique layout: Horizontal SVG milestone spine on cover, vertical connected chronological track
on overview, huge era date numerals with event banners, and ISM 2.0 fabrication track.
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
        "mode_label": "TIMELINE",
        "footer_text": "CHRONOLOGY & INFLECTION POINTS • TIMELINE",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "42-YEAR CHRONOLOGY • 1984–2026",
        "title": "India’s Chip Push: From Mohali Fire to Silicon Fabs",
        "subtitle": "How a 1989 blaze froze India’s early wafer ambition for three decades—and what finally unlocked a multi-lakh-crore manufacturing wave in the 2020s.",
        "hero_badge": "SCL • ISM 1.0 • SEMICON INDIA",
    },
    "zoom_out": {
        "eyebrow": "THE 42-YEAR SPINE",
        "title": "Five Inflection Moments That Redrew the Map",
        "milestones": [
            {"yr": "1984", "t": "SCL Mohali Starts Operations", "b": "India manufactures early 800nm logic/ASIC chips in Chandigarh-Mohali."},
            {"yr": "1989", "t": "Feb 7 Blaze Stalls Momentum", "b": "A catastrophic fire halts fabrication until 1997—missing the global PC boom."},
            {"yr": "2021", "t": "₹76,000 Cr ISM Launches", "b": "Union Cabinet backs up to 50% fiscal support for fabs & ATMP packaging."},
            {"yr": "2024", "t": "First Commercial Plants Break Ground", "b": "Dholera (Tata-PSMC), Morigaon (Tata OSAT) & Sanand complexes kick off."},
            {"yr": "2026", "t": "Packaging Output & ISM 2.0", "b": "First Made-in-India chips roll off Sanand ATMP lines; ₹1.275L Cr next-phase roadmap."},
        ],
    },
    "eras": [
        {
            "year": "1984–1997",
            "era_tag": "ERA 01 • EARLY START & LOST DECADE",
            "headline": "India Built Wafers Before Taiwan’s TSMC Was Founded",
            "story": "Semiconductor Complex Limited (SCL) in Mohali launched in 1984—ahead of much of Asia—before a massive Feb 7, 1989 fire knocked out the cleanroom until 1997.",
            "impact": "While East Asian foundries scaled 1990s PC silicon, India missed private fab capex for 30 years.",
            "col": "var(--accent)",
        },
        {
            "year": "2000–2020",
            "era_tag": "ERA 02 • DESIGN GIANT, ZERO COMMERCIAL FABS",
            "headline": "Global Chipmakers Built Design Labs in Bengaluru, Not Fabs",
            "story": "Intel, Qualcomm, Texas Instruments, and ARM scaled massive R&D teams in Bengaluru, Hyderabad & Noida—reaching ~20% of the world’s chip design engineers.",
            "impact": "Every chip tape-out designed in India still had to be fabricated & packaged abroad.",
            "col": "var(--ink)",
        },
        {
            "year": "DEC 2021",
            "era_tag": "INFLECTION 01 • POLICY RESET",
            "headline": "₹76,000 Crore India Semiconductor Mission Changes the Math",
            "story": "Cabinet approved pare-passu fiscal incentives up to 50% of project cost—eliminating the capital subsidy disadvantage that killed earlier proposals.",
            "impact": "Global OSAT & foundry partners began joint ventures with Indian conglomerates.",
            "col": "var(--green)",
        },
        {
            "year": "2023–2024",
            "era_tag": "ERA 03 • GROUND BREAKING WAVE",
            "headline": "Gujarat & Assam Turn Into Construction Sites",
            "story": "Micron ATMP broke ground in Sanand (2023), followed in 2024 by Tata-PSMC commercial fab in Dholera, Tata OSAT in Morigaon (Assam), and CG Power-Renesas in Sanand.",
            "impact": "Capital commitments quickly crossed ₹1.5–1.65 lakh crore across 12+ approved units.",
            "col": "var(--green)",
        },
        {
            "year": "2025",
            "era_tag": "INFLECTION 02 • UP THE VALUE STACK",
            "headline": "3nm Architecture Hubs & Display Driver Joint Ventures",
            "story": "India added cutting-edge 3-nanometer design hubs in Noida & Bengaluru while HCL-Foxconn secured approval for a display driver OSAT facility.",
            "impact": "Proves domestic teams design leading-edge nodes even as local fabs master mature 28–110nm chips.",
            "col": "var(--accent)",
        },
        {
            "year": "2026",
            "era_tag": "ERA 04 • COMMERCIAL ROLLOUT & ISM 2.0",
            "headline": "From Groundbreaking Photos to Packaged Chips & ₹1.275L Cr 2.0",
            "story": "2026 marked commercial ATMP ramp-ups (Micron, Kaynes, CG Power) in Sanand alongside the Dholera Semiconductor SEZ and an expanded Semicon 2.0 framework.",
            "impact": "Shift moves from subsidy approvals to factory yields, equipment localization & specialty gases.",
            "col": "var(--green)",
        },
    ],
    "hurdles": {
        "eyebrow": "THE HARD ROAD AHEAD (2026–2030)",
        "title": "Three Chokepoints Still Decide Global Competitiveness",
        "items": [
            {"num": "01", "t": "Ultrapure Water & Zero-Flicker Power", "b": "Sub-second voltage sags ruin millions in wafers; industrial grids around Dholera & Sanand must stay 99.999% steady."},
            {"num": "02", "t": "Chemical & Tooling Supply Ecosystem", "b": "Silicon wafers require imported photoresists, specialty gases & EUV/DUV spare parts until domestic clusters co-locate."},
            {"num": "03", "t": "Domestic Fabless Product Ownership", "b": "Long-term profit sits in owning chip IP sold globally—not just assembling foreign designs."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "TIMELINE TAKEAWAY",
        "title": "Decades Lost to One Pause, Years Compressed by One Reset",
        "takeaway": "What stalled in Mohali in 1989 took over three decades to restart—turning India’s world-leading chip design talent into physical manufacturing.",
        "sources": [
            "MeitY & India Semiconductor Mission (ISM) Approved Unit Briefings",
            "PIB Semicon India & SCL Historical Milestones",
        ],
        "cta": "Save this 42-year arc to track every milestone in India’s fab push.",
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
    zo = data["zoom_out"]
    eras = data["eras"]
    hd = data["hurdles"]
    extra = data.get("extra_slides", [])
    total = 4 + len(eras) + len(extra)
    slides: List[str] = []

    # 1. Cover with horizontal chronological spine SVG
    spine_svg = """
    <svg viewBox="0 0 968 230" width="968" height="230" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="70" y1="115" x2="898" y2="115" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
      <circle cx="90" cy="115" r="20" fill="var(--ink)"/>
      <circle cx="315" cy="115" r="20" fill="var(--accent)"/>
      <circle cx="595" cy="115" r="20" fill="var(--green)"/>
      <circle cx="878" cy="115" r="24" fill="var(--green)"/>
      <text x="90" y="64" font-size="30" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">1984</text>
      <text x="90" y="176" font-size="18" font-weight="800" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">SCL MOHALI</text>
      <text x="315" y="64" font-size="30" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">1989</text>
      <text x="315" y="176" font-size="18" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">THE FIRE</text>
      <text x="595" y="64" font-size="30" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2021</text>
      <text x="595" y="176" font-size="18" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">ISM RESET</text>
      <text x="878" y="64" font-size="30" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2026</text>
      <text x="878" y="176" font-size="18" font-weight="800" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">CHIPS &amp; 2.0</text>
    </svg>
    """
    body1 = f"""
    <div class="tl-top"><span>{esc(handle)}</span><span class="tl-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num tl-h1">{esc(c['title'])}</h1>
    <p class="tl-sub">{esc(c['subtitle'])}</p>
    <div class="tl-svg">{spine_svg}</div>
    <div class="tl-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .tl-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .tl-tg{color:var(--accent);letter-spacing:1.3px;}
    .tl-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .tl-sub{font-size:24px;line-height:1.4;color:var(--body);margin-bottom:12px;}
    .tl-svg{flex:1;display:flex;align-items:center;}
    .tl-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Vertical Connected Spine Overview
    zo_rows = "".join(
        f'<div class="zo-r"><div class="zo-yr display-num">{esc(ms["yr"])}</div><div class="zo-nd"><div class="zo-dot"></div></div><div class="zo-tx"><div class="zo-t">{esc(ms["t"])}</div><div class="zo-b">{esc(ms["b"])}</div></div></div>'
        for ms in zo["milestones"]
    )
    body2 = f"{header_block(zo['eyebrow'], zo['title'])}<div class='zo-l'>{zo_rows}</div>"
    css2 = editorial_head_css(47) + ".zo-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;position:relative;}.zo-r{display:grid;grid-template-columns:120px 36px 1fr;gap:14px;align-items:start;}.zo-yr{font-size:38px;font-weight:900;color:var(--accent);line-height:0.95;padding-top:4px;}.zo-nd{display:flex;flex-direction:column;align-items:center;padding-top:10px;}.zo-dot{width:18px;height:18px;border-radius:50%;background:var(--ink);border:3px solid var(--accent);}.zo-t{font-size:25px;font-weight:900;color:var(--ink-strong);margin-bottom:4px;}.zo-b{font-size:21px;line-height:1.35;color:var(--body);}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3-8. Era & Inflection Spotlights
    for idx, er in enumerate(eras, start=3):
        ebody = f"""
        <div class="er-hdr">
          <div class="er-tag">{esc(er['era_tag'])}</div>
          <div class="display-num er-yr" style="color:{er['col']};">{esc(er['year'])}</div>
        </div>
        <h2 class="er-hd">{esc(er['headline'])}</h2>
        <div class="er-mid"><p class="er-st">{esc(er['story'])}</p></div>
        <div class="er-imp" style="border-left-color:{er['col']};"><span>WHAT IT CHANGED:</span> {esc(er['impact'])}</div>
        """
        ecss = """
        .er-hdr{border-bottom:3px solid var(--ink);padding-bottom:16px;margin-bottom:26px;}
        .er-tag{font-size:20px;font-weight:900;letter-spacing:1.4px;color:var(--muted);margin-bottom:8px;}
        .er-yr{font-size:84px;font-weight:900;line-height:0.92;}
        .er-hd{font-size:42px;font-weight:900;line-height:1.12;color:var(--ink-strong);margin-bottom:26px;}
        .er-mid{flex:1;display:flex;align-items:center;}
        .er-st{font-size:29px;line-height:1.45;color:var(--body);}
        .er-imp{border-left:6px solid;padding-left:22px;font-size:24px;line-height:1.4;color:var(--ink-strong);font-weight:600;margin-top:18px;}
        .er-imp span{font-weight:900;color:var(--accent);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=ebody, footer_text=m["footer_text"], extra_css=ecss))

    # 9. Next Hurdles
    s_hd = 3 + len(eras)
    hrows = "".join(f'<div class="hd-r"><div class="display-num hd-n">{esc(it["num"])}</div><div><div class="hd-t">{esc(it["t"])}</div><div class="hd-b">{esc(it["b"])}</div></div></div>' for it in hd["items"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_hd, total_slides=total, body_html=f"{header_block(hd['eyebrow'], hd['title'])}<div class='hd-l'>{hrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".hd-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.hd-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.hd-r:last-child{border-bottom:none;}.hd-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.hd-t{font-size:27px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.hd-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_hd + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Timeline",
        default_pptx_name="19_Timeline_Template.pptx",
        preview_slug="19_timeline",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
