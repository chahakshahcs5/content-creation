"""
Mode 37 — QUIZ (Can You Score 4/4 on India's Economy & Infrastructure?)
Visually unique layout: Interactive Question -> Swipe-To-Reveal Answer pairs!
Each quiz card renders clean A/B/C/D options without giving the answer away, followed immediately
by an Answer Key slide with bold verified highlight and primary source citation, plus a Score Card at Slide 10.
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
        "mode_label": "QUIZ",
        "footer_text": "TEST YOUR KNOWLEDGE • QUIZ",
        "closing_footer_text": "COMMENT YOUR SCORE • QUIZ",
    },
    "cover": {
        "tag": "4 QUESTIONS • SWIPE TO CHECK",
        "title": "Can You Score 4/4 on India’s New Numbers?",
        "subtitle": "Pick A, B, C, or D on each slide—then swipe once to see the verified answer from official PIB, NPCI, MNRE & RBI releases.",
        "hero_badge": "PLAY WITHOUT PEEKING →",
    },
    "questions": [
        {
            "qnum": "Q1",
            "topic": "DIGITAL PAYMENTS • FY 2025–26",
            "prompt": "Roughly how much total money flowed through UPI in full FY 2025–26?",
            "options": [
                {"lbl": "A", "txt": "₹85 Lakh Crore"},
                {"lbl": "B", "txt": "₹160 Lakh Crore"},
                {"lbl": "C", "txt": "₹314+ Lakh Crore"},
                {"lbl": "D", "txt": "₹520 Lakh Crore"},
            ],
            "correct": "C",
            "explain": "PIB & NPCI full-year FY 2025–26 data recorded 24,162+ crore transactions totaling ₹314.23 lakh crore (~₹30–31.5L Cr in peak 2026 months).",
        },
        {
            "qnum": "Q2",
            "topic": "CLEAN ENERGY • PARIS TARGET",
            "prompt": "India crossed 50% non-fossil fuel power capacity how far ahead of its 2030 Paris pledge?",
            "options": [
                {"lbl": "A", "txt": "On schedule in 2030"},
                {"lbl": "B", "txt": "1 year early (2029)"},
                {"lbl": "C", "txt": "5 years early (mid-2025)"},
                {"lbl": "D", "txt": "Not crossed yet"},
            ],
            "correct": "C",
            "explain": "India passed 50% cumulative non-fossil electricity capacity in mid-2025—five full years ahead of schedule—reaching 300.5+ GW by July 2026.",
        },
        {
            "qnum": "Q3",
            "topic": "UNIFIED PENSION SCHEME • SINCE APR 2025",
            "prompt": "After 25+ years of qualifying service under UPS, what share of last-12-month avg basic pay is assured?",
            "options": [
                {"lbl": "A", "txt": "35% basic pay"},
                {"lbl": "B", "txt": "40% basic pay"},
                {"lbl": "C", "txt": "50% basic pay (+ DR)"},
                {"lbl": "D", "txt": "100% basic pay"},
            ],
            "correct": "C",
            "explain": "UPS guarantees 50% of last 12 months’ average basic pay for 25+ years’ service (pro-rata down to 10 yrs with ₹10,000 minimum floor), indexed via Dearness Relief.",
        },
        {
            "qnum": "Q4",
            "topic": "MARITIME INFRASTRUCTURE • VADHAVAN",
            "prompt": "What deep natural offshore draft allows ₹76,220 Cr Vadhavan Port to handle mega container liners?",
            "options": [
                {"lbl": "A", "txt": "8 metres"},
                {"lbl": "B", "txt": "12 metres"},
                {"lbl": "C", "txt": "20 metres"},
                {"lbl": "D", "txt": "35 metres"},
            ],
            "correct": "C",
            "explain": "Vadhavan Port is planned with a 20-metre deep natural draft, giving India ~298 MMTPA capacity (23.2M TEUs) for direct mainline vessel calls.",
        },
    ],
    "scoreboard": {
        "eyebrow": "FINAL TALLY",
        "title": "How Did You Score Across the 4 Questions?",
        "tiers": [
            {"score": "4 / 4", "title": "Policy Pro", "note": "You read primary releases instead of recycled social hot takes.", "col": "var(--green)"},
            {"score": "2 – 3 / 4", "title": "Sharp Follower", "note": "Strong macro intuition—save this deck to lock in the exact numbers.", "col": "var(--ink)"},
            {"score": "0 – 1 / 4", "title": "Fresh Explorer", "note": "That’s why carousels exist—one swipe catches you up on 2026 milestones.", "col": "var(--accent)"},
        ],
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "QUIZ WRAP-UP",
        "title": "Facts First, Opinions Second",
        "takeaway": "Every stat in this quiz came directly from NPCI, MNRE/CEA, and PIB official disclosures—drop your real score honestly in the comments.",
        "sources": [
            "PIB & NPCI (FY26 UPI ₹314+L Cr), MNRE (50% Non-Fossil 2025)",
            "PIB Notifications (Unified Pension Scheme 50% Formula & Vadhavan Port 20m Draft)",
        ],
        "cta": "Comment your score (e.g. ‘3/4’) and tag a friend to beat it!",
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
    qs = data["questions"]
    sb = data["scoreboard"]
    extra = data.get("extra_slides", [])
    total = 3 + len(qs) * 2 + len(extra)
    slides: List[str] = []

    # 1. Cover with 4-Slot Quiz Ticket SVG
    q_svg = """
    <svg viewBox="0 0 968 235" width="968" height="235" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <rect x="44" y="45" width="190" height="115" rx="14" fill="var(--ink)"/>
      <text x="139" y="106" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">Q1</text>
      <text x="139" y="138" font-size="16" font-weight="800" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">UPI VALUE</text>

      <rect x="274" y="45" width="190" height="115" rx="14" fill="var(--green)"/>
      <text x="369" y="106" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">Q2</text>
      <text x="369" y="138" font-size="16" font-weight="800" fill="#DCFCE7" text-anchor="middle" font-family="Segoe UI, sans-serif">CLEAN GRID</text>

      <rect x="504" y="45" width="190" height="115" rx="14" fill="var(--accent)"/>
      <text x="599" y="106" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">Q3</text>
      <text x="599" y="138" font-size="16" font-weight="800" fill="#FFEDD5" text-anchor="middle" font-family="Segoe UI, sans-serif">UPS PENSION</text>

      <rect x="734" y="45" width="190" height="115" rx="14" fill="var(--ink)"/>
      <text x="829" y="106" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">Q4</text>
      <text x="829" y="138" font-size="16" font-weight="800" fill="#CBD5E1" text-anchor="middle" font-family="Segoe UI, sans-serif">MEGA PORTS</text>
    </svg>
    """
    body1 = f"""
    <div class="qz-top"><span>{esc(handle)}</span><span class="qz-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num qz-h1">{esc(c['title'])}</h1>
    <p class="qz-sub">{esc(c['subtitle'])}</p>
    <div class="qz-svg">{q_svg}</div>
    <div class="qz-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .qz-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .qz-tg{color:var(--accent);letter-spacing:1.3px;}
    .qz-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .qz-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:10px;}
    .qz-svg{flex:1;display:flex;align-items:center;}
    .qz-bdg{align-self:flex-start;background:var(--accent);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2..9. Question -> Answer Key Alternating Slides
    cur = 2
    for q in qs:
        # Question Slide
        opts_html = "".join(
            f'<div class="qo-r"><span class="qo-l display-num">{esc(o["lbl"])}</span><span class="qo-t">{esc(o["txt"])}</span></div>'
            for o in q["options"]
        )
        qbody = f"""
        <div class="qh"><span class="display-num qn">{esc(q['qnum'])}</span><span class="qt">{esc(q['topic'])}</span></div>
        <h2 class="qp">{esc(q['prompt'])}</h2>
        <div class="qo-list">{opts_html}</div>
        <div class="qsw">LOCK YOUR GUESS &amp; SWIPE FOR THE ANSWER →</div>
        """
        qcss = """
        .qh{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:22px;}
        .qn{font-size:56px;font-weight:900;color:var(--accent);line-height:0.9;}
        .qt{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--ink);}
        .qp{font-size:38px;font-weight:900;line-height:1.18;color:var(--ink-strong);margin-bottom:24px;}
        .qo-list{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:14px;}
        .qo-r{display:flex;align-items:center;gap:20px;border:2px solid var(--hairline-strong);border-radius:12px;padding:18px 22px;background:var(--surface-glass);}
        .qo-l{font-size:32px;font-weight:900;color:var(--accent);width:40px;text-align:center;}
        .qo-t{font-size:27px;font-weight:800;color:var(--ink-strong);}
        .qsw{margin-top:20px;font-size:20px;font-weight:900;letter-spacing:1.2px;color:var(--green);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=qbody, footer_text=m["footer_text"], extra_css=qcss))
        cur += 1

        # Answer Reveal Slide
        ans_opt = next((o for o in q["options"] if o["lbl"] == q["correct"]), q["options"][0])
        abody = f"""
        <div class="ah"><span class="display-num an">{esc(q['qnum'])} ANSWER</span><span class="at">{esc(q['topic'])}</span></div>
        <div class="ans-hero">
          <div class="ans-pill">✓ &nbsp;OPTION {esc(q['correct'])}</div>
          <div class="ans-txt">{esc(ans_opt['txt'])}</div>
        </div>
        <div class="ans-mid">
          <div class="ans-exp"><div class="ans-el">VERIFIED FACT</div><p class="ans-ep">{esc(q['explain'])}</p></div>
        </div>
        """
        acss = """
        .ah{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:26px;}
        .an{font-size:44px;font-weight:900;color:var(--green);line-height:0.9;}
        .at{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--muted);}
        .ans-hero{background:var(--green);color:#FFFFFF;border-radius:14px;padding:30px 28px;margin-bottom:20px;}
        .ans-pill{font-size:20px;font-weight:900;letter-spacing:1.4px;color:#DCFCE7;margin-bottom:10px;}
        .ans-txt{font-size:44px;font-weight:900;line-height:1.15;}
        .ans-mid{flex:1;display:flex;align-items:center;}
        .ans-exp{border-left:6px solid var(--ink);padding:8px 0 8px 24px;}
        .ans-el{font-size:19px;font-weight:900;letter-spacing:1.3px;color:var(--accent);margin-bottom:10px;}
        .ans-ep{font-size:30px;line-height:1.45;color:var(--ink-strong);}
        """
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=abody, footer_text=m["footer_text"], extra_css=acss))
        cur += 1

    # 10. Score Tiers Card
    trows = "".join(f'<div class="sb-r"><div class="display-num sb-s" style="color:{t["col"]};">{esc(t["score"])}</div><div><div class="sb-t">{esc(t["title"])}</div><div class="sb-n">{esc(t["note"])}</div></div></div>' for t in sb["tiers"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(sb['eyebrow'], sb['title'])}<div class='sb-l'>{trows}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sb-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:16px;}.sb-r{display:grid;grid-template-columns:180px 1fr;gap:20px;align-items:baseline;border-bottom:1.5px solid var(--hairline);padding:22px 0;}.sb-r:last-child{border-bottom:none;}.sb-s{font-size:46px;font-weight:900;}.sb-t{font-size:29px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.sb-n{font-size:23px;line-height:1.4;color:var(--body);}"))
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
        mode_name="Quiz",
        default_pptx_name="37_Quiz_Template.pptx",
        preview_slug="37_quiz",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
