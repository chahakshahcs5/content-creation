"""Myth vs Fact Mode Carousel Builder (10-Slide Strikethrough vs. Verified Seal Deck).

Visual Signature: Crossed-out 'MYTH' statement typography contrasted against bold emerald
'FACT' proof seals, backed by AMFI/SEBI numbers and compounding visualization.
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
        "mode_label": "MYTH VS FACT",
        "issue_code": "REALITY CHECK 13",
        "footer_text": "BUST THE MYTH  ·  MYTH VS FACT",
        "closing_footer_text": "SAVE  ·  SHARE  ·  INVEST SMART",
    },
    "background": {"slide_bg": "", "cover_bg": "", "theme": "auto"},
    "cover": {
        "tag": "AMFI · RETAIL INVESTING",
        "title": "8 Mutual Fund & SIP Myths That Cost Investors Lakhs",
        "subtitle": "Indian retail SIP inflows topped ₹25,000–32,000 Cr a month — yet costly misconceptions still trip up beginners.",
        "badge": "8 MYTHS DEBUNKED WITH DATA",
    },
    "pairs": [
        {
            "num": "01",
            "myth": "“You need a huge salary to start a mutual fund SIP.”",
            "fact": "Most Indian fund houses allow SIPs from ₹100 to ₹500/month.",
            "proof": "Small monthly habits helped lift total Indian SIP inflows above ₹25,000–32,000 Cr/month.",
        },
        {
            "num": "02",
            "myth": "“SIPs guarantee fixed returns like an FD.”",
            "fact": "SIPs are market-linked — they average purchase cost, not guarantee gains.",
            "proof": "Equity returns fluctuate short term; discipline over 7–10+ years smooths market cycles.",
        },
        {
            "num": "03",
            "myth": "“You should pause SIPs whenever the Nifty falls.”",
            "fact": "Stopping during dips defeats rupee-cost averaging.",
            "proof": "Down months buy more units for the same rupee amount—powering recovery gains later.",
        },
        {
            "num": "04",
            "myth": "“A ₹10 NFO is always cheaper than a ₹100 existing fund.”",
            "fact": "NAV price per unit means zero; portfolio growth % is identical.",
            "proof": "₹10,000 growing 12% gives ₹11,200 whether your unit price started at ₹10 or ₹500.",
        },
        {
            "num": "05",
            "myth": "“Direct and Regular plans give basically the same return.”",
            "fact": "Trail commissions in Regular plans compound against you over decades.",
            "proof": "Even a ~0.8–1.0% annual expense difference eats lakhs over 20 years of SIP compounding.",
        },
        {
            "num": "06",
            "myth": "“More mutual funds = safer diversification.”",
            "fact": "Owning 12 funds often buys the exact same top-50 stocks repeatedly.",
            "proof": "3–4 distinct funds (e.g. Flexi-cap, Index, Debt/Hybrid) cover broad asset classes cleanly.",
        },
        {
            "num": "07",
            "myth": "“Mutual funds only mean risky stock-market equity.”",
            "fact": "Liquid, Gilt & Short-Duration Debt funds hold treasury bills & bonds.",
            "proof": "AMFI categories span overnight cash funds all the way to small-cap equity.",
        },
        {
            "num": "08",
            "myth": "“All mutual fund redemptions are locked for years.”",
            "fact": "Only ELSS tax-saver funds carry a 3-year lock-in; open-ended funds settle in T+1/T+2 days.",
            "proof": "Check exit-load windows (often 1% if sold within 12 months), not permanent lock-ins.",
        },
    ],
    "closing": {
        "eyebrow": "TAKEAWAY & SOURCES",
        "title": "Discipline Beats Market Timing",
        "takeaway": "Skip NFO unit illusions and panic pauses—focus on asset mix, low expense ratios, and staying invested across market cycles.",
        "sources": [
            "Association of Mutual Funds in India (AMFI) — Monthly SIP & AUM Data (2025–26)",
            "SEBI Mutual Fund Categorization & Investor Education Circulars",
        ],
        "cta": "Save this check · Share with someone starting their first SIP",
    },
    "extra_slides": [],
}


def build_slides(data: Dict[str, Any], *, cover_bg_uri: str | None, slide_bg_uri: str | None, cover_tokens: Dict[str, Any], slide_tokens: Dict[str, Any], handle: str) -> List[str]:
    m = data["meta"]
    pairs = list(data["pairs"])
    extra = list(data.get("extra_slides") or [])
    total = 2 + len(pairs) + len(extra)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(f"Slide count must be {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES}; got {total}")

    slides: List[str] = []
    c = data["cover"]
    clash_svg = """
    <svg viewBox="0 0 968 320" width="968" height="320" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="0" y="34" width="440" height="220" rx="20" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/>
      <text x="220" y="135" font-size="56" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">MYTH</text>
      <line x1="76" y1="120" x2="364" y2="120" stroke="var(--accent)" stroke-width="7"/>
      <text x="220" y="192" font-size="22" font-weight="700" fill="var(--body)" text-anchor="middle" font-family="Segoe UI, sans-serif">Viral Rumor &amp; Traps</text>

      <text x="484" y="156" font-size="38" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Georgia, serif">vs</text>

      <rect x="528" y="34" width="440" height="220" rx="20" fill="var(--green-soft)" stroke="var(--green)" stroke-width="3"/>
      <text x="748" y="135" font-size="56" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">FACT</text>
      <text x="748" y="192" font-size="22" font-weight="700" fill="var(--body)" text-anchor="middle" font-family="Segoe UI, sans-serif">AMFI &amp; SEBI Reality</text>
    </svg>
    """
    body1 = f"""
    <div class="mf-top"><span>{esc(handle)}</span><span class="mf-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num mf-h1">{esc(c['title'])}</h1>
    <p class="mf-sub">{esc(c['subtitle'])}</p>
    <div class="mf-svg">{clash_svg}</div>
    <div class="mf-bdg">{esc(c['badge'])}</div>
    """
    css1 = """
    .mf-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .mf-tg{color:var(--accent);letter-spacing:1.4px;}
    .mf-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:18px;}
    .mf-sub{font-size:25px;line-height:1.38;color:var(--body);margin-bottom:16px;}
    .mf-svg{flex:1;display:flex;align-items:center;}
    .mf-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.4px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    for i, pr in enumerate(pairs, start=2):
        pbody = f"""
        <div class="mf-head">
          <span class="display-num mf-num">#{esc(pr['num'])}</span>
          <span class="mf-chip">MYTH VS FACT</span>
        </div>
        <div class="mf-stack">
          <div class="mf-myth-blk">
            <div class="mf-lbl" style="color:var(--accent);">✕ &nbsp;THE MYTH</div>
            <div class="mf-myth-txt serif-accent">{esc(pr['myth'])}</div>
          </div>
          <div class="mf-sep"><div class="mf-sep-line"></div><span class="mf-sep-tag">VERSUS REALITY</span><div class="mf-sep-line"></div></div>
          <div class="mf-fact-blk">
            <div class="mf-lbl" style="color:var(--green);">✓ &nbsp;THE FACT</div>
            <div class="mf-fact-txt">{esc(pr['fact'])}</div>
          </div>
        </div>
        <div class="mf-proof"><span>PROOF:</span> {esc(pr['proof'])}</div>
        """
        pcss = """
        .mf-head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:28px;}
        .mf-num{font-size:66px;font-weight:900;color:var(--ink);line-height:0.9;}
        .mf-chip{font-size:20px;font-weight:900;letter-spacing:1.4px;color:var(--accent);}
        .mf-stack{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:24px;}
        .mf-myth-blk{border-left:6px solid var(--accent);padding:6px 0 6px 24px;}
        .mf-lbl{font-size:20px;font-weight:900;letter-spacing:1.4px;margin-bottom:10px;}
        .mf-myth-txt{font-size:33px;line-height:1.34;color:var(--muted);text-decoration:line-through;text-decoration-color:var(--accent);text-decoration-thickness:3px;}
        .mf-sep{display:flex;align-items:center;gap:14px;}
        .mf-sep-line{flex:1;height:1.5px;background:var(--hairline);}
        .mf-sep-tag{font-size:18px;font-weight:900;letter-spacing:2px;color:var(--muted);}
        .mf-fact-blk{border-left:6px solid var(--green);padding:8px 0 8px 24px;}
        .mf-fact-txt{font-size:36px;font-weight:900;line-height:1.26;color:var(--ink-strong);}
        .mf-proof{border-top:2.5px solid var(--ink);padding-top:18px;font-size:23px;line-height:1.4;color:var(--body);}
        .mf-proof span{font-weight:900;color:var(--green);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=i, total_slides=total, body_html=pbody, footer_text=m["footer_text"], extra_css=pcss))

    for idx, spec in enumerate(extra, start=2 + len(pairs)):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:33px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Myth vs Fact",
        default_pptx_name="13_Myth_Vs_Fact_Template.pptx",
        preview_slug="13_myth_vs_fact",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
