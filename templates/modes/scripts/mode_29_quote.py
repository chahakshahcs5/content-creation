"""
Mode 29 — QUOTE (Words That Built Modern India's Science & Economic Institutions)
Visually unique layout: Broadsheet Georgia serif quotation plates with monumental opening quote glyphs,
strictly verbatim verified primary quotations paired with context & lasting institutional proof slides.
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
        "mode_label": "QUOTE",
        "footer_text": "EXACT HISTORICAL WORDS • QUOTE",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "PRIMARY TEXTS • 1923 • 1960s • 1991",
        "title": "Three Verbatim Sentences That Shaped Modern India",
        "subtitle": "Not internet paraphrases—the exact documented words from Dr. B.R. Ambedkar, Dr. Vikram Sarabhai, and the 1991 Union Budget that still explain how India builds.",
        "hero_badge": "100% DOCUMENTED ARCHIVE QUOTES",
    },
    "plates": [
        {
            "num": "01",
            "speaker": "Dr. B.R. Ambedkar",
            "forum": "The Problem of the Rupee: Its Origin and Its Solution (1923 LSE Thesis)",
            "quote": "It must fill every one with horror and despair to contemplate the consequences sure to emanate from the manipulation of currency for such ends. Is it not time this source of danger and temptation be removed by depriving the Government of this power to manage the rupee currency?",
            "context_title": "Why Sound Money Preceded Sovereign Democracy",
            "context_body": "Submitted at London School of Economics in 1923, Ambedkar’s monetary critique exposed how discretionary currency debasement silently taxes ordinary wage earners—a foundational argument echoed later when the Reserve Bank of India (RBI) was conceptualized.",
        },
        {
            "num": "02",
            "speaker": "Dr. Vikram Sarabhai",
            "forum": "Foundational Address on India’s Space Vision (INCOSPAR / ISRO Legacy)",
            "quote": "We do not have the fantasy of competing with the economically advanced nations in the exploration of the Moon or the planets or manned space-flight. But we are convinced that if we are to play a meaningful role nationally, and in the community of nations, we must be second to none in the application of advanced technologies to the real problems of man and society, which we find in our country.",
            "context_title": "Why Rockets Were Built for Farmers & Cyclones First",
            "context_body": "Criticized in the 1960s for building space rockets in a poor nation, Sarabhai anchored India’s early space budget tightly to satellite TV education, cyclone early warnings, crop mapping, and telecom—creating decades of public legitimacy before deep-space missions.",
        },
        {
            "num": "03",
            "speaker": "Dr. Manmohan Singh (quoting Victor Hugo)",
            "forum": "Union Budget Speech, Parliament of India — July 24, 1991",
            "quote": "I do not minimise the difficulties that lie ahead on the long and arduous journey on which we have embarked. But as Victor Hugo once said, ‘no power on earth can stop an idea whose time has come.’ I suggest to this august House that the emergence of India as a major economic power in the world happens to be one such idea.",
            "context_title": "Four Weeks of Foreign Reserves Forced an Era Shift",
            "context_body": "Delivered during the 1991 balance-of-payments crisis, that single budget speech dismantled industrial licensing, opened foreign capital & trade rules, and unlocked India’s multi-decade private sector & IT services expansion.",
        },
    ],
    "thread": {
        "eyebrow": "THE COMMON DESIGN THREAD",
        "title": "Pragmatism Over Ideology Separated These Three Turning Points",
        "points": [
            {"t": "Rule-Based Money Before Politics (1923)", "b": "Predictable currency integrity protects household savings from hidden fiscal taxes."},
            {"t": "Social Proof Before Prestige (1960s)", "b": "High-tech public investment endures across governments when it visibly solves everyday life."},
            {"t": "Crisis Turned Into Reform (1991)", "b": "Clarity at the podium gave global markets and Indian entrepreneurs an unmistakable signal."},
        ],
    },
    "test_today": {
        "eyebrow": "HOLDING TODAY’S LEADERS TO THE SAME TEST",
        "title": "How Modern India’s Missions Measure Against Sarabhai’s Rule",
        "body": "Whether evaluating Digital Public Infrastructure (UPI/ONDC), ₹76,000 Cr Semiconductor fabs, or ISRO’s 2035 space station, the enduring question remains Sarabhai’s: measurable hard economic & social utility over empty spectacle.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "ARCHIVE WRAP-UP",
        "title": "Quotes Only Matter When Institutions Outlive the Speech",
        "takeaway": "Ambedkar warned against currency manipulation, Sarabhai anchored rockets in public utility, and July 1991 unlocked private enterprise—three exact texts still governing India’s rise.",
        "sources": [
            "Dr. B.R. Ambedkar Writings & Speeches (Problem of the Rupee, 1923)",
            "INCOSPAR / Archive PMO Compilations of Dr. Vikram Sarabhai’s Space Address",
            "Ministry of Finance Union Budget Speech Archives (July 24, 1991)",
        ],
        "cta": "Save this archive of India’s verified turning-point quotations.",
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
    plates = data["plates"]
    th = data["thread"]
    tt = data["test_today"]
    extra = data.get("extra_slides", [])
    total = 4 + len(plates) * 2 + len(extra)
    slides: List[str] = []

    # 1. Cover with Monumental Quotation Glyph SVG
    q_svg = """
    <svg viewBox="0 0 968 230" width="968" height="230" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <text x="80" y="165" font-size="190" font-weight="900" fill="var(--accent)" font-family="Georgia, serif">“</text>
      <line x1="220" y1="95" x2="888" y2="95" stroke="var(--ink)" stroke-width="3"/>
      <text x="220" y="74" font-size="22" font-weight="900" fill="var(--ink)" font-family="Segoe UI, sans-serif">1923 AMBEDKAR  •  1960s SARABHAI  •  1991 BUDGET</text>
      <text x="220" y="142" font-size="28" font-style="italic" fill="var(--ink-strong)" font-family="Georgia, serif">Exact documented prose from turning points in Indian policy.</text>
    </svg>
    """
    body1 = f"""
    <div class="qt-top"><span>{esc(handle)}</span><span class="qt-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num qt-h1">{esc(c['title'])}</h1>
    <p class="qt-sub">{esc(c['subtitle'])}</p>
    <div class="qt-svg">{q_svg}</div>
    <div class="qt-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .qt-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .qt-tg{color:var(--accent);letter-spacing:1.3px;}
    .qt-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .qt-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .qt-svg{flex:1;display:flex;align-items:center;}
    .qt-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2-7. Alternating Broadsheet Quotation Plate + Context Impact Slide
    cur = 2
    for pl in plates:
        qbody = f"""
        <div class="qp-h"><span class="display-num qp-n">QUOTE {esc(pl['num'])}</span><span class="qp-f">{esc(pl['speaker'].upper())}</span></div>
        <div class="qp-wrap">
          <div class="qp-mk serif-accent">“</div>
          <blockquote class="qp-txt serif-accent">{esc(pl['quote'])}</blockquote>
        </div>
        <div class="qp-src">SOURCE: {esc(pl['forum'])}</div>
        """
        qcss = """
        .qp-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:14px;margin-bottom:20px;}
        .qp-n{font-size:32px;font-weight:900;color:var(--accent);}
        .qp-f{font-size:21px;font-weight:900;letter-spacing:1px;color:var(--ink);}
        .qp-wrap{flex:1;display:flex;flex-direction:column;justify-content:center;padding:10px 6px;}
        .qp-mk{font-size:96px;line-height:0.65;color:var(--accent);font-weight:900;margin-bottom:12px;}
        .qp-txt{font-size:31px;line-height:1.42;color:var(--ink-strong);}
        .qp-src{border-top:2px solid var(--hairline-strong);padding-top:16px;font-size:20px;font-weight:800;color:var(--green);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=qbody, footer_text=m["footer_text"], extra_css=qcss))
        cur += 1

        cbody = f"""
        {header_block(f"CONTEXT BEHIND QUOTE {pl['num']}", pl['context_title'])}
        <div class="qc-mid"><p class="qc-p">{esc(pl['context_body'])}</p></div>
        <div class="qc-sp">SPOKEN BY {esc(pl['speaker'].upper())}</div>
        """
        ccss = editorial_head_css(47) + ".qc-mid{flex:1;display:flex;align-items:center;border-left:6px solid var(--green);padding-left:26px;margin-top:14px;margin-bottom:20px;}.qc-p{font-size:31px;line-height:1.46;color:var(--ink-strong);}.qc-sp{border-top:2px solid var(--ink);padding-top:16px;font-size:20px;font-weight:900;letter-spacing:1.3px;color:var(--accent);}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=cbody, footer_text=m["footer_text"], extra_css=ccss))
        cur += 1

    # 8. Common Thread
    th_r = "".join(f'<div class="th-r"><div class="th-t">{esc(p["t"])}</div><div class="th-b">{esc(p["b"])}</div></div>' for p in th["points"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(th['eyebrow'], th['title'])}<div class='th-l'>{th_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".th-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.th-r{border-left:5px solid var(--accent);padding-left:22px;}.th-t{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:8px;}.th-b{font-size:24px;line-height:1.4;color:var(--body);}"))
    cur += 1

    # 9. Modern Test
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(tt['eyebrow'], tt['title'])}<div class='tt9'><p class='tt9-p serif-accent'>{esc(tt['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".tt9{flex:1;display:flex;align-items:center;border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);margin-top:20px;padding:24px 0;}.tt9-p{font-size:32px;line-height:1.46;color:var(--ink-strong);}"))
    cur += 1

    for idx, spec in enumerate(extra, start=cur):
        slides.append(render_extra_deep_slide(spec, bg_data_uri=slide_bg_uri, tokens=slide_tokens, handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, footer_text=m["footer_text"]))

    cl = data["closing"]
    srcs = "".join(f'<li>• {esc(s)}</li>' for s in cl["sources"])
    body_c = f"""{header_block(cl['eyebrow'], cl['title'])}<div class="cl-take serif-accent">“{esc(cl['takeaway'])}”</div><div class="cl-sb"><div class="cl-sh">VERIFIED SOURCES</div><ul class="cl-sl">{srcs}</ul></div><div class="cl-cta">{svg_icon('bookmark', 24, 'var(--accent)', 2.2)}<span>{esc(cl['cta'])}</span></div>"""
    css_c = editorial_head_css(48) + ".cl-take{flex:1;display:flex;align-items:center;font-size:32px;line-height:1.38;color:var(--ink-strong);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);padding:28px 0;margin:16px 0 28px;}.cl-sb{margin-bottom:24px;}.cl-sh{font-size:19px;font-weight:900;letter-spacing:1.4px;color:var(--accent);margin-bottom:10px;}.cl-sl{list-style:none;display:flex;flex-direction:column;gap:8px;font-size:21px;font-weight:600;color:var(--body);}.cl-cta{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:var(--accent);max-width:620px;}"
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=total, total_slides=total, body_html=body_c, footer_text=m["closing_footer_text"], extra_css=css_c))
    return slides


if __name__ == "__main__":
    run_mode_cli(
        mode_name="Quote",
        default_pptx_name="29_Quote_Template.pptx",
        preview_slug="29_quote",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
