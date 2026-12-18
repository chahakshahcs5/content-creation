"""
Mode 22 — ROADMAP / WHAT'S NEXT (ISRO Space Vision 2025–2040)
Visually unique layout: Orbital arc SVG trajectory, horizontal Gantt milestone track spanning 2025–2040,
step-by-step phase dossiers, and technical gates required before 2040.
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
        "mode_label": "ROADMAP",
        "footer_text": "UPCOMING MILESTONES • ROADMAP",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SPACE VISION 2047 • ISRO / PIB",
        "title": "ISRO’s Next 15 Years: From Orbital Docking to Moon Boots",
        "subtitle": "Gaganyaan crewed flight, Chandrayaan-4 sample return, an Indian space station by 2035, and a human lunar landing by 2040.",
        "hero_badge": "GAGANYAAN • BAS 2035 • MOON 2040",
    },
    "gantt": {
        "eyebrow": "THE MASTER GANTT TRACK",
        "title": "Four Overlapping Tracks Leading to 2040",
        "bars": [
            {"label": "SPADEX & Gaganyaan Crew", "span": "2025–2028", "x": 120, "w": 240, "col": "var(--accent)"},
            {"label": "Chandrayaan-4 & -5 (LUPEX)", "span": "2027–2029", "x": 260, "w": 220, "col": "var(--ink)"},
            {"label": "Bharatiya Antariksh Station (BAS-01 → 5 Modules)", "span": "2028–2035", "x": 380, "w": 320, "col": "var(--green)"},
            {"label": "NGLV Heavy Lift → Human Moon Landing", "span": "2030–2040", "x": 490, "w": 370, "col": "var(--accent)"},
        ],
        "note": "Each milestone depends on mastering the earlier step—especially autonomous docking and heavy-lift LOX-methane stages.",
    },
    "phases": [
        {
            "window": "NEAR-TERM • 2025–2027",
            "title": "01. Mastering Autonomous Docking (SPADEX)",
            "focus": "Before building a space station or returning Moon samples, satellites must rendezvous in orbit with millimetre precision.",
            "deliverable": "Verified autonomous capture, undocking & in-orbit power transfer in Low Earth Orbit.",
            "col": "var(--ink)",
        },
        {
            "window": "TARGET: 2027–2028",
            "title": "02. Gaganyaan Crewed Spaceflight",
            "focus": "Preceded by uncrewed flights carrying humanoid Vyommitra to validate human-rated L110 stages, ECLSS life support & sea recovery.",
            "deliverable": "First Indian astronauts launched to ~400 km orbit and safely brought home.",
            "col": "var(--accent)",
        },
        {
            "window": "TARGET: AROUND 2027",
            "title": "03. Chandrayaan-4 Lunar Sample Return",
            "focus": "Multi-module mission to land near ~84°–86° South on the Moon, drill soil/rock samples, ascend, dock in lunar orbit & re-enter Earth.",
            "deliverable": "First sovereign physical Moon samples brought back to Indian labs.",
            "col": "var(--ink)",
        },
        {
            "window": "FIRST MODULE: 2028 → FULL 5-MODULE: 2035",
            "title": "04. Bharatiya Antariksh Station (BAS)",
            "focus": "Cabinet cleared base module BAS-01 targeted by 2028, expanding stepwise to a full 5-module orbital laboratory by 2035.",
            "deliverable": "Permanent Indian microgravity research & crew rotation platform in LEO.",
            "col": "var(--green)",
        },
        {
            "window": "PRECURSOR POLAR SCOUT + HEAVY ROCKET",
            "title": "05. Chandrayaan-5 (LUPEX) & NGLV Launcher",
            "focus": "ISRO lander + Japan’s JAXA rover hunt polar water-ice, while the Next Generation Launch Vehicle triples heavy-lift payload mass.",
            "deliverable": "Heavy-lift infrastructure & water-ice site data required before crewed lunar landing.",
            "col": "var(--green)",
        },
        {
            "window": "LONG HORIZON • 2040",
            "title": "06. First Indian Astronaut on the Moon",
            "focus": "Culmination of NGLV heavy launch, orbital docking experience from BAS, and precision deep-space human life support.",
            "deliverable": "Crewed lunar surface touchdown & safe Earth return.",
            "col": "var(--accent)",
        },
    ],
    "tech_gates": {
        "eyebrow": "ENGINEERING BOTTLENECKS TO WATCH",
        "title": "What Still Has to Be Proven Before 2040",
        "gates": [
            {"num": "01", "t": "Human-Rated Environmental Control (ECLSS)", "b": "Reliable CO2 scrubbing, cabin pressure, and crew escape reliability under launch stress."},
            {"num": "02", "t": "Reusable NGLV Booster Stages", "b": "Cutting cost per kg to orbit so multi-module assembly doesn’t strain annual ISRO budgets."},
            {"num": "03", "t": "Deep-Space Heat Shield & Abort Chains", "b": "Surviving higher lunar return re-entry speeds versus low-Earth-orbit returns."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "ROADMAP WRAP-UP",
        "title": "Docking First, Station Next, Moon in 2040",
        "takeaway": "ISRO’s roadmap isn’t isolated stunts—SPADEX unlocks Chandrayaan-4 & BAS, BAS builds crew endurance, and NGLV lifts the 2040 lunar stack.",
        "sources": [
            "Press Information Bureau (PIB): Space Vision 2047 & Revised Gaganyaan / BAS-01 Approvals",
            "ISRO / Department of Space Official Mission Roadmaps (SPADEX, LUPEX, NGLV)",
        ],
        "cta": "Save this timeline map to follow every launch window through 2040.",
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
    gt = data["gantt"]
    phases = data["phases"]
    tg = data["tech_gates"]
    extra = data.get("extra_slides", [])
    total = 4 + len(phases) + len(extra)
    slides: List[str] = []

    # 1. Cover with Orbital Arc Horizon SVG
    arc_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <path d="M 60 215 Q 484 20 908 165" fill="none" stroke="var(--accent)" stroke-width="5" stroke-dasharray="10 8"/>
      <circle cx="90" cy="198" r="16" fill="var(--ink)"/>
      <circle cx="330" cy="108" r="18" fill="var(--accent)"/>
      <circle cx="620" cy="96" r="20" fill="var(--green)"/>
      <circle cx="878" cy="152" r="26" fill="var(--accent)"/>
      <text x="90" y="236" font-size="20" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2025 SPADEX</text>
      <text x="330" y="72" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2027–28 CREW</text>
      <text x="620" y="60" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2035 STATION</text>
      <text x="878" y="206" font-size="22" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">2040 MOON</text>
    </svg>
    """
    body1 = f"""
    <div class="rm-top"><span>{esc(handle)}</span><span class="rm-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num rm-h1">{esc(c['title'])}</h1>
    <p class="rm-sub">{esc(c['subtitle'])}</p>
    <div class="rm-svg">{arc_svg}</div>
    <div class="rm-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .rm-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .rm-tg{color:var(--accent);letter-spacing:1.3px;}
    .rm-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .rm-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .rm-svg{flex:1;display:flex;align-items:center;}
    .rm-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Gantt Chart Overview
    g_bars = ""
    for idx, b in enumerate(gt["bars"]):
        y = 55 + idx * 92
        g_bars += f"""
        <text x="20" y="{y}" font-size="22" font-weight="900" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">{esc(b['label'])}</text>
        <rect x="20" y="{y+14}" width="928" height="30" rx="8" fill="var(--surface-tint)"/>
        <rect x="{b['x']}" y="{y+14}" width="{b['w']}" height="30" rx="8" fill="{b['col']}"/>
        <text x="{b['x']+b['w']+14}" y="{y+36}" font-size="19" font-weight="900" fill="{b['col']}" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b['span'])}</text>
        """
    g_svg = f"""
    <svg viewBox="0 0 968 425" width="968" height="425" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="120" y="24" font-size="18" font-weight="800" fill="var(--muted)" font-family="Bahnschrift, Segoe UI, sans-serif">2025</text>
      <text x="410" y="24" font-size="18" font-weight="800" fill="var(--muted)" font-family="Bahnschrift, Segoe UI, sans-serif">2030</text>
      <text x="660" y="24" font-size="18" font-weight="800" fill="var(--muted)" font-family="Bahnschrift, Segoe UI, sans-serif">2035</text>
      <text x="860" y="24" font-size="18" font-weight="800" fill="var(--muted)" font-family="Bahnschrift, Segoe UI, sans-serif">2040</text>
      <line x1="120" y1="34" x2="120" y2="415" stroke="var(--hairline)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="410" y1="34" x2="410" y2="415" stroke="var(--hairline)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="660" y1="34" x2="660" y2="415" stroke="var(--hairline)" stroke-width="1.5" stroke-dasharray="4 4"/>
      {g_bars}
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(gt['eyebrow'], gt['title'])}<div class='gt-s'>{g_svg}</div><p class='gt-n'>{esc(gt['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".gt-s{flex:1;display:flex;align-items:center;}.gt-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3-8. Mission Phase Dossiers
    for idx, ph in enumerate(phases, start=3):
        pbody = f"""
        <div class="ph-w" style="color:{ph['col']};">{esc(ph['window'])}</div>
        <h2 class="ph-t">{esc(ph['title'])}</h2>
        <div class="ph-mid"><p class="ph-f">{esc(ph['focus'])}</p></div>
        <div class="ph-dl" style="border-left-color:{ph['col']};"><span>MILESTONE DELIVERABLE:</span> {esc(ph['deliverable'])}</div>
        """
        pcss = """
        .ph-w{font-size:22px;font-weight:900;letter-spacing:1.4px;margin-bottom:14px;}
        .ph-t{font-size:48px;font-weight:900;line-height:1.08;color:var(--ink-strong);border-bottom:3px solid var(--ink);padding-bottom:20px;margin-bottom:24px;}
        .ph-mid{flex:1;display:flex;align-items:center;}
        .ph-f{font-size:31px;line-height:1.45;color:var(--body);}
        .ph-dl{border-left:6px solid;padding-left:24px;font-size:25px;line-height:1.4;color:var(--ink-strong);font-weight:700;margin-top:20px;}
        .ph-dl span{display:block;font-size:19px;font-weight:900;letter-spacing:1.2px;color:var(--muted);margin-bottom:6px;}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=pbody, footer_text=m["footer_text"], extra_css=pcss))

    # 9. Tech Gates
    s_tg = 3 + len(phases)
    grows = "".join(f'<div class="tg-r"><div class="display-num tg-n">{esc(g["num"])}</div><div><div class="tg-t">{esc(g["t"])}</div><div class="tg-b">{esc(g["b"])}</div></div></div>' for g in tg["gates"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_tg, total_slides=total, body_html=f"{header_block(tg['eyebrow'], tg['title'])}<div class='tg-l'>{grows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".tg-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.tg-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.tg-r:last-child{border-bottom:none;}.tg-n{font-size:58px;font-weight:900;color:var(--accent);line-height:0.95;}.tg-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.tg-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_tg + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Roadmap / What's Next",
        default_pptx_name="22_Roadmap_Template.pptx",
        preview_slug="22_roadmap",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
