"""Paradox Mode Carousel Builder (10-Slide Dual-Force Clash & Duck Curve Deck).

Visual Signature: Mirrored opposing arrows colliding at center, diverging dual metrics,
grid 'Duck Curve' SVG diagram, and storage-bridge synthesis.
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
        "mode_label": "PARADOX",
        "issue_code": "TENSION 16",
        "footer_text": "TWO TRUE NUMBERS CLASH  ·  PARADOX",
        "closing_footer_text": "SAVE  ·  SHARE  ·  THINK DEEPER",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "INDIA ENERGY TRANSITION · MNRE / CEA",
        "left_num": "150.2 GW",
        "left_lbl": "Installed Solar (Mar 2026)",
        "right_num": "1,040 MT",
        "right_lbl": "Domestic Coal Output (FY26)",
        "title": "Why Record Solar Growth Coexists With Record Coal Output",
        "subtitle": "Both numbers are 100% real—here is why India’s grid runs faster on solar at noon yet relies on coal at night.",
    },
    "clash": {
        "eyebrow": "THE TWO SIDES",
        "title": "A Paradox That Isn’t Hypocrisy — It’s Grid Physics",
        "fact_a": "Non-fossil power capacity crossed >50% (~54%) with 44.61 GW of solar added in FY26 alone.",
        "fact_b": "Domestic coal output hit 1,040.08 million tonnes in FY26, slashing thermal coal imports by 27%+.",
    },
    "duck": {
        "eyebrow": "THE EVENING RAMP",
        "title": "The ‘Duck Curve’: Noon Surplus vs. 7 PM Peak",
        "explain": "Solar floods the grid between 10 AM and 4 PM — then drops to zero right as factories, ACs, and home lights peak after sunset.",
    },
    "capacity_vs_gen": {
        "eyebrow": "THE CAPACITY TRAP",
        "title": "Why 54% Capacity Doesn’t Mean 54% Electricity Yet",
        "solar_cuf": {"label": "Solar Plant Load / Capacity Factor", "val": "~18–22%", "note": "Sun shines ~5–6 peak hours daily"},
        "coal_plf": {"label": "Thermal Coal Baseload Factor", "val": "~65–70%+", "note": "Runs 24/7 through evening & monsoon peaks"},
    },
    "demand": {
        "eyebrow": "GROWING PIE",
        "title": "India Isn’t Shrinking Its Grid — Demand Is Booming",
        "points": [
            {"t": "Industrial & EV Load Rising", "b": "Cooling demand, railways & factories push peak evening gigawatts higher yearly."},
            {"t": "Renewables Meet Incremental Growth", "b": "New solar covers daytime surge while coal guards against blackouts."},
        ],
    },
    "imports": {
        "eyebrow": "DOMESTIC COAL SHIFT",
        "title": "Why Domestic Coal Surged While Imports Dropped 27%+",
        "body": "Expanding domestic commercial mines lifted output to 1,040 MT so India could burn local coal instead of spending precious foreign exchange on thermal coal imports.",
    },
    "storage": {
        "eyebrow": "THE MISSING PIECE",
        "title": "What Unlocks True Solar-Only Evenings",
        "levers": [
            {"num": "01", "title": "Utility Battery Storage (BESS)", "body": "Stores cheap noon solar to discharge during 6–10 PM peaks."},
            {"num": "02", "title": "Pumped Hydro Storage", "body": "Pumps water uphill at midday, releases hydro turbines at night."},
            {"num": "03", "title": "Green Energy Corridors", "body": "High-voltage lines carry surplus Rajasthan/Gujarat solar nationwide."},
        ],
    },
    "global": {
        "eyebrow": "GLOBAL STANDING",
        "title": "3rd Largest Globally in Renewable Capacity",
        "stat": "#3",
        "body": "India retains #3 global rank in renewable installed capacity even while industrializing from low per-capita energy use.",
    },
    "resolution": {
        "eyebrow": "RESOLVING THE PARADOX",
        "title": "Capacity First, Storage Second, Phase-Down Third",
        "steps": [
            "Solar solves daytime cost today (cheaper than new coal)",
            "Storage batteries & pumped hydro solve 7 PM sunset peaks next",
            "Only then can baseload coal share structurally decline",
        ],
    },
    "closing": {
        "eyebrow": "PARADOX DECODED & SOURCES",
        "title": "Transition Means Stacking Before Replacing",
        "takeaway": "150+ GW solar and 1,040 MT coal aren’t contradictions—they reflect a rapidly electrifying economy building storage to bridge sunset peaks.",
        "sources": [
            "Ministry of New & Renewable Energy (MNRE) / PIB — 150.26 GW Solar (Mar 2026)",
            "Ministry of Coal / CEA / PIB — 1,040.08 MT Output & 27%+ Import Drop (FY26)",
        ],
        "cta": "Save this energy brief · Share with climate & policy readers",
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
    clash_svg = f"""
    <svg viewBox="0 0 968 280" width="968" height="280" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="20" y1="140" x2="430" y2="140" stroke="var(--green)" stroke-width="10" stroke-linecap="round"/>
      <polygon points="452,140 422,122 422,158" fill="var(--green)"/>
      <line x1="948" y1="140" x2="538" y2="140" stroke="var(--accent)" stroke-width="10" stroke-linecap="round"/>
      <polygon points="516,140 546,122 546,158" fill="var(--accent)"/>
      <text x="200" y="74" font-size="60" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(c['left_num'])}</text>
      <text x="200" y="106" font-size="21" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(c['left_lbl'])}</text>
      <text x="768" y="74" font-size="60" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(c['right_num'])}</text>
      <text x="768" y="106" font-size="21" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(c['right_lbl'])}</text>
      <text x="484" y="218" font-size="26" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Georgia, serif" font-style="italic">BOTH ARE TRUE AT ONCE</text>
    </svg>
    """
    body1 = f"""
    <div class="px-top"><span>{esc(handle)}</span><span class="px-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num px-h1">{esc(c['title'])}</h1>
    <p class="px-sub">{esc(c['subtitle'])}</p>
    <div class="px-svg">{clash_svg}</div>
    """
    css1 = """
    .px-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .px-tg{color:var(--accent);letter-spacing:1.3px;}
    .px-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .px-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:16px;}
    .px-svg{flex:1;display:flex;align-items:center;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Clash
    clh = data["clash"]
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(clh['eyebrow'], clh['title'])}<div class='clh-g'><div class='clh-b' style='border-left-color:var(--green);'><div class='clh-k' style='color:var(--green);'>CLEAN CAPACITY SURGE</div><div class='clh-t'>{esc(clh['fact_a'])}</div></div><div class='clh-b' style='border-left-color:var(--accent);'><div class='clh-k' style='color:var(--accent);'>COAL BASELOAD PEAK</div><div class='clh-t'>{esc(clh['fact_b'])}</div></div></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".clh-g{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:16px;}.clh-b{border-left:6px solid;padding-left:24px;}.clh-k{font-size:21px;font-weight:900;letter-spacing:1.3px;margin-bottom:10px;}.clh-t{font-size:30px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

    # 3. Duck Curve SVG
    dk = data["duck"]
    duck_svg = """
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="60" y1="310" x2="908" y2="310" stroke="var(--hairline-strong)" stroke-width="2"/>
      <!-- Total demand line -->
      <path d="M 80 220 Q 350 180 560 150 Q 750 80 888 180" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="8 6"/>
      <!-- Net load after solar (The Duck Belly!) -->
      <path d="M 80 220 Q 260 200 440 285 Q 580 295 740 86 Q 820 110 888 180" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
      <text x="468" y="214" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">NOON SOLAR SURPLUS</text>
      <circle cx="740" cy="86" r="14" fill="var(--accent)"/>
      <text x="740" y="54" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">7 PM SUNSET RAMP</text>
      <text x="80" y="352" font-size="19" font-weight="700" fill="var(--muted)" font-family="Segoe UI, sans-serif">6 AM</text>
      <text x="460" y="352" font-size="19" font-weight="700" fill="var(--muted)" font-family="Segoe UI, sans-serif">12 PM</text>
      <text x="740" y="352" font-size="19" font-weight="700" fill="var(--accent)" font-family="Segoe UI, sans-serif">7 PM</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(dk['eyebrow'], dk['title'])}<div class='dk-s'>{duck_svg}</div><p class='dk-p'>{esc(dk['explain'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".dk-s{flex:1;display:flex;align-items:center;}.dk-p{border-top:2px solid var(--ink);padding-top:20px;font-size:25px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 4. Capacity vs Generation Factor
    cg = data["capacity_vs_gen"]
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=f"{header_block(cg['eyebrow'], cg['title'])}<div class='cg4-g'><div><div class='cg4-l'>{esc(cg['solar_cuf']['label'])}</div><div class='display-num cg4-v' style='color:var(--green);'>{esc(cg['solar_cuf']['val'])}</div><div class='cg4-n'>{esc(cg['solar_cuf']['note'])}</div></div><div class='cg4-s'></div><div><div class='cg4-l'>{esc(cg['coal_plf']['label'])}</div><div class='display-num cg4-v' style='color:var(--accent);'>{esc(cg['coal_plf']['val'])}</div><div class='cg4-n'>{esc(cg['coal_plf']['note'])}</div></div></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".cg4-g{flex:1;display:grid;grid-template-columns:1fr 2px 1fr;gap:26px;border-top:2px solid var(--ink);margin-top:20px;padding-top:40px;}.cg4-s{background:var(--hairline-strong);}.cg4-l{font-size:24px;font-weight:800;color:var(--ink-strong);margin-bottom:18px;line-height:1.3;}.cg4-v{font-size:80px;font-weight:900;line-height:1;margin-bottom:16px;}.cg4-n{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 5. Growing Pie
    dm = data["demand"]
    dm_r = "".join(f'<div class="dm5-r"><div class="dm5-t">{esc(p["t"])}</div><div class="dm5-b">{esc(p["b"])}</div></div>' for p in dm["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=f"{header_block(dm['eyebrow'], dm['title'])}<div class='dm5-l'>{dm_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".dm5-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.dm5-r{border-bottom:1.5px solid var(--hairline);padding:34px 0;}.dm5-r:last-child{border-bottom:none;}.dm5-t{font-size:32px;font-weight:900;color:var(--accent);margin-bottom:12px;}.dm5-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    # 6. Import Drop Spotlight
    im = data["imports"]
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=f"{header_block(im['eyebrow'], im['title'])}<div class='im-b'><div class='display-num im-num'>−27%+</div><p class='im-p'>{esc(im['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".im-b{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.im-num{font-size:122px;font-weight:900;color:var(--green);line-height:0.95;margin-bottom:24px;}.im-p{font-size:29px;line-height:1.42;color:var(--ink-strong);}"))

    # 7. Missing Piece: Storage
    st = data["storage"]
    st_r = "".join(f'<div class="st7-r"><div class="display-num st7-n">{esc(l["num"])}</div><div><div class="st7-t">{esc(l["title"])}</div><div class="st7-b">{esc(l["body"])}</div></div></div>' for l in st["levers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=f"{header_block(st['eyebrow'], st['title'])}<div class='st7-l'>{st_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".st7-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.st7-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:24px 0;}.st7-r:last-child{border-bottom:none;}.st7-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.st7-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.st7-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 8. Global Standing
    gl = data["global"]
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=f"{header_block(gl['eyebrow'], gl['title'])}<div class='gl8'><div class='display-num gl8-s'>{esc(gl['stat'])}</div><p class='gl8-p'>{esc(gl['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".gl8{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.gl8-s{font-size:132px;font-weight:900;color:var(--accent);line-height:0.9;margin-bottom:24px;}.gl8-p{font-size:30px;line-height:1.42;color:var(--ink-strong);}"))

    # 9. Resolution Steps
    rs = data["resolution"]
    rs_r = "".join(f'<div class="rs-r"><span class="display-num rs-n">0{i+1}</span><span class="rs-t">{esc(s)}</span></div>' for i, s in enumerate(rs["steps"]))
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=f"{header_block(rs['eyebrow'], rs['title'])}<div class='rs-l'>{rs_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(48) + ".rs-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.rs-r{display:grid;grid-template-columns:80px 1fr;gap:20px;align-items:center;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.rs-r:last-child{border-bottom:none;}.rs-n{font-size:58px;font-weight:900;color:var(--accent);line-height:1;}.rs-t{font-size:27px;font-weight:700;line-height:1.38;color:var(--ink-strong);}"))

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
        mode_name="Paradox",
        default_pptx_name="16_Paradox_Template.pptx",
        preview_slug="16_paradox",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
