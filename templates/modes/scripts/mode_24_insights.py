"""
Mode 24 — INSIGHTS (India's Gold Strategy: Sovereign Vaults vs Household 25,000 Tonnes)
Visually unique layout: Concentric 1st/2nd/3rd-order ripple ring SVG, RBI vs Household proportional
mass visualization (880.5t vs 25,000t), second-order synthesis headlines, and non-obvious deductions.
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
        "mode_label": "INSIGHTS",
        "footer_text": "SECOND-ORDER THINKING • INSIGHTS",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "SECOND-ORDER LENS • RBI & WGC DATA",
        "title": "Why RBI Repatriated Gold—While Households Sit on 25,000 Tonnes",
        "subtitle": "Everyone watches gold’s spot price. Almost nobody watches the structural shift in where India’s sovereign and private gold sits—and what that unlocks next.",
        "hero_badge": "880.5t RBI • ~25,000t HOUSEHOLDS",
    },
    "scale_gap": {
        "eyebrow": "THE SCALE GAP",
        "title": "Household Holdings Dwarf Central Bank Vaults by ~28x",
        "subtitle": "One reserve sits on the RBI balance sheet; the other powers India’s informal family credit & wedding safety net.",
        "rbi_t": "880.52 Tonnes",
        "hh_t": "~25,000 Tonnes",
        "note": "Roughly ~84% of the RBI’s 880.52 tonnes now rests inside domestic Indian vaults following multi-year repatriation from overseas custodians.",
    },
    "ripples": {
        "eyebrow": "THREE-RING RIPPLE MAP",
        "title": "What Reserve Repatriation Sets in Motion",
        "orders": [
            {"ring": "1ST ORDER", "t": "Zero Custodial & Sanctions Risk", "b": "Physical bars in Mumbai/Nagpur can’t be frozen by foreign jurisdictions during geopolitical crises."},
            {"ring": "2ND ORDER", "t": "Reserve Composition Rebalances (~14% Gold)", "b": "Holding both USD Treasuries and domestic gold diversifies FX reserve swings when global rates shift."},
            {"ring": "3RD ORDER", "t": "Collateral & Rupee Confidence Anchored", "b": "Deeper gold backing steadies sovereign risk perception even while crude oil bills fluctuate."},
        ],
    },
    "insights": [
        {
            "num": "01",
            "kicker": "INSIGHT 01 • LIQUIDITY ENGINE",
            "headline": "Gold Jewellery Is India’s Unrecognized Working-Capital Bank",
            "body": "Small shopkeepers and rural families regularly pledge household jewellery rather than face slow unsecured loan bureaucracy—turning ~25,000 tonnes into instant emergency credit.",
            "take": "Physical gold isn’t dead savings; it’s India’s fastest collateral rail.",
        },
        {
            "num": "02",
            "kicker": "INSIGHT 02 • SOVEREIGN TIMING",
            "headline": "Buying Gold Steadily Was a Shield Against Single-Currency Dependence",
            "body": "Central banks worldwide witnessed sovereign dollar assets frozen in 2022. Quietly stacking gold inside domestic borders became cheap sovereign insurance.",
            "take": "Custody location matters nearly as much as ownership.",
        },
        {
            "num": "03",
            "kicker": "INSIGHT 03 • MONETIZATION LIMITS",
            "headline": "Why Household Gold Won’t Easily Enter Formal Bank Vaults",
            "body": "Past gold monetization schemes offered low coupon rates while eroding heirloom craftsmanship sentiment—leaving sovereign bonds & ETFs far better bridges for new demand.",
            "take": "Digital gold paper captures new savings faster than melting old jewellery.",
        },
        {
            "num": "04",
            "kicker": "INSIGHT 04 • CURRENT ACCOUNT DRAG",
            "headline": "Every Gold Import Surge Tests India’s Trade Balance",
            "body": "India mines minimal gold; heavy festive import waves pull billions in foreign currency outward unless balanced by services exports and domestic ETF recycling.",
            "take": "Cultural savings preference still shows up directly on the trade deficit.",
        },
        {
            "num": "05",
            "kicker": "INSIGHT 05 • ASSET ALLOCATION",
            "headline": "Domestic Prices Reflect Both Global Bullion AND USD/INR",
            "body": "Because gold is priced globally in dollars, Indian buyers receive a built-in currency hedge whenever the rupee drifts weaker.",
            "take": "Two engines lift rupee gold returns—spot metal plus FX movement.",
        },
    ],
    "synthesis": {
        "eyebrow": "THE NON-OBVIOUS SO-WHAT",
        "title": "Trust Is Moving Onshore—Slowly and Deliberately",
        "points": [
            {"num": "01", "t": "84% Sovereign Custody Inside India", "b": "Signals long-term geopolitical prudence across RBI reserve management."},
            {"num": "02", "t": "Financialized Gold Demand Rising", "b": "Younger urban buyers split inflows between ETFs/mutual fund gold and traditional ornaments."},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "INSIGHTS WRAP-UP",
        "title": "Don’t Confuse Quiet Gold Policy With Nostalgia",
        "takeaway": "From RBI repatriation to rural jewellery credit lines, gold in India acts as sovereign geopolitical insurance and grassroots liquidity at the same time.",
        "sources": [
            "Reserve Bank of India (RBI) Half-Yearly Report on Management of Foreign Exchange Reserves",
            "World Gold Council (WGC) India Household Stock Estimates (~25,000 tonnes)",
        ],
        "cta": "Save this mental model for reading India’s next reserve & bullion headline.",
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
    sg = data["scale_gap"]
    rp = data["ripples"]
    ins = data["insights"]
    sy = data["synthesis"]
    extra = data.get("extra_slides", [])
    total = 5 + len(ins) + len(extra)
    slides: List[str] = []

    # 1. Cover with Concentric Ripple Rings SVG
    ripple_svg = """
    <svg viewBox="0 0 968 270" width="968" height="270" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="484" cy="135" r="122" fill="none" stroke="var(--green)" stroke-width="2.5" stroke-dasharray="8 6"/>
      <circle cx="484" cy="135" r="88" fill="none" stroke="var(--accent)" stroke-width="3"/>
      <circle cx="484" cy="135" r="52" fill="var(--ink)"/>
      <text x="484" y="143" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">GOLD</text>
      <text x="484" y="34" font-size="18" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">3RD ORDER: SOVEREIGN &amp; RUPEE CUSHION</text>
      <text x="150" y="135" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">2ND ORDER</text>
      <text x="150" y="160" font-size="17" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Collateral Credit</text>
      <text x="818" y="135" font-size="18" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">1ST ORDER</text>
      <text x="818" y="160" font-size="17" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">84% Domestic</text>
    </svg>
    """
    body1 = f"""
    <div class="in-top"><span>{esc(handle)}</span><span class="in-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num in-h1">{esc(c['title'])}</h1>
    <p class="in-sub">{esc(c['subtitle'])}</p>
    <div class="in-svg">{ripple_svg}</div>
    <div class="in-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .in-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .in-tg{color:var(--accent);letter-spacing:1.3px;}
    .in-h1{font-size:62px;font-weight:900;line-height:1.02;color:var(--ink-strong);margin-bottom:16px;}
    .in-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .in-svg{flex:1;display:flex;align-items:center;}
    .in-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Scale Gap Proportional Circles SVG
    scale_svg = f"""
    <svg viewBox="0 0 968 330" width="968" height="330" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <circle cx="210" cy="155" r="24" fill="var(--accent)"/>
      <text x="210" y="216" font-size="28" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(sg['rbi_t'])}</text>
      <text x="210" y="246" font-size="18" font-weight="800" fill="var(--ink-strong)" text-anchor="middle" font-family="Segoe UI, sans-serif">RBI CENTRAL BANK</text>
      <circle cx="670" cy="165" r="144" fill="var(--gold)" opacity="0.22" stroke="var(--gold)" stroke-width="4"/>
      <text x="670" y="154" font-size="36" font-weight="900" fill="var(--ink-strong)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(sg['hh_t'])}</text>
      <text x="670" y="190" font-size="19" font-weight="800" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">PRIVATE HOUSEHOLDS</text>
    </svg>
    """
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(sg['eyebrow'], sg['title'], sg['subtitle'])}<div class='sg-s'>{scale_svg}</div><p class='sg-n'>{esc(sg['note'])}</p>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".sg-s{flex:1;display:flex;align-items:center;}.sg-n{border-top:2px solid var(--ink);padding-top:18px;font-size:24px;line-height:1.4;color:var(--body);font-weight:600;}"))

    # 3. 3-Ring Ripple Chain
    rp_r = "".join(f'<div class="rp-r"><div class="rp-k">{esc(o["ring"])}</div><div class="rp-t">{esc(o["t"])}</div><div class="rp-b">{esc(o["b"])}</div></div>' for o in rp["orders"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=3, total_slides=total, body_html=f"{header_block(rp['eyebrow'], rp['title'])}<div class='rp-l'>{rp_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".rp-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.rp-r{border-left:6px solid var(--accent);padding-left:24px;}.rp-k{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--accent);margin-bottom:6px;}.rp-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.rp-b{font-size:23px;line-height:1.4;color:var(--body);}"))

    # 4-8. Single Sharp Insight Plates
    for idx, item in enumerate(ins, start=4):
        ibody = f"""
        <div class="ii-h"><span class="display-num ii-n">{esc(item['num'])}</span><span class="ii-k">{esc(item['kicker'])}</span></div>
        <h2 class="ii-hd">{esc(item['headline'])}</h2>
        <div class="ii-mid"><p class="ii-b">{esc(item['body'])}</p></div>
        <div class="ii-tk serif-accent">→ {esc(item['take'])}</div>
        """
        icss = """
        .ii-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:26px;}
        .ii-n{font-size:74px;font-weight:900;color:var(--accent);line-height:0.9;}
        .ii-k{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--ink);}
        .ii-hd{font-size:46px;font-weight:900;line-height:1.1;color:var(--ink-strong);margin-bottom:22px;}
        .ii-mid{flex:1;display:flex;align-items:center;}
        .ii-b{font-size:29px;line-height:1.45;color:var(--body);}
        .ii-tk{border-top:2px solid var(--ink);padding-top:20px;font-size:27px;color:var(--green);font-weight:700;}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=ibody, footer_text=m["footer_text"], extra_css=icss))

    # 9. Synthesis So-What
    s_sy = 4 + len(ins)
    sy_r = "".join(f'<div class="sy-r"><div class="display-num sy-n">{esc(p["num"])}</div><div><div class="sy-t">{esc(p["t"])}</div><div class="sy-b">{esc(p["b"])}</div></div></div>' for p in sy["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=s_sy, total_slides=total, body_html=f"{header_block(sy['eyebrow'], sy['title'])}<div class='sy-l'>{sy_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sy-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.sy-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:26px 0;}.sy-r:last-child{border-bottom:none;}.sy-n{font-size:60px;font-weight:900;color:var(--green);line-height:0.95;}.sy-t{font-size:30px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.sy-b{font-size:25px;line-height:1.42;color:var(--body);}"))

    for idx, spec in enumerate(extra, start=s_sy + 1):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Insights",
        default_pptx_name="24_Insights_Template.pptx",
        preview_slug="24_insights",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
