"""
Mode 30 — COUNTERPOINT (Direct Cash Transfers vs. Physical Capex: Steelmanning Both Sides)
Visually unique layout: Balance scale SVG on cover, mirrored Thesis vs Antithesis debate spreads
giving serious steelmanned weight to both schools, RBI State Finance evidence, and fiscal synthesis.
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
        "mode_label": "COUNTERPOINT",
        "footer_text": "STEELMAN BOTH SIDES • COUNTERPOINT",
        "closing_footer_text": "SWIPE & SAVE • SOURCE VERIFIED",
    },
    "cover": {
        "tag": "ECONOMIC DEBATE • FISCAL POLICY",
        "title": "Cash Transfers vs. Public Capex: Two Serious Arguments",
        "subtitle": "Too often reduced to shouting matches over ‘freebies’. Both fiscal camps point to real macroeconomic evidence—depending on how budgets fund them.",
        "hero_badge": "DEMAND STIMULUS VS. FISCAL CROWDING OUT",
    },
    "framing": {
        "eyebrow": "THE CORE FISCAL TRADE-OFF",
        "title": "Every Extra ₹1 Rupee in State Budgets Faces a Choice",
        "note": "With states and the Centre navigating deficit targets (4.3% of GDP targeted centrally for 2026–27 alongside ₹12.2L Cr Union capex), funding recurring monthly cash puts direct pressure on capital asset spending unless revenue expands.",
    },
    "clashes": [
        {
            "round": "CLASH 01 • GROWTH MULTIPLIER",
            "title": "Instant Rural Consumption vs. 3-Year Infrastructure Assets",
            "side_a": {
                "name": "CASE FOR DIRECT TRANSFERS",
                "arg": "Low-income households spend almost 100% of direct cash locally on food, garments & school fees—lifting village demand today while cutting intermediaries.",
            },
            "side_b": {
                "name": "CASE FOR PHYSICAL CAPEX",
                "arg": "Roads, ports, cold chains & hospitals permanently reduce business logistics costs and multiply private factory jobs for 20+ years.",
            },
        },
        {
            "round": "CLASH 02 • HOUSEHOLD AGENCY",
            "title": "Autonomy in Women’s Hands vs. Political Ratchet Risk",
            "side_a": {
                "name": "CASE FOR DIRECT TRANSFERS",
                "arg": "Conditional or unconditional transfers directly into women’s Jan Dhan accounts raise intra-household bargaining power, nutrition & credit worthiness.",
            },
            "side_b": {
                "name": "CASE FOR PHYSICAL CAPEX",
                "arg": "Once started, flat cash schemes become politically irreversible—locking future governments into rising revenue deficits even during lean tax years.",
            },
        },
        {
            "round": "CLASH 03 • INFLATION & CREDIT SUPPLY",
            "title": "Safety Floor Against Shocks vs. Borrowing Cost Pressure",
            "side_a": {
                "name": "CASE FOR DIRECT TRANSFERS",
                "arg": "Targeted floors protect vulnerable families from food & weather shocks before malnourishment or school dropouts lock in generational poverty.",
            },
            "side_b": {
                "name": "CASE FOR PHYSICAL CAPEX",
                "arg": "Heavy debt-funded revenue spending pushes state bond yields higher—crowding out cheap credit for MSMEs & young job creators.",
            },
        },
    ],
    "steelman_transfer": {
        "eyebrow": "THE STRONGEST EMPIRICAL PROOF FOR WELFARE TRANSFERS",
        "title": "Replacing Distorted Price Subsidies With Clean Cash Works",
        "stat": "DBT WIN",
        "body": "When transfers replace leaky fertilizer, kerosene or power subsidies via Aadhaar-DBT, households get choice while avoiding market price distortions.",
    },
    "steelman_capex": {
        "eyebrow": "THE STRONGEST EMPIRICAL PROOF FOR PUBLIC CAPEX",
        "title": "Ports, Freight Rails & Grids Compound Private Hiring",
        "stat": "₹12.2L Cr",
        "body": "Union Budget 2026–27 lifted public capex to ₹12.2 lakh crore precisely because sustained physical infrastructure lowers private factory costs and grows tax revenue to fund tomorrow’s safety net.",
    },
    "common_ground": {
        "eyebrow": "WHERE SERIOUS ECONOMISTS AGREE",
        "title": "Three Rules That Separate Sound Welfare From Reckless Populism",
        "rules": [
            {"num": "01", "t": "Publish Sunset Clauses & Means Targeting", "b": "Exclude affluent tax filers & review eligibility digitally every 3 years."},
            {"num": "02", "t": "Fund Transfers From Savings, Not Unfunded Debt", "b": "Prune bloated price/power subsidies rather than cutting hospital or school capex."},
            {"num": "03", "t": "Measure Outcomes Beyond Enrolment", "b": "Track anaemia drops, school attendance & female labour participation—not just disbursement headlines."},
        ],
    },
    "synthesis": {
        "eyebrow": "THE SYNTHESIS",
        "title": "It Isn’t Cash OR Concrete—It’s Budget Discipline",
        "body": "An aging or fast-urbanizing India needs both durable public assets to generate skilled jobs AND nimble direct transfers for genuine vulnerability—paid for transparently without hollowing out roads, schools, and grids.",
    },
    "extra_slides": [],
    "closing": {
        "eyebrow": "COUNTERPOINT WRAP-UP",
        "title": "Always Ask One Question: How Is It Funded?",
        "takeaway": "Targeted direct transfers build real household resilience when funded honestly; unfunded perpetual giveaways crowd out the infrastructure that creates permanent jobs.",
        "sources": [
            "Union Budget 2026–27 Estimates (₹12.2L Cr Public Capex / 4.3% Fiscal Deficit)",
            "RBI State Finances Study & DBT Targeted Transfers Literature",
        ],
        "cta": "Where would you allocate ₹100 of state surplus—direct household transfers or logistics capex?",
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
    fr = data["framing"]
    clashes = data["clashes"]
    st = data["steelman_transfer"]
    sc = data["steelman_capex"]
    cg = data["common_ground"]
    sy = data["synthesis"]
    extra = data.get("extra_slides", [])
    total = 7 + len(clashes) + len(extra)
    slides: List[str] = []

    # 1. Cover with Weighing Scale SVG
    scale_svg = """
    <svg viewBox="0 0 968 250" width="968" height="250" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="484" y1="36" x2="484" y2="220" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
      <line x1="160" y1="78" x2="808" y2="78" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
      <circle cx="484" cy="78" r="16" fill="var(--accent)"/>
      <line x1="160" y1="78" x2="110" y2="155" stroke="var(--green)" stroke-width="3"/>
      <line x1="160" y1="78" x2="210" y2="155" stroke="var(--green)" stroke-width="3"/>
      <path d="M 92 155 L 228 155 Q 160 198 92 155 Z" fill="var(--green)"/>
      <text x="160" y="218" font-size="21" font-weight="900" fill="var(--green)" text-anchor="middle" font-family="Segoe UI, sans-serif">DIRECT TRANSFERS</text>

      <line x1="808" y1="78" x2="758" y2="155" stroke="var(--accent)" stroke-width="3"/>
      <line x1="808" y1="78" x2="858" y2="155" stroke="var(--accent)" stroke-width="3"/>
      <path d="M 740 155 L 876 155 Q 808 198 740 155 Z" fill="var(--accent)"/>
      <text x="808" y="218" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">INFRA CAPEX</text>
    </svg>
    """
    body1 = f"""
    <div class="cp-top"><span>{esc(handle)}</span><span class="cp-tg">{esc(c['tag'])}</span></div>
    <h1 class="display-num cp-h1">{esc(c['title'])}</h1>
    <p class="cp-sub">{esc(c['subtitle'])}</p>
    <div class="cp-svg">{scale_svg}</div>
    <div class="cp-bdg">{esc(c['hero_badge'])}</div>
    """
    css1 = """
    .cp-top{display:flex;justify-content:space-between;border-bottom:3px solid var(--ink);padding-bottom:12px;margin-bottom:24px;font-size:21px;font-weight:900;color:var(--ink);}
    .cp-tg{color:var(--accent);letter-spacing:1.3px;}
    .cp-h1{font-size:66px;font-weight:900;line-height:1.01;color:var(--ink-strong);margin-bottom:16px;}
    .cp-sub{font-size:24px;line-height:1.38;color:var(--body);margin-bottom:12px;}
    .cp-svg{flex:1;display:flex;align-items:center;}
    .cp-bdg{align-self:flex-start;background:var(--ink);color:#FFFFFF;font-size:21px;font-weight:900;letter-spacing:1.3px;padding:12px 24px;border-radius:10px;}
    """
    slides.append(wrap_slide_html(bg_data_uri=cover_bg_uri, tokens=cover_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=1, total_slides=total, body_html=body1, footer_text=m["footer_text"], extra_css=css1, hide_top_folio=True))

    # 2. Framing
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=2, total_slides=total, body_html=f"{header_block(fr['eyebrow'], fr['title'])}<div class='fr2'><div class='display-num fr2-s'>₹1 : ₹1</div><p class='fr2-p'>{esc(fr['note'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".fr2{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.fr2-s{font-size:112px;font-weight:900;color:var(--ink);line-height:0.95;margin-bottom:24px;}.fr2-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))

    # 3-5. Debate Spreads
    for idx, clh in enumerate(clashes, start=3):
        cbody = f"""
        {header_block(clh['round'], clh['title'])}
        <div class="cl-two">
          <div class="cl-s" style="border-left-color:var(--green);">
            <div class="cl-nm" style="color:var(--green);">{esc(clh['side_a']['name'])}</div>
            <div class="cl-tx">{esc(clh['side_a']['arg'])}</div>
          </div>
          <div class="cl-vs"><span>VS</span></div>
          <div class="cl-s" style="border-left-color:var(--accent);">
            <div class="cl-nm" style="color:var(--accent);">{esc(clh['side_b']['name'])}</div>
            <div class="cl-tx">{esc(clh['side_b']['arg'])}</div>
          </div>
        </div>
        """
        ccss = editorial_head_css(45) + ".cl-two{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;gap:14px;}.cl-s{border-left:6px solid;padding-left:22px;}.cl-nm{font-size:20px;font-weight:900;letter-spacing:1.2px;margin-bottom:8px;}.cl-tx{font-size:26px;line-height:1.38;color:var(--ink-strong);}.cl-vs{display:flex;align-items:center;font-size:18px;font-weight:900;color:var(--muted);letter-spacing:2px;}"
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=idx, total_slides=total, body_html=cbody, footer_text=m["footer_text"], extra_css=ccss))

    # 6 & 7. Steelman Evidence Plates
    cur = 3 + len(clashes)
    for obj, col in [(st, "var(--green)"), (sc, "var(--accent)")]:
        slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(obj['eyebrow'], obj['title'])}<div class='sm7'><div class='display-num sm7-s' style='color:{col};'>{esc(obj['stat'])}</div><p class='sm7-p'>{esc(obj['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".sm7{flex:1;display:flex;flex-direction:column;justify-content:center;border-top:3px solid var(--ink);margin-top:18px;}.sm7-s{font-size:108px;font-weight:900;line-height:0.95;margin-bottom:24px;}.sm7-p{font-size:29px;line-height:1.44;color:var(--ink-strong);}"))
        cur += 1

    # 8. Common Ground
    cg_r = "".join(f'<div class="cg8-r"><div class="display-num cg8-n">{esc(r["num"])}</div><div><div class="cg8-t">{esc(r["t"])}</div><div class="cg8-b">{esc(r["b"])}</div></div></div>' for r in cg["rules"])
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(cg['eyebrow'], cg['title'])}<div class='cg8-l'>{cg_r}</div>", footer_text=m["footer_text"], extra_css=editorial_head_css(46) + ".cg8-l{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-top:2px solid var(--ink);margin-top:14px;}.cg8-r{display:grid;grid-template-columns:80px 1fr;gap:20px;border-bottom:1.5px solid var(--hairline);padding:20px 0;}.cg8-r:last-child{border-bottom:none;}.cg8-n{font-size:58px;font-weight:900;color:var(--green);line-height:0.95;}.cg8-t{font-size:28px;font-weight:900;color:var(--ink-strong);margin-bottom:6px;}.cg8-b{font-size:23px;line-height:1.4;color:var(--body);}"))
    cur += 1

    # 9. Synthesis
    slides.append(wrap_slide_html(bg_data_uri=slide_bg_uri, tokens=slide_tokens, ig_handle=handle, section_label=m["mode_label"], slide_num=cur, total_slides=total, body_html=f"{header_block(sy['eyebrow'], sy['title'])}<div class='sy9'><p class='sy9-p serif-accent'>{esc(sy['body'])}</p></div>", footer_text=m["footer_text"], extra_css=editorial_head_css(47) + ".sy9{flex:1;display:flex;align-items:center;border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);margin-top:20px;}.sy9-p{font-size:34px;line-height:1.44;color:var(--ink-strong);}"))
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
        mode_name="Counterpoint",
        default_pptx_name="30_Counterpoint_Template.pptx",
        preview_slug="30_counterpoint",
        default_data=DEFAULT_TEMPLATE_DATA,
        build_fn=build_slides,
    )
