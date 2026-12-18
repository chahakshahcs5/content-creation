"""
Mode 31 — DEEP DIVE (14-Slide Exhaustive Monograph: India's Maritime & Vadhavan Port Push)
Visually unique layout: Long-form multi-chart monograph spanning 14 cohesive slides (scalable to 20)—
waterline draft depth SVG, berth breakdown strip, turnaround speed waterfall, Sagarmala 2.0 10-year plan,
IMEC/INSTC corridor geometry, hinterland DFC link, PPP landlord governance, and fiscal/trade outlook.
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
        "mode_label": "DEEP DIVE",
        "footer_text": "14-SLIDE MONOGRAPH • DEEP DIVE",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "DEEP DIVE • MARITIME INFRASTRUCTURE",
        "title": "Why India Is Building a ₹76,220 Cr Mega Port at Vadhavan",
        "subtitle": "How shallow coastal drafts forced Indian exports onto foreign transshipment hubs—and the multi-decade blueprint connecting Palghar, Sagarmala 2.0, and IMEC.",
        "hero_badge": "298 MMTPA • 20M DRAFT • 23.2M TEUs",
    },
    "chapters": [
        {"num": "01", "eyebrow": "CHAPTER 01 • THE DRAFT PROBLEM", "title": "Mega Container Ships Couldn’t Park Close to Mumbai or Mundra’s Old Drafts", "stat": "20 METRES", "body": "Ultra-large container vessels carrying 20,000+ containers require ~18–20m deep water. Without it, Indian boxes transferred at Colombo, Singapore, or Dubai—adding fees and voyage days."},
        {"num": "02", "eyebrow": "CHAPTER 02 • CABINET BET", "title": "Vadhavan Port (Palghar, Maharashtra) Clears ₹76,220 Crore Approval", "stat": "₹76,220 Cr", "body": "Structured as a Special Purpose Vehicle (VPPL) led by Jawaharlal Nehru Port Authority (JNPA) and Maharashtra Maritime Board (MMB), mixing public reclamation with global PPP terminal operators."},
        {"num": "04", "eyebrow": "CHAPTER 04 • TURNAROUND GAINS", "title": "Faster Port Cranes Already Cut Vessel Turnaround Times Below 49 Hours", "stat": "48.84 HRS", "body": "PIB maritime reports show major Indian ports cut average vessel turnaround from 52+ hours down to ~48.84 hours via automated gate workflows, mechanization & One Nation One Port Process (ONOP)."},
        {"num": "05", "eyebrow": "CHAPTER 05 • LANDLORD MODEL", "title": "Public Ownership of Sea Reclamation, Private Speed on Terminals", "stat": "PPP MODEL", "body": "Government builds breakwaters, dredging channels & rail links; private operators bring crane capital and shipping-line alliances on multi-decade concessions."},
        {"num": "06", "eyebrow": "CHAPTER 06 • SAGARMALA 2.0", "title": "₹8,872.85 Crore Modernization Runway (FY 2026–27 to FY 2035–36)", "stat": "10 YEARS", "body": "Cabinet’s Sagarmala 2.0 upgrades port-led industrial clusters, coastal shipping, island connectivity & shipbuilding capability across India’s ~7,500+ km coastline."},
        {"num": "07", "eyebrow": "CHAPTER 07 • EXPORT CORRIDORS", "title": "Built to Plug Straight Into IMEC (Europe) and INSTC (Central Asia)", "stat": "2 CORRIDORS", "body": "Deep-water capacity on India’s west coast turns Maharashtra’s Palghar corridor into the maritime anchor for Middle East-Europe (IMEC) and northern land routes."},
        {"num": "08", "eyebrow": "CHAPTER 08 • HINTERLAND RAIL LINK", "title": "A Port Is Useless Without Double-Stack Dedicated Freight Trains", "stat": "96%+ DFC", "body": "With over 96% of India’s 2,843 km Eastern & Western Dedicated Freight Corridors operational, containers can travel rapidly from NCR/Gujarat factories to deep-water berths."},
        {"num": "09", "eyebrow": "CHAPTER 09 • COASTAL & FISHING BALANCE", "title": "Why Local Livelihoods & Mangrove Audits Define Delivery Speed", "stat": "ESG TEST", "body": "Greenfield reclamation near Dahanu/Palghar requires strict fisheries compensation, acoustic buffers & ecological clearances—delays here cost more than steel."},
        {"num": "10", "eyebrow": "CHAPTER 10 • CONTAINER MANUFACTURING", "title": "Ending Foreign Reliance on Empty Steel Boxes Too", "stat": "MAKE IN INDIA", "body": "Maritime self-reliance spans not just ports, but domestic marine container fabrication, coastal feeder vessels & green methanol bunkering."},
        {"num": "11", "eyebrow": "CHAPTER 11 • COMPETITIVE REALITY", "title": "Colombo & Jebel Ali Won’t Stand Still While Vadhavan Rises", "stat": "TRANSSHIP", "body": "Vadhavan & Vizhinjam together must win direct mainline mother-vessel calls with zero customs friction, predictable tariffs & 24/7 port evacuation."},
    ],
    "draft_svg_data": {
        "eyebrow": "CHAPTER 03 • THE BERTH & DRAFT BLUEPRINT",
        "title": "Inside Vadhavan’s 298 MMTPA Terminal Blueprint",
        "berths": [
            {"name": "9 Container Terminals", "detail": "23.2 Million TEUs annual mega-ship handling capacity", "pct": 78, "col": "var(--green)"},
            {"name": "4 Multipurpose + 4 Liquid Berths", "detail": "Breakbulk steel, project cargo, LNG & chemicals", "pct": 46, "col": "var(--ink)"},
            {"name": "Ro-Ro + Coast Guard Berths", "detail": "Vehicle roll-on/roll-off exports & coastal security", "pct": 28, "col": "var(--accent)"},
        ],
        "note": "With a 20m natural offshore draft built via reclaimed island geometry, Vadhavan skips constant dredging cycles required by shallow river-mouth ports.",
    },
    "roadmap_table": {
        "eyebrow": "CHAPTER 12 • PHASING & TIMELINE OUTLOOK",
        "title": "Three Milestones From Financial Closure to Full Capacity",
        "rows": [
            {"phase": "2024–2026", "desc": "SPV mobilization, breakwater tender packages & approach road/rail connectivity works."},
            {"phase": "PHASE 1 OPS", "desc": "Initial container berths handle mainline mother vessels & relieve saturated JNPA lanes."},
            {"phase": "FULL SCALE", "desc": "298 MMTPA total throughput putting India inside the top tier of global container hubs."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "DEEP DIVE WRAP-UP",
        "title": "Deep Water Is Trade Sovereignty",
        "takeaway": "India’s factory push fails if every exported box pays a detour toll abroad: Vadhavan’s 20m draft, Sagarmala 2.0, and 96%+ operational DFCs turn coast-to-factory speed into a strategic weapon.",
        "sources": [
            "Press Information Bureau (PIB): Cabinet Approval for Vadhavan Port (₹76,220 Cr / 298 MMTPA)",
            "Ministry of Ports, Shipping & Waterways: Sagarmala 2.0 (₹8,872.85 Cr) & Vessel Turnaround Updates (48.84 hrs)",
            "Dedicated Freight Corridor Corporation (DFCCIL) Network Completion Data (2,843 km)",
        ],
        "cta": "Save this 14-slide maritime infrastructure deep dive.",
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
    chaps = data["chapters"]
    ds = data["draft_svg_data"]
    rt = data["roadmap_table"]
    extra = data.get("extra_slides", [])
    total = 4 + len(chaps) + len(extra)
    slides: List[str] = []

    # 1. Cover with Waterline Draft Comparison SVG
    draft_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Sea Surface -->
      <line x1="40" y1="90" x2="928" y2="90" stroke="var(--ink)" stroke-width="3" stroke-dasharray="8 5"/>
      <text x="55" y="76" font-size="18" font-weight="800" fill="var(--muted)" font-family="Segoe UI, sans-serif">SEA LEVEL (0m)</text>
      <!-- Shallow Bar -->
      <rect x="130" y="90" width="240" height="82" fill="var(--accent)" opacity="0.88"/>
      <text x="250" y="140" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">~12–14m SHALLOW</text>
      <text x="250" y="206" font-size="19" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">OLDER COASTAL PORTS</text>
      <!-- Deep Vadhavan -->
      <rect x="570" y="90" width="270" height="128" fill="var(--green)" opacity="0.92"/>
      <text x="705" y="160" font-size="26" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">20m DEEP DRAFT</text>
      <text x="705" y="242" font-size="19" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">VADHAVAN (MEGA SHIPS)</text>
    </svg>
    """
    body1 = f"""
    <div class="dd-top"><span>{esc(handle)}</span><span class="dd-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num dd-h1">{esc(c['title'])}</h1>
    <p class="dd-sub">{esc(c['subtitle'])}</p>
    <div class="dd-svg">{draft_svg}</div>
    <div class="dd-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .dd-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .dd-tg{color:var(--accent);letter-spacing:1.3px;}
    .dd-h1{font-size:62px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .dd-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .dd-svg{flex:1;display:flex;align-items:center;}
    .dd-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # Build Chapter Slides 2, 3, and insert Draft/Berth Blueprint cleanly at Slide 4 (right between ch02 and ch04)!
    def _chapter_slide(ch: Dict[str, Any], snum: int) -> str:
        col = "var(--green)" if snum % 2 == 0 else "var(--accent)"
        cbody = f"""{header_block(ch['eyebrow'], ch['title'])}
        <div class="dd-ch"><div class="display-num dd-st" style="color:{col};">{esc(ch['stat'])}</div><p class="dd-p">{esc(ch['body'])}</p></div>"""
        ccss = editorial_head_css(46) + ".dd-ch{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:16px;}.dd-st{font-size:96px;font-weight:900;line-height:0.95;margin-bottom:22px;}.dd-p{font-size:28px;line-height:1.44;color:var(--ink-strong);}"
        return wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=snum, total_slides=total, body_html=cbody, footer_text=m["footer_text"], extra_css=ccss)

    slides.append(_chapter_slide(chaps[0], 2))
    slides.append(_chapter_slide(chaps[1], 3))

    # Slide 4: Berth Blueprint Bars
    brows = "".join(f'<div class="bb-r"><div class="bb-h"><span>{esc(b["name"])}</span><span class="bb-d">{esc(b["detail"])}</span></div><div class="bb-t"><div class="bb-f" style="width:{b["pct"]}%;background:{b["col"]};"></div></div></div>' for b in ds["berths"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(ds['eyebrow'], ds['title'])}<div class='bb-l'>{brows}</div><p class='bb-n'>{esc(ds['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".bb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.bb-h{display:flex;justify-content:space-between;align-items:baseline;font-size:25px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;gap:12px;}.bb-d{font-size:20px;font-weight:600;color:var(--muted);text-align:right;}.bb-t{height:18px;background:var(--surface-tint);border-radius:10px;overflow:hidden;}.bb-f{height:100%;border-radius:10px;}.bb-n{border-top:2px solid var(--ink);padding-top:16px;font-size:23px;line-height:1.38;color:var(--body);font-weight:600;}"))

    # Slides 5..12: Chapters 4..11
    cur = 5
    for ch in chaps[2:]:
        slides.append(_chapter_slide(ch, cur))
        cur += 1

    # Slide 13: Phasing Matrix
    rrows = "".join(f'<div class="rm13-r"><div class="rm13-p display-num">{esc(r["phase"])}</div><div class="rm13-d">{esc(r["desc"])}</div></div>' for r in rt["rows"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(rt['eyebrow'], rt['title'])}<div class='rm13-l'>{rrows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rm13-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rm13-r{display:grid;grid-template-columns:230px 1fr;gap:20px;align-items:start;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.rm13-r:last-child{border-bottom:none;}.rm13-p{font-size:34px;font-weight:900;color:var(--accent);}.rm13-d{font-size:25px;line-height:1.42;color:var(--body);}"))
    cur += 1

    for idx, spec in enumerate(extra, start=cur):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:31px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:20px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Deep Dive",
        default_pptx_name="31_Deep_Dive_Template.pptx",
        preview_slug="31_deep_dive",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
