"""How It Works Mode Carousel Builder (10-Slide Technical Signal Schematic Deck).

Visual Signature: Engineering gantry & satellite wave schematics, sub-second latency waterfall,
hardware cutaway diagram, and settlement flow rails.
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
    run_mode_cli,
    svg_icon,
    wrap_slide_html,
)

DEFAULT_TEMPLATE_DATA: Dict[str, Any] = {
    "meta": {
        "mode_label": "HOW IT WORKS",
        "issue_code": "SCHEMATIC 03",
        "footer_text": "SWIPE THE SIGNAL  ·  HOW IT WORKS",
        "closing_footer_text": "SAVE  ·  SHARE  ·  EXPLORE",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "HIGHWAY TECH · NHAI",
        "title": "How FASTag & Barrier-Free Satellite Tolling Work",
        "subtitle": "From a battery-free sticker on your windshield to 80 km/h ANPR gantries and GNSS orbital billing.",
        "stats": [
            {"num": "98%+", "label": "National Toll Share via FASTag"},
            {"num": "<400ms", "label": "RFID Gantry Handshake"},
            {"num": "2× Fee", "label": "Cash Lane Penalty"},
        ],
    },
    "bottleneck": {
        "eyebrow": "THE PROBLEM IT SOLVED",
        "title": "Why Physical Toll Booths Caused 20-Minute Queues",
        "old": {"label": "CASH BOOTHS", "speed": "45–90 sec/car", "desc": "Stop, roll down window, count change, print paper receipt—causing huge fuel burn."},
        "new": {"label": "FASTAG + MLFF", "speed": "0 sec stop (MLFF)", "desc": "Passive RFID + high-speed overhead cameras debit linked wallets automatically."},
        "stat_note": "FASTag now handles 98%+ of total highway toll collections nationwide (PIB / NHAI).",
    },
    "hardware": {
        "eyebrow": "HARDWARE CUTAWAY",
        "title": "Inside the Battery-Free Sticker on Your Glass",
        "subtitle": "Why a thin passive UHF RFID sticker works at 100 km/h without charging.",
        "parts": [
            {"code": "01", "name": "Copper/Aluminium Coil Antenna", "desc": "Captures radio energy beamed from the overhead plaza reader to power up."},
            {"code": "02", "name": "EPC Gen-2 Silicon Chip", "desc": "Stores encrypted Tag ID, vehicle class & issuer bank code in kilobytes."},
            {"code": "03", "name": "Tamper-Proof Adhesive", "desc": "Destroys the antenna trace if peeled off—preventing vehicle swaps."},
        ],
    },
    "waterfall": {
        "eyebrow": "MILLISECOND WATERFALL",
        "title": "What Happens in 400 Milliseconds at the Plaza",
        "events": [
            {"ms": "000 ms", "title": "RF Wake-Up Pulse", "body": "Overhead 865–867 MHz reader energizes your passive windshield coil.", "pct": 18},
            {"ms": "080 ms", "title": "Encrypted Tag Read", "body": "Tag reflects unique EPC ID + class signature back to lane controller.", "pct": 38},
            {"ms": "220 ms", "title": "NPCI NETC Clearing", "body": "Toll acquirer pings issuer bank via National Electronic Toll Collection switch.", "pct": 74},
            {"ms": "400 ms", "title": "Boom Lifts & SMS", "body": "Wallet debited automatically; barrier opens & receipt hits phone.", "pct": 100},
        ],
    },
    "mlff": {
        "eyebrow": "NEXT PHASE: FREE FLOW",
        "title": "How Barrier-Free MLFF Gantries Remove Boom Gates",
        "subtitle": "NHAI combines high-speed RFID with ANPR cameras so traffic never slows.",
        "sensors": [
            {"name": "Dual UHF RFID Readers", "role": "Scans tags across multi-lane highways at full cruising speed."},
            {"name": "ANPR Number-Plate Cameras", "role": "Captures front & rear plates even if a tag is unreadable or missing."},
            {"name": "LiDAR Vehicle Profiler", "role": "Measures axle count & dimensions to enforce accurate toll class."},
        ],
    },
    "gnss": {
        "eyebrow": "SATELLITE UPGRADE",
        "title": "How GNSS Satellite Tolling Bills Exact Kilometers",
        "subtitle": "Trial corridors test On-Board Units (OBUs) that calculate pay-as-you-drive highway distance.",
        "steps": [
            {"num": "01", "title": "GPS / NavIC Lock", "body": "Vehicle OBU logs entry & exit coordinates on tolled highway geo-fences."},
            {"num": "02", "title": "Distance Computed", "body": "Cloud engine measures exact kilometers driven—no fixed-plaza overcharging."},
            {"num": "03", "title": "Auto Wallet Debit", "body": "Toll settles digitally; non-OBU vehicles use dedicated enforcement lanes."},
        ],
    },
    "money": {
        "eyebrow": "FOLLOW THE RUPEE",
        "title": "Where Your ₹120 Toll Actually Travels",
        "nodes": [
            {"role": "YOUR BANK / WALLET", "detail": "Pre-funded FASTag balance or UPI-linked account"},
            {"role": "ISSUER BANK", "detail": "Validates active KYC, non-blacklisted status & funds"},
            {"role": "NPCI NETC SWITCH", "detail": "Central clearing rail routing disputes & settlements"},
            {"role": "ACQUIRER + NHAI", "detail": "Credits highway operator & public toll pool"},
        ],
    },
    "rules": {
        "eyebrow": "2025–2026 ENFORCEMENT",
        "title": "Four Mandatory Rules Every Driver Must Know",
        "items": [
            {"tag": "1 VEHICLE = 1 TAG", "title": "Single Active FASTag Rule", "body": "Duplicate tags on the same chassis are automatically blacklisted by NPCI."},
            {"tag": "KYC MANDATORY", "title": "Update Vehicle & ID KYC", "body": "Incomplete KYC freezes tag balance even if money sits in your wallet."},
            {"tag": "ANNUAL PASS", "title": "Private Car Annual Passes", "body": "Introduced for frequent non-commercial highway commuters to simplify trips."},
            {"tag": "2× CASH PENALTY", "title": "Non-Tag Lanes Penalized", "body": "Entering FASTag lanes without a valid tag triggers double toll fee."},
        ],
    },
    "disputes": {
        "eyebrow": "EDGE CASES",
        "title": "What Happens When Something Goes Wrong?",
        "cases": [
            {"trigger": "Double Deduction", "fix": "NPCI auto-reconciles duplicate plaza scans; raise dispute via 1033 or issuer app."},
            {"trigger": "Tag Blacklisted", "fix": "Top up minimum threshold balance—tag reactivates in minutes via NETC sync."},
            {"trigger": "Scanner Fails", "fix": "Lane handheld reader scans QR/barcode; if still readable, pay standard tariff."},
        ],
    },
    "closing": {
        "eyebrow": "SYSTEM SUMMARY & SOURCES",
        "title": "From Boom Barriers to Invisible Highway Rails",
        "takeaway": "India’s highway tolling is moving from stop-and-pay plazas to multi-sensor free-flow gantries and satellite distance billing.",
        "sources": [
            "National Highways Authority of India (NHAI) & MoRTH Releases",
            "NPCI NETC (National Electronic Toll Collection) Architecture",
            "Press Information Bureau (PIB) — FASTag & Annual Pass Updates (2025–26)",
        ],
        "cta": "Save for highway trips · Share with fellow commuters",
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

    # 1. Cover: Satellite + Gantry + Car Vector Schematic
    c = data["cover"]
    gantry_svg = """
    <svg viewBox="0 0 968 380" width="968" height="380" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Satellite & wave arcs -->
      <circle cx="770" cy="64" r="24" fill="var(--accent)"/>
      <rect x="716" y="54" width="28" height="20" rx="4" fill="var(--ink)"/>
      <rect x="796" y="54" width="28" height="20" rx="4" fill="var(--ink)"/>
      <path d="M 730 108 A 70 70 0 0 1 680 158" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="6 5"/>
      <path d="M 756 120 A 110 110 0 0 1 660 212" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 5"/>

      <!-- Highway Gantry Arch -->
      <line x1="160" y1="330" x2="160" y2="112" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>
      <line x1="600" y1="330" x2="600" y2="112" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>
      <line x1="145" y1="112" x2="615" y2="112" stroke="var(--ink)" stroke-width="14" stroke-linecap="round"/>
      <rect x="290" y="92" width="180" height="40" rx="8" fill="var(--accent)"/>
      <text x="380" y="119" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">RFID + ANPR</text>

      <!-- RF Cone -->
      <polygon points="380,132 280,260 480,260" fill="var(--accent-soft)"/>
      <path d="M 332 180 Q 380 202 428 180" fill="none" stroke="var(--accent)" stroke-width="3"/>
      <path d="M 310 212 Q 380 242 450 212" fill="none" stroke="var(--accent)" stroke-width="3"/>

      <!-- Car Silhouette & Highway -->
      <line x1="32" y1="330" x2="936" y2="330" stroke="var(--hairline-strong)" stroke-width="6" stroke-linecap="round"/>
      <path d="M 250 310 L 280 264 L 440 264 L 485 288 L 516 294 L 516 320 L 244 320 Z" fill="var(--ink)"/>
      <circle cx="305" cy="322" r="22" fill="var(--accent)" stroke="var(--canvas-fallback)" stroke-width="4"/>
      <circle cx="458" cy="322" r="22" fill="var(--accent)" stroke="var(--canvas-fallback)" stroke-width="4"/>
      <text x="720" y="294" font-size="22" font-weight="900" fill="var(--green)" font-family="Segoe UI, sans-serif">80 km/h FREE FLOW →</text>
    </svg>
    """
    stat_cols = "".join(
        f'<div class="hw-st"><div class="display-num hw-sn">{esc(s["num"])}</div><div class="hw-sl">{esc(s["label"])}</div></div>'
        for s in c["stats"]
    )
    body1 = f"""
    <div class="hw-top"><span>{esc(handle)}</span><span class="hw-tag">{esc(c['tag'])}</span></div>
    <h1 class="display-num hw-h1">{esc(c['title'])}</h1>
    <p class="hw-sub">{esc(c['subtitle'])}</p>
    <div class="hw-svg">{gantry_svg}</div>
    <div class="hw-stats">{stat_cols}</div>
    """
    css1 = """
    .hw-top { display:flex; justify-content:space-between; border-bottom:2px solid var(--ink); padding-bottom:12px; margin-bottom:24px; font-size:21px; font-weight:900; color:var(--ink); }
    .hw-tag { color:var(--accent); font-size:19px; letter-spacing:1.4px; }
    .hw-h1 { font-size:66px; font-weight:900; line-height:1.01; color:var(--ink-strong); margin-bottom:16px; }
    .hw-sub { font-size:24px; line-height:1.38; color:var(--body); margin-bottom:14px; }
    .hw-svg { flex:1; display:flex; align-items:center; }
    .hw-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; border-top:2px solid var(--hairline-strong); padding-top:20px; }
    .hw-sn { font-size:48px; font-weight:900; color:var(--accent); line-height:1; margin-bottom:6px; }
    .hw-sl { font-size:20px; font-weight:600; color:var(--muted); }
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Bottleneck Comparison
    bn = data["bottleneck"]
    body2 = f"""
    {header_block(bn['eyebrow'], bn['title'])}
    <div class="bn-split">
      <div class="bn-row">
        <div class="bn-pill" style="background:var(--accent);">{esc(bn['old']['label'])}</div>
        <div class="display-num bn-spd" style="color:var(--accent);">{esc(bn['old']['speed'])}</div>
        <p class="bn-d">{esc(bn['old']['desc'])}</p>
      </div>
      <div class="bn-row">
        <div class="bn-pill" style="background:var(--green);">{esc(bn['new']['label'])}</div>
        <div class="display-num bn-spd" style="color:var(--green);">{esc(bn['new']['speed'])}</div>
        <p class="bn-d">{esc(bn['new']['desc'])}</p>
      </div>
    </div>
    <div class="bn-note">{esc(bn['stat_note'])}</div>
    """
    css2 = editorial_head_css(46) + """
    .bn-split { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; }
    .bn-row { border-top:2px solid var(--hairline-strong); padding:26px 0; }
    .bn-pill { display:inline-block; color:#FFFFFF; font-size:19px; font-weight:900; padding:6px 16px; border-radius:8px; letter-spacing:1.2px; margin-bottom:14px; }
    .bn-spd { font-size:66px; font-weight:900; line-height:1; margin-bottom:12px; }
    .bn-d { font-size:24px; line-height:1.4; color:var(--body); }
    .bn-note { border-top:2px solid var(--ink); padding-top:16px; font-size:22px; font-weight:800; color:var(--ink-strong); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=body2, footer_text=m["footer_text"], extra_css=css2))

    # 3. Hardware Cutaway (RFID Sticker SVG + 3 callout layers)
    hw = data["hardware"]
    chip_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="64" y="20" width="840" height="210" rx="22" fill="var(--surface-glass)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="104" y="52" width="760" height="146" rx="14" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="16 6"/>
      <rect x="434" y="76" width="100" height="98" rx="14" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="3"/>
      <text x="484" y="132" font-size="22" font-weight="900" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Consolas, monospace">IC</text>
      <text x="240" y="132" font-size="21" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">UHF ANTENNA COIL</text>
      <text x="728" y="132" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">EPC GEN-2 ID</text>
    </svg>
    """
    pts3 = "".join(f'<div class="hw-pt"><div class="display-num hw-pn">{esc(p["code"])}</div><div><div class="hw-pt-n">{esc(p["name"])}</div><div class="hw-pt-d">{esc(p["desc"])}</div></div></div>' for p in hw["parts"])
    body3 = f"""{header_block(hw['eyebrow'], hw['title'], hw['subtitle'])}<div class="hw-cut">{chip_svg}</div><div class="hw-pts">{pts3}</div>"""
    css3 = editorial_head_css(46) + """
    .hw-cut { margin:12px 0 20px; }
    .hw-pts { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; }
    .hw-pt { display:grid; grid-template-columns:72px 1fr; gap:16px; border-top:1.5px solid var(--hairline); padding:16px 0; align-items:start; }
    .hw-pn { font-size:44px; font-weight:900; color:var(--accent); line-height:1; }
    .hw-pt-n { font-size:26px; font-weight:900; color:var(--ink-strong); margin-bottom:4px; }
    .hw-pt-d { font-size:22px; line-height:1.38; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=body3, footer_text=m["footer_text"], extra_css=css3))

    # 4. Millisecond Waterfall
    wf = data["waterfall"]
    wf_rows = ""
    for ev in wf["events"]:
        wf_rows += f"""
        <div class="wf-row">
          <div class="wf-top">
            <span class="mono wf-ms">{esc(ev['ms'])}</span>
            <span class="wf-title">{esc(ev['title'])}</span>
          </div>
          <div class="wf-bar-bg"><div class="wf-bar-fill" style="width:{ev['pct']}%;"></div></div>
          <div class="wf-body">{esc(ev['body'])}</div>
        </div>
        """
    body4 = f"""{header_block(wf['eyebrow'], wf['title'])}<div class="wf-list">{wf_rows}</div>"""
    css4 = editorial_head_css(46) + """
    .wf-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; margin-top:8px; }
    .wf-row { border-top:1.5px solid var(--hairline); padding:16px 0; }
    .wf-top { display:flex; align-items:baseline; gap:18px; margin-bottom:10px; }
    .wf-ms { font-size:22px; font-weight:900; color:var(--accent); min-width:96px; }
    .wf-title { font-size:27px; font-weight:900; color:var(--ink-strong); }
    .wf-bar-bg { height:16px; border-radius:8px; background:var(--track-muted); overflow:hidden; margin-bottom:10px; }
    .wf-bar-fill { height:100%; background:linear-gradient(90deg, var(--accent), var(--green)); border-radius:8px; }
    .wf-body { font-size:21px; line-height:1.36; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=4, total_slides=total, body_html=body4, footer_text=m["footer_text"], extra_css=css4))

    # 5. MLFF Free-Flow Sensors
    ml = data["mlff"]
    ml_rows = "".join(
        f'<div class="ml-r"><div class="ml-i">{svg_icon("activity", 34, "var(--accent)", 2.1)}</div><div><div class="ml-n">{esc(s["name"])}</div><div class="ml-b">{esc(s["role"])}</div></div></div>'
        for s in ml["sensors"]
    )
    body5 = f"""{header_block(ml['eyebrow'], ml['title'], ml['subtitle'])}<div class="ml-list">{ml_rows}</div>"""
    css5 = editorial_head_css(46) + """
    .ml-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:16px; }
    .ml-r { display:grid; grid-template-columns:56px 1fr; gap:18px; align-items:start; border-bottom:1.5px solid var(--hairline); padding:26px 0; }
    .ml-r:last-child { border-bottom:none; }
    .ml-n { font-size:29px; font-weight:900; color:var(--ink-strong); margin-bottom:8px; }
    .ml-b { font-size:23px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=5, total_slides=total, body_html=body5, footer_text=m["footer_text"], extra_css=css5))

    # 6. GNSS Satellite Billing
    gn = data["gnss"]
    gn_cols = "".join(
        f'<div class="gn-col"><div class="display-num gn-n">{esc(s["num"])}</div><div class="gn-t">{esc(s["title"])}</div><div class="gn-b">{esc(s["body"])}</div></div>'
        for s in gn["steps"]
    )
    orbit_svg = """
    <svg viewBox="0 0 968 230" width="968" height="230" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <path d="M 80 190 Q 484 -30 888 190" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-dasharray="10 8"/>
      <circle cx="484" cy="64" r="34" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="3"/>
      <text x="484" y="71" font-size="18" font-weight="900" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">GNSS</text>
      <text x="120" y="216" font-size="20" font-weight="900" fill="var(--ink)" font-family="Segoe UI, sans-serif">ENTRY GEO-FENCE</text>
      <text x="848" y="216" font-size="20" font-weight="900" fill="var(--green)" text-anchor="end" font-family="Segoe UI, sans-serif">EXIT GEO-FENCE</text>
    </svg>
    """
    body6 = f"""{header_block(gn['eyebrow'], gn['title'], gn['subtitle'])}<div class="gn-svg">{orbit_svg}</div><div class="gn-grid">{gn_cols}</div>"""
    css6 = editorial_head_css(46) + """
    .gn-svg { margin:12px 0 24px; }
    .gn-grid { flex:1; display:grid; grid-template-columns:repeat(3,1fr); gap:24px; border-top:2px solid var(--hairline-strong); padding-top:26px; }
    .gn-col { border-left:2px solid var(--hairline); padding-left:18px; }
    .gn-col:first-child { border-left:none; padding-left:0; }
    .gn-n { font-size:52px; font-weight:900; color:var(--accent); line-height:1; margin-bottom:10px; }
    .gn-t { font-size:26px; font-weight:900; color:var(--ink-strong); margin-bottom:10px; }
    .gn-b { font-size:22px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=6, total_slides=total, body_html=body6, footer_text=m["footer_text"], extra_css=css6))

    # 7. Money Clearing Trail
    mn = data["money"]
    mn_rows = "".join(
        f'<div class="mn-step"><div class="mn-role">{esc(n["role"])}</div><div class="mn-det">{esc(n["detail"])}</div></div>'
        for n in mn["nodes"]
    )
    body7 = f"""{header_block(mn['eyebrow'], mn['title'])}<div class="mn-flow">{mn_rows}</div>"""
    css7 = editorial_head_css(48) + """
    .mn-flow { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-left:5px solid var(--green); padding-left:28px; margin:20px 0 10px 16px; }
    .mn-step { border-bottom:1.5px solid var(--hairline); padding:20px 0; }
    .mn-step:last-child { border-bottom:none; }
    .mn-role { font-size:22px; font-weight:900; color:var(--green); letter-spacing:1.2px; margin-bottom:6px; }
    .mn-det { font-size:25px; font-weight:600; color:var(--ink-strong); line-height:1.35; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=7, total_slides=total, body_html=body7, footer_text=m["footer_text"], extra_css=css7))

    # 8. Mandatory Rules Grid
    rl = data["rules"]
    rl_grid = "".join(
        f'<div class="rl-cell"><div class="rl-tag">{esc(it["tag"])}</div><div class="rl-t">{esc(it["title"])}</div><div class="rl-b">{esc(it["body"])}</div></div>'
        for it in rl["items"]
    )
    body8 = f"""{header_block(rl['eyebrow'], rl['title'])}<div class="rl-grid">{rl_grid}</div>"""
    css8 = editorial_head_css(47) + """
    .rl-grid { flex:1; display:grid; grid-template-columns:1fr 1fr; grid-template-rows:1fr 1fr; border-top:2px solid var(--ink); margin-top:16px; }
    .rl-cell { padding:28px 24px; display:flex; flex-direction:column; justify-content:center; border-bottom:1.5px solid var(--hairline); }
    .rl-cell:nth-child(odd) { border-right:1.5px solid var(--hairline); padding-left:0; }
    .rl-cell:nth-child(even) { padding-right:0; }
    .rl-cell:nth-child(3), .rl-cell:nth-child(4) { border-bottom:none; }
    .rl-tag { font-size:19px; font-weight:900; letter-spacing:1.4px; color:var(--accent); margin-bottom:10px; }
    .rl-t { font-size:27px; font-weight:900; color:var(--ink-strong); margin-bottom:10px; }
    .rl-b { font-size:22px; line-height:1.4; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=8, total_slides=total, body_html=body8, footer_text=m["footer_text"], extra_css=css8))

    # 9. Edge Cases & Disputes
    dp = data["disputes"]
    dp_rows = "".join(
        f'<div class="dp-row"><div class="dp-tr">{esc(c["trigger"])}</div><div class="dp-fx">{esc(c["fix"])}</div></div>'
        for c in dp["cases"]
    )
    body9 = f"""{header_block(dp['eyebrow'], dp['title'])}<div class="dp-list">{dp_rows}</div>"""
    css9 = editorial_head_css(48) + """
    .dp-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:16px; }
    .dp-row { display:grid; grid-template-columns:280px 1fr; gap:24px; border-bottom:1.5px solid var(--hairline); padding:28px 0; align-items:start; }
    .dp-row:last-child { border-bottom:none; }
    .dp-tr { font-size:26px; font-weight:900; color:var(--accent); }
    .dp-fx { font-size:23px; line-height:1.42; color:var(--body); }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=9, total_slides=total, body_html=body9, footer_text=m["footer_text"], extra_css=css9))

    # Extra dynamic slides (10..N)
    for idx, spec in enumerate(extra, start=10):
        pts = "".join(f'<div class="ex-r"><div class="ex-t">{esc(p.get("title",""))}</div><div class="ex-b">{esc(p.get("body",""))}</div></div>' for p in spec.get("points", []))
        ebody = f"{header_block(spec.get('eyebrow','EXTENDED'), spec.get('title',''), spec.get('subtitle',''))}<div class='ex-l'>{pts}</div>"
        ecss = editorial_head_css(46) + ".ex-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;}.ex-r{border-top:1.5px solid var(--hairline);padding:18px 0;}.ex-t{font-size:26px;font-weight:800;color:var(--ink-strong);margin-bottom:6px;}.ex-b{font-size:22px;line-height:1.38;color:var(--body);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=ebody, footer_text=m["footer_text"], extra_css=ecss))

    # 10. Closing
    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body10 = f"""
    {header_block(cl['eyebrow'], cl['title'])}
    <div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div>
    <div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div>
    <div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>
    """
    css10 = editorial_head_css(48) + """
    .cl-take { flex:1; display:flex; align-items:center; font-size:33px; line-height:1.38; color:var(--ink-strong); border-top:3px solid var(--ink); border-bottom:3px solid var(--ink); padding:28px 0; margin:16px 0 28px; }
    .cl-sb { margin-bottom:24px; }
    .cl-sh { font-size:19px; font-weight:900; letter-spacing:1.4px; color:var(--accent); margin-bottom:10px; }
    .cl-sl { list-style:none; display:flex; flex-direction:column; gap:8px; font-size:21px; font-weight:600; color:var(--body); }
    .cl-cta { display:flex; align-items:center; gap:12px; font-size:23px; font-weight:800; color:var(--accent); max-width:620px; }
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body10, footer_text=m["closing_footer_text"], extra_css=css10))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="How It Works",
        default_pptx_name="03_How_It_Works_Template.pptx",
        preview_slug="03_how_it_works",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
