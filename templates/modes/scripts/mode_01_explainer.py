"""Explainer Mode Infographic Carousel Builder (12-Slide Editorial Deck; Supports 10-20 Slides).

Original open-canvas editorial infographic architecture — zero boxy card grids.
Supports dynamic backgrounds (--bg, --cover-bg, JSON config) with automatic luminance-based
light/dark palette adaptation, and exports 10in x 12.5in (1080x1350) Instagram carousel PPTXs.

Usage:
  # Default 12-slide Explainer template using workspace background
  python templates/modes/scripts/mode_01_explainer.py

  # Swap background dynamically (light, dark, custom image, or #hex)
  python templates/modes/scripts/mode_01_explainer.py --bg path/to/my_bg.png --out output/Custom_BG.pptx

  # Build from custom topic JSON (10 to 20 slides)
  python templates/modes/scripts/mode_01_explainer.py --data my_topic.json --out output/Topic_Explainer.pptx

  # Dump JSON input schema template for future topics
  python templates/modes/scripts/mode_01_explainer.py --dump-schema templates/modes/schemas/01_explainer.schema.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from _brand_engine import (
    MAX_CAROUSEL_SLIDES,
    MIN_CAROUSEL_SLIDES,
    build_deck,
    build_theme_tokens,
    encode_image_data_uri,
    esc,
    find_repo_root,
    resolve_brand_background,
    resolve_instagram_handle,
    svg_icon,
    wrap_slide_html,
)

# 12-slide verified showcase data (India's Account Aggregator Framework, FY26)
DEFAULT_TEMPLATE_DATA: Dict[str, Any] = {
    "meta": {
        "mode_label": "VISUAL EXPLAINER",
        "issue_code": "VOL. 01 · DEEP GUIDE",
        "footer_text": "SWIPE TO EXPLORE  ·  EXPLAINER",
        "closing_footer_text": "SAVE  ·  SHARE  ·  LEARN",
    },
    "background": {
        "slide_bg": "",
        "cover_bg": "",
        "theme": "auto",
    },
    "cover": {
        "kicker_serif": "An Illustrated Field Guide to",
        "title_lines": ["HOW INDIA’S", "ACCOUNT AGGREGATOR", "ACTUALLY WORKS"],
        "subtitle": "Move verified bank & tax data in 60 seconds with one tap — zero passwords, zero doctored PDFs.",
        "center_diagram": {
            "fip_title": "YOUR BANK / GST",
            "fip_sub": "Holds Records",
            "aa_title": "AA CONDUIT",
            "aa_sub": "Blind Encrypted Pipe",
            "fiu_title": "LENDER / APP",
            "fiu_sub": "Decrypts Purpose-Only",
        },
        "callouts": [
            {"num": "28.4 Cr+", "label": "Accounts Linked (Mar 2026)"},
            {"num": "₹3.82L Cr", "label": "Loans Disbursed in FY26"},
            {"num": "0 Bytes", "label": "Readable by the AA"},
        ],
        "swipe_text": "12 Visual Slides · Swipe to trace every step →",
    },
    "maze": {
        "eyebrow": "THE OLD BOTTLENECK",
        "title": "Why Sharing Your Own Data Used to Be Broken",
        "lead": "Before 2021, proving your cashflow meant choosing between slow paper trails and handing over your net-banking password.",
        "knots": [
            {"step": "01", "title": "Download PDFs", "note": "6-month statements exported manually across multiple bank portals.", "stamp": "SLOW"},
            {"step": "02", "title": "Email & WhatsApp", "note": "Sensitive salary & balance history sent over unencrypted chats.", "stamp": "LEAKY"},
            {"step": "03", "title": "Screen Scraping", "note": "Fintech apps asked for real net-banking logins to read balances.", "stamp": "RISKY"},
            {"step": "04", "title": "Manual Audits", "note": "Static PDFs were easy to doctor, forcing days of branch checks.", "stamp": "3–7 DAYS"},
        ],
        "bottom_contrast": "AA replaces this entire maze with one cryptographically signed digital handshake.",
    },
    "analogy": {
        "eyebrow": "THE CORE IDEA",
        "title": "Think of It Like UPI — But for Financial Data",
        "subtitle": "UPI separated money movement from physical cash. Account Aggregator separates data sharing from passwords.",
        "left": {
            "tag": "YOU ALREADY KNOW",
            "name": "UPI Rail",
            "headline": "Moves ₹ Money",
            "flow": "Your Bank  →  NPCI Switch  →  Merchant",
            "points": [
                "Approve with 1 PIN",
                "Zero bank card numbers exposed",
                "Instant settlement in seconds",
            ],
            "example_label": "EVERYDAY EXAMPLE",
            "example_text": "Scan a QR at a kirana store — ₹150 settles in 2 seconds without sharing your card PIN.",
        },
        "right": {
            "tag": "NOW FOR OPEN FINANCE",
            "name": "AA Rail",
            "headline": "Moves Data Safely",
            "flow": "Your Bank  →  AA Conduit  →  Lender App",
            "points": [
                "Approve with 1 Consent OTP",
                "Zero net-banking passwords shared",
                "Instant encrypted verification",
            ],
            "example_label": "EVERYDAY EXAMPLE",
            "example_text": "Tap approve on your AA app — 12 months of verified cashflow reaches your lender in 60 seconds.",
        },
        "definition_line": "Legally anchored by RBI’s NBFC-AA Master Direction (2016) · Live commercially since 2021 · SRO: Sahamati",
    },
    "ecosystem": {
        "eyebrow": "THE 3 PLAYERS",
        "title": "Who Sits Behind Every Tap?",
        "subtitle": "No single player holds both your raw records and the right to unlock them without you.",
        "players": [
            {
                "code": "FIP",
                "name": "Financial Info Provider",
                "role": "Custodian of Records",
                "icon": "bank",
                "tone": "ink",
                "details": "Banks, NBFCs, Mutual Funds, GSTN, NPS & Insurers where your financial truth lives.",
                "rule": "Never sends without signed consent",
            },
            {
                "code": "AA",
                "name": "Account Aggregator",
                "role": "Data-Blind Postman",
                "icon": "shield",
                "tone": "accent",
                "details": "RBI-licensed consent managers (Finvu, OneMoney, CAMSfinserv, Perfios, NADL).",
                "rule": "Cannot read, store, or sell data",
            },
            {
                "code": "FIU",
                "name": "Financial Info User",
                "role": "Service Provider",
                "icon": "chart",
                "tone": "green",
                "details": "Lenders, wealth trackers, tax advisors & insurers building services on verified data.",
                "rule": "Decrypts strictly for approved scope",
            },
        ],
    },
    "scurve": {
        "eyebrow": "THE 60-SECOND PIPELINE",
        "title": "Follow One Transfer From Tap to Approval",
        "subtitle": "Six lightweight steps replace days of document chasing.",
        "stations": [
            {"num": "01", "time": "00s", "title": "Start on App", "body": "Choose AA during loan or wealth sign-up and enter your AA handle.", "icon": "phone"},
            {"num": "02", "time": "10s", "title": "Inspect Terms", "body": "See exact accounts, date span, frequency & expiry before agreeing.", "icon": "sliders"},
            {"num": "03", "time": "25s", "title": "OTP Sign-Off", "body": "Approve via OTP. A signed Consent Artifact routes to your bank.", "icon": "key"},
            {"num": "04", "time": "40s", "title": "Bank Encrypts", "body": "FIP locks your records with the FIU’s public key before dispatch.", "icon": "lock"},
            {"num": "05", "time": "50s", "title": "Blind Relay", "body": "AA forwards scrambled packets — zero plain text ever exposed.", "icon": "shield"},
            {"num": "06", "time": "60s", "title": "Instant Check", "body": "FIU unlocks tamper-proof data; consent auto-expires on schedule.", "icon": "check"},
        ],
    },
    "xray": {
        "eyebrow": "ANATOMY OF CONSENT",
        "title": "Inside the Approval Screen You Actually See",
        "subtitle": "Every AA prompt locks five strict boundaries before a single byte leaves your bank.",
        "phone": {
            "app": "AA CONSENT MANAGER",
            "requester": "MetroGrowth Lending (FIU)",
            "purpose": "MSME Working Capital Assessment",
            "accounts": "HDFC Current ····4821",
            "range": "01 Jan 2026 → 31 Dec 2026",
            "freq": "One-Time Pull (No Auto-Fetch)",
            "expiry": "Expires in 24 Hours",
        },
        "callouts": [
            {"num": "1", "title": "Named Purpose", "body": "States why data is requested—stops silent cross-selling."},
            {"num": "2", "title": "Account Granularity", "body": "Pick one account; leave personal savings unchecked."},
            {"num": "3", "title": "Exact Date Window", "body": "Caps history pulled (e.g. 12 months, not lifetime records)."},
            {"num": "4", "title": "One-Time vs Recurring", "body": "Choose single pull for loans instead of multi-year access."},
            {"num": "5", "title": "Kill Switch Expiry", "body": "Auto-shuts off on the expiry date—or revoke anytime in 1 tap."},
        ],
    },
    "crypto": {
        "eyebrow": "ZERO-KNOWLEDGE SECURITY",
        "title": "Why the Account Aggregator Can’t Read Your Data",
        "subtitle": "Asymmetric public-key cryptography ensures the messenger never holds the unlocking key.",
        "frames": [
            {
                "num": "STEP A",
                "title": "Raw Bank Record",
                "visual": "plain",
                "caption": "Your bank (FIP) compiles the requested statement inside its firewall.",
            },
            {
                "num": "STEP B",
                "title": "Locked With FIU Key",
                "visual": "encrypt",
                "caption": "Bank seals the payload using the Lender’s public cryptographic key.",
            },
            {
                "num": "STEP C",
                "title": "Scrambled Transit",
                "visual": "cipher",
                "caption": "AA relays unreadable ciphertext (e.g. 9F#A2X...) — 0 bytes readable.",
            },
            {
                "num": "STEP D",
                "title": "Private Key Unlock",
                "visual": "unlock",
                "caption": "Only the chosen FIU holds the matching private key to decrypt it.",
            },
        ],
        "takeaway": "Even if an AA’s servers were inspected, financial payloads in transit remain encrypted end-to-end.",
    },
    "story": {
        "eyebrow": "REAL-WORLD CASE",
        "title": "Meet Priya: A ₹5L Bakery Loan in 12 Minutes",
        "persona": "Priya runs a 4-person bakery in Pune · Strong UPI & GST cashflows · Zero property collateral",
        "beats": [
            {"step": "01 · APPLY", "title": "₹5L Loan Request", "body": "Enters AA handle on lender app", "icon": "shop"},
            {"step": "02 · SHARE", "title": "12-Mo Bank + GST", "body": "One-time encrypted pull approved", "icon": "doc"},
            {"step": "03 · VERIFY", "title": "₹3.4L/mo Cashflow", "body": "Automated underwriting checks", "icon": "bolt"},
            {"step": "04 · RESULT", "title": "Approved in 12m", "body": "Password never left her phone", "icon": "check"},
        ],
        "waffle": {
            "title": "168 HOURS (7 DAYS OLD WAY) VS. 12 MINUTES (AA WAY)",
            "total_blocks": 168,
            "aa_label": "12 Minutes",
            "old_label": "5–7 Days",
            "highlight_stat": "99.8% FASTER",
            "note": "Each square = 1 hour of verification wait. One highlighted square covers the entire 12-minute AA flow.",
        },
    },
    "scale": {
        "eyebrow": "BY THE NUMBERS (FY26)",
        "title": "From Pilot Rail to ~1% of India’s GDP",
        "hero_num": "₹3.82 LAKH CRORE",
        "hero_sub": "AA-enabled loans disbursed in FY26 across 3.68 crore loans (Sahamati H2 FY26 Impact Report)",
        "bubbles": [
            {"big": "2.88B", "label": "Accounts Enabled", "small": "28.46 Cr+ Linked", "note": "Customer links as of Mar 2026 (DFS)"},
            {"big": "50 Cr+", "label": "Consents Fulfilled", "small": "+624% YoY", "note": "Home & LAP surged to ₹20,777 Cr"},
        ],
        "lollipop_title": "AA PENETRATION & BANK ADOPTION (H2 FY26)",
        "lollipops": [
            {"label": "Retail & MSME Loan Volume", "pct": 11.8, "display": "11.8%", "tone": "accent"},
            {"label": "Retail & MSME Loan Value", "pct": 8.4, "display": "8.4%", "tone": "ink"},
            {"label": "Banks’ Share of AA Value", "pct": 47.3, "display": "47.3%", "tone": "green"},
        ],
    },
    "inclusion": {
        "eyebrow": "WHO GAINS MOST",
        "title": "Opening Formal Credit to First-Timers",
        "subtitle": "Cashflow data lets lenders underwrite borrowers who never had credit cards or land titles.",
        "waffles": [
            {
                "pct": 18,
                "exact": "18.2%",
                "title": "New-to-Credit Borrowers",
                "sub": "Share of AA loan originations going to first-time formal borrowers",
                "tone": "accent",
            },
            {
                "pct": 20,
                "exact": "19.8%",
                "title": "Women Borrowers",
                "sub": "Share by loan volume (19.1% of total disbursed loan value)",
                "tone": "green",
            },
        ],
        "groups_title": "THREE GROUPS UNLOCKED BY CASHFLOW DATA",
        "groups": [
            {"name": "Small Merchants & MSMEs", "desc": "Borrow against daily UPI & GST receipts instead of property deeds."},
            {"name": "Young Salaried Earners", "desc": "Skip credit-card history barriers with verified salary deposit consistency."},
            {"name": "Retail Wealth Investors", "desc": "See bank, mutual fund, demat & NPS holdings unified in one view."},
        ],
    },
    "tension": {
        "eyebrow": "POWER VS. FINE PRINT",
        "title": "What’s Locked Tight — And What to Watch",
        "subtitle": "Cryptographic rails protect data in motion; user vigilance protects consent scope.",
        "left_head": "BUILT-IN SAFEGUARDS",
        "left_items": [
            {"title": "Zero AA Data Reading", "body": "RBI bars AAs from reading, caching, or selling financial records."},
            {"title": "No Password Scraping", "body": "Replaces fragile net-banking credential sharing with signed tokens."},
            {"title": "Granular & Revocable", "body": "Approve specific accounts & stop recurring pulls in one tap."},
            {"title": "Tamper-Proof Source", "body": "Digitally signed at the bank—eliminates fake PDF fraud."},
        ],
        "right_head": "REAL-WORLD WATCHOUTS",
        "right_items": [
            {"title": "Long Default Durations", "body": "Some loan apps pre-tick 1–5 yr recurring pulls—always edit before signing."},
            {"title": "Uneven Co-op Coverage", "body": "Major banks & GSTN are live, yet smaller co-op banks still lag."},
            {"title": "Post-Delivery Storage", "body": "Once FIUs decrypt data, retention relies on DPDP Act & app policies."},
            {"title": "Cash-Only Blind Spot", "body": "Purely offline cash traders without digital footprints stay unserved."},
        ],
    },
    "closing": {
        "eyebrow": "POCKET CHECKLIST & SOURCES",
        "title": "Your 3-Tap Habit Before Approving",
        "takeaway": "Use AA as your encrypted vault key—share only what the service needs, only for as long as it needs it.",
        "tickets": [
            {"num": "01", "tag": "DURATION", "title": "Pick One-Time Fetch", "body": "Switch recurring pulls to One-Time unless ongoing tracking is truly needed.", "tip": "Avoid default 3–5 yr consents"},
            {"num": "02", "tag": "ACCOUNTS", "title": "Uncheck Extra Banks", "body": "Link only the single salary or business account relevant to your request.", "tip": "Keep savings isolated"},
            {"num": "03", "tag": "HYGIENE", "title": "Audit Every Quarter", "body": "Open your AA app (Finvu, OneMoney, CAMSfinserv) and revoke old links.", "tip": "1 tap ends future pulls"},
        ],
        "sources_title": "VERIFIED PRIMARY SOURCES",
        "sources": [
            "Reserve Bank of India — NBFC-AA Master Direction (2016 / Updated 2021)",
            "Sahamati SRO — Credit Reimagined: AA Impact Report (H2 FY26)",
            "Dept. of Financial Services (DFS) & PIB Releases (2026)",
        ],
        "cta": "Save this 12-slide guide · Share with anyone applying for a loan",
    },
    "extra_slides": [],
}


def _header_block(eyebrow: str, title: str, subtitle: str = "", serif_prefix: str = "") -> str:
    prefix_html = f'<span class="serif-accent" style="color:var(--accent);font-weight:400;">{esc(serif_prefix)} </span>' if serif_prefix else ""
    sub_html = f'<p class="ed-sub">{esc(subtitle)}</p>' if subtitle else ""
    return f"""
    <div class="ed-head">
      <div class="ed-eyebrow">{esc(eyebrow)}</div>
      <h2 class="ed-title">{prefix_html}{esc(title)}</h2>
      {sub_html}
    </div>
    """


def render_slide_01_cover(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    c = data["cover"]
    m = data["meta"]
    d = c["center_diagram"]

    # Open architectural bridge diagram directly on the canvas (generous circle radii so labels never touch edges)
    hero_svg = f"""
    <svg viewBox="0 0 968 390" width="968" height="390" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Subtle blueprint orbital rings -->
      <circle cx="484" cy="190" r="172" fill="none" stroke="var(--hairline)" stroke-width="1.5" stroke-dasharray="6 8"/>
      <circle cx="484" cy="190" r="126" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="2"/>

      <!-- Left Bank/FIP Architectural Node -->
      <circle cx="136" cy="190" r="114" fill="var(--surface-glass)" stroke="var(--hairline-strong)" stroke-width="2"/>
      <circle cx="136" cy="190" r="98" fill="none" stroke="var(--hairline)" stroke-width="1.2"/>
      <text x="136" y="136" font-size="19" font-weight="900" fill="var(--accent)" text-anchor="middle" letter-spacing="1.5" font-family="Segoe UI, sans-serif">FIP</text>
      <text x="136" y="180" font-size="23" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">YOUR BANK</text>
      <text x="136" y="208" font-size="23" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">&amp; GST</text>
      <text x="136" y="244" font-size="19" font-weight="600" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(d['fip_sub'])}</text>

      <!-- Center AA Shield Keystone -->
      <circle cx="484" cy="190" r="106" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="4"/>
      <rect x="466" y="124" width="36" height="27" rx="6" fill="var(--gold)"/>
      <path d="M 473 124 L 473 115 A 11 11 0 0 1 495 115 L 495 124" fill="none" stroke="var(--gold)" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="484" cy="137" r="3.2" fill="#0F2342"/>
      <text x="484" y="186" font-size="25" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(d['aa_title'])}</text>
      <text x="484" y="216" font-size="20" font-weight="700" fill="var(--gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">Blind Encrypted</text>
      <text x="484" y="242" font-size="20" font-weight="700" fill="var(--gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">Pipe</text>

      <!-- Right FIU Node -->
      <circle cx="832" cy="190" r="114" fill="var(--surface-glass)" stroke="var(--green-border)" stroke-width="2.5"/>
      <circle cx="832" cy="190" r="98" fill="none" stroke="var(--green-border)" stroke-width="1.2"/>
      <text x="832" y="136" font-size="19" font-weight="900" fill="var(--green)" text-anchor="middle" letter-spacing="1.5" font-family="Segoe UI, sans-serif">FIU</text>
      <text x="832" y="184" font-size="23" font-weight="800" fill="var(--ink)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(d['fiu_title'])}</text>
      <text x="832" y="220" font-size="19" font-weight="600" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Decrypts</text>
      <text x="832" y="246" font-size="19" font-weight="600" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">Purpose-Only</text>

      <!-- Connecting data rails + directional arrows -->
      <line x1="254" y1="190" x2="364" y2="190" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/>
      <polygon points="374,190 358,180 358,200" fill="var(--accent)"/>
      <line x1="594" y1="190" x2="704" y2="190" stroke="var(--green)" stroke-width="4.5" stroke-linecap="round"/>
      <polygon points="714,190 698,180 698,200" fill="var(--green)"/>

      <!-- Top Consent Arc -->
      <path d="M 182 82 Q 484 -10 786 82" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 6" opacity="0.55"/>
      <polygon points="178,84 194,74 191,90" fill="var(--ink)" opacity="0.7"/>
      <text x="484" y="24" font-size="19" font-weight="800" fill="var(--ink)" text-anchor="middle" letter-spacing="1" font-family="Segoe UI, sans-serif">1-TAP SIGNED CONSENT TOKEN</text>

      <!-- Bottom Zero-Knowledge Note -->
      <text x="484" y="378" font-size="19" font-weight="800" fill="var(--green)" text-anchor="middle" letter-spacing="1.2" font-family="Segoe UI, sans-serif">END-TO-END ENCRYPTED  ·  AUTO-EXPIRING ACCESS</text>
    </svg>
    """

    callouts_html = ""
    for i, item in enumerate(c["callouts"]):
        sep = '<div class="cov-vrule"></div>' if i > 0 else ""
        callouts_html += f"""
        {sep}
        <div class="cov-stat">
          <div class="display-num cov-stat-num">{esc(item['num'])}</div>
          <div class="cov-stat-lbl">{esc(item['label'])}</div>
        </div>
        """

    title_html = "<br/>".join(
        f'<span class="cov-hl-line">{esc(line)}</span>' if i == 1 else esc(line)
        for i, line in enumerate(c["title_lines"])
    )

    body = f"""
    <div class="cov-masthead">
      <span class="cov-handle">{esc(handle)}</span>
      <span class="cov-issue">{esc(m['mode_label'])} · {esc(m['issue_code'])}</span>
    </div>

    <div class="cov-kicker serif-accent">{esc(c['kicker_serif'])}</div>
    <h1 class="display-num cov-h1">{title_html}</h1>
    <p class="cov-sub">{esc(c['subtitle'])}</p>

    <div class="cov-diagram">{hero_svg}</div>

    <div class="cov-stats-strip">
      {callouts_html}
    </div>

    <div class="cov-swipe">{esc(c['swipe_text'])}</div>
    """

    extra_css = """
    .cov-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--ink);
      padding-bottom: 12px;
      margin-bottom: 26px;
    }
    .cov-handle {
      font-size: 24px;
      font-weight: 900;
      color: var(--ink);
      letter-spacing: 0.4px;
    }
    .cov-issue {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 1.5px;
      color: var(--accent);
    }
    .cov-kicker {
      font-size: 34px;
      color: var(--accent);
      margin-bottom: 8px;
    }
    .cov-h1 {
      font-size: 76px;
      font-weight: 900;
      line-height: 0.98;
      color: var(--ink-strong);
      letter-spacing: -1px;
      margin-bottom: 18px;
    }
    .cov-hl-line {
      color: var(--accent);
    }
    .cov-sub {
      font-size: 26px;
      font-weight: 500;
      line-height: 1.38;
      color: var(--body);
      max-width: 920px;
      margin-bottom: 20px;
    }
    .cov-diagram {
      margin: auto 0;
    }
    .cov-stats-strip {
      display: flex;
      align-items: stretch;
      border-top: 2px solid var(--hairline-strong);
      border-bottom: 2px solid var(--hairline-strong);
      padding: 20px 0;
      margin-top: 18px;
      margin-bottom: 22px;
    }
    .cov-stat {
      flex: 1;
      padding: 0 18px;
    }
    .cov-stat:first-child { padding-left: 0; }
    .cov-vrule {
      width: 1.5px;
      background: var(--hairline-strong);
    }
    .cov-stat-num {
      font-size: 50px;
      font-weight: 900;
      color: var(--ink);
      line-height: 1.05;
      margin-bottom: 6px;
    }
    .cov-stat-lbl {
      font-size: 21px;
      font-weight: 600;
      color: var(--muted);
      line-height: 1.25;
    }
    .cov-swipe {
      font-size: 22px;
      font-weight: 800;
      color: var(--accent);
      letter-spacing: 0.3px;
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri,
        tokens=tokens,
        ig_handle=handle,
        section_label=m["mode_label"],
        slide_num=1,
        total_slides=total,
        body_html=body,
        footer_text=m["footer_text"],
        extra_css=extra_css,
        hide_top_folio=True,
    )


def render_slide_02_maze(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    mz = data["maze"]
    m = data["meta"]
    k = mz["knots"]

    # Tangled SVG pathway connecting 4 friction stations with clean spacing & zero badge overlap
    maze_svg = f"""
    <svg viewBox="0 0 968 650" width="968" height="650" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Chaotic tangled loop path routing cleanly between the 4 stations -->
      <path d="M 120 202 C 180 315, 420 290, 560 226 C 720 155, 920 265, 760 320 C 570 385, 340 245, 190 325 C 100 372, 185 520, 495 495"
            fill="none" stroke="var(--accent)" stroke-width="4.5" stroke-dasharray="10 7" opacity="0.75"/>
      <path d="M 455 110 C 510 24, 595 26, 635 80 M 455 505 C 490 585, 555 605, 620 570"
            fill="none" stroke="var(--hairline-strong)" stroke-width="2.5" stroke-dasharray="5 5"/>

      <!-- Node 01: Top-Left -->
      <rect x="10" y="12" width="448" height="202" rx="18" fill="var(--surface-glass)" stroke="var(--hairline)"/>
      <circle cx="54" cy="60" r="28" fill="var(--ink)"/>
      <text x="54" y="68" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(k[0]['step'])}</text>
      <text x="96" y="68" font-size="26" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(k[0]['title'])}</text>
      <rect x="342" y="42" width="98" height="30" rx="7" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
      <text x="391" y="63" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(k[0]['stamp'])}</text>
      <foreignObject x="96" y="88" width="344" height="114">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:22px;line-height:1.36;color:var(--body);font-weight:500;">{esc(k[0]['note'])}</div>
      </foreignObject>

      <!-- Node 02: Top-Right -->
      <rect x="510" y="42" width="448" height="202" rx="18" fill="var(--surface-glass)" stroke="var(--hairline)"/>
      <circle cx="554" cy="90" r="28" fill="var(--accent)"/>
      <text x="554" y="98" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(k[1]['step'])}</text>
      <text x="594" y="98" font-size="25" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(k[1]['title'])}</text>
      <rect x="844" y="72" width="96" height="30" rx="7" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
      <text x="892" y="93" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(k[1]['stamp'])}</text>
      <foreignObject x="594" y="118" width="346" height="114">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:22px;line-height:1.36;color:var(--body);font-weight:500;">{esc(k[1]['note'])}</div>
      </foreignObject>

      <!-- Node 03: Bottom-Left -->
      <rect x="10" y="400" width="448" height="202" rx="18" fill="var(--surface-glass)" stroke="var(--hairline)"/>
      <circle cx="54" cy="448" r="28" fill="var(--accent)"/>
      <text x="54" y="456" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(k[2]['step'])}</text>
      <text x="96" y="456" font-size="26" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(k[2]['title'])}</text>
      <rect x="342" y="430" width="98" height="30" rx="7" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
      <text x="391" y="451" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(k[2]['stamp'])}</text>
      <foreignObject x="96" y="476" width="344" height="114">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:22px;line-height:1.36;color:var(--body);font-weight:500;">{esc(k[2]['note'])}</div>
      </foreignObject>

      <!-- Node 04: Bottom-Right -->
      <rect x="510" y="430" width="448" height="202" rx="18" fill="var(--surface-glass)" stroke="var(--hairline)"/>
      <circle cx="554" cy="478" r="28" fill="var(--ink)"/>
      <text x="554" y="486" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(k[3]['step'])}</text>
      <text x="594" y="486" font-size="26" font-weight="800" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(k[3]['title'])}</text>
      <rect x="822" y="460" width="118" height="30" rx="7" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
      <text x="881" y="481" font-size="18" font-weight="900" fill="var(--accent)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(k[3]['stamp'])}</text>
      <foreignObject x="594" y="506" width="346" height="114">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:22px;line-height:1.36;color:var(--body);font-weight:500;">{esc(k[3]['note'])}</div>
      </foreignObject>
    </svg>
    """

    body = f"""
    {_header_block(mz['eyebrow'], mz['title'])}
    <p class="mz-lead serif-accent">“{esc(mz['lead'])}”</p>
    <div class="mz-canvas">{maze_svg}</div>
    <div class="mz-bottom-line">
      <div class="mz-arrow-bar"></div>
      <div class="mz-bottom-txt">{esc(mz['bottom_contrast'])}</div>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 18px; }
    .ed-eyebrow {
      font-size: 20px; font-weight: 900; letter-spacing: 2px;
      text-transform: uppercase; color: var(--accent); margin-bottom: 6px;
    }
    .ed-title {
      font-family: "Bahnschrift", "Segoe UI", sans-serif;
      font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong);
    }
    .ed-sub {
      margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body);
    }
    .mz-lead {
      font-size: 28px;
      line-height: 1.36;
      color: var(--ink);
      border-left: 5px solid var(--accent);
      padding-left: 20px;
      margin-bottom: 14px;
    }
    .mz-canvas {
      flex: 1;
      display: flex;
      align-items: center;
    }
    .mz-bottom-line {
      border-top: 2px solid var(--green);
      padding-top: 18px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .mz-arrow-bar {
      width: 44px;
      height: 6px;
      border-radius: 3px;
      background: var(--green);
      flex-shrink: 0;
    }
    .mz-bottom-txt {
      font-size: 24px;
      font-weight: 800;
      color: var(--green);
      line-height: 1.3;
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=2, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_03_analogy(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    an = data["analogy"]
    m = data["meta"]

    def rail_col(side: Dict[str, Any], icon_name: str, accent_var: str) -> str:
        pts = "".join(
            f'<div class="an-pt"><span class="an-pt-bar" style="background:{accent_var};"></span><span>{esc(pt)}</span></div>'
            for pt in side["points"]
        )
        ex_lbl = side.get("example_label", "IN PRACTICE")
        ex_txt = side.get("example_text", "")
        ex_block = ""
        if ex_txt:
            ex_block = f"""
            <div class="an-example" style="border-left-color:{accent_var};">
              <div class="an-ex-lbl" style="color:{accent_var};">{esc(ex_lbl)}</div>
              <div class="an-ex-txt">{esc(ex_txt)}</div>
            </div>
            """
        return f"""
        <div class="an-col">
          <div class="an-tag" style="color:{accent_var};">{esc(side['tag'])}</div>
          <div class="an-emblem" style="border-color:{accent_var};color:{accent_var};">
            {svg_icon(icon_name, 52, accent_var, 1.9)}
          </div>
          <div class="display-num an-rail-name">{esc(side['name'])}</div>
          <div class="an-headline" style="color:{accent_var};">{esc(side['headline'])}</div>
          <div class="an-flow">{esc(side['flow'])}</div>
          <div class="an-pts">{pts}</div>
          {ex_block}
        </div>
        """

    body = f"""
    {_header_block(an['eyebrow'], an['title'], an['subtitle'])}
    <div class="an-split">
      {rail_col(an['left'], 'bolt', 'var(--ink)')}
      <div class="an-divider">
        <div class="an-line"></div>
        <div class="an-vs">SAME<br/>LOGIC</div>
        <div class="an-line"></div>
      </div>
      {rail_col(an['right'], 'shield', 'var(--accent)')}
    </div>
    <div class="an-footer-anchor">
      {svg_icon("bank", 24, "var(--green)", 2.1)}
      <span>{esc(an['definition_line'])}</span>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 24px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .an-split {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 84px 1fr;
      align-items: stretch;
      margin: 10px 0 22px;
    }
    .an-col {
      display: flex;
      flex-direction: column;
      padding: 10px 8px;
    }
    .an-tag {
      font-size: 19px; font-weight: 900; letter-spacing: 1.6px; margin-bottom: 16px;
    }
    .an-emblem {
      width: 100px; height: 100px; border-radius: 50%;
      border: 3px solid; display: flex; align-items: center; justify-content: center;
      margin-bottom: 18px; background: var(--surface-glass);
    }
    .an-rail-name {
      font-size: 48px; font-weight: 900; color: var(--ink-strong); line-height: 1.05;
    }
    .an-headline {
      font-size: 30px; font-weight: 800; margin: 6px 0 16px;
    }
    .an-flow {
      font-size: 21px; font-weight: 800; color: var(--ink);
      padding: 11px 0; border-top: 1.5px solid var(--hairline); border-bottom: 1.5px solid var(--hairline);
      margin-bottom: 22px;
    }
    .an-pts {
      display: flex; flex-direction: column; gap: 18px; margin-bottom: 22px;
    }
    .an-example {
      margin-top: auto;
      border-left: 4px solid;
      padding: 14px 16px;
      background: var(--surface-tint);
      border-radius: 0 12px 12px 0;
    }
    .an-ex-lbl {
      font-size: 19px; font-weight: 900; letter-spacing: 1.1px; margin-bottom: 6px;
    }
    .an-ex-txt {
      font-size: 22px; font-weight: 500; line-height: 1.38; color: var(--body);
    }
    .an-pt {
      display: flex; align-items: flex-start; gap: 14px;
      font-size: 24px; font-weight: 600; line-height: 1.32; color: var(--body);
    }
    .an-pt-bar {
      width: 18px; height: 4px; border-radius: 2px; margin-top: 14px; flex-shrink: 0;
    }
    .an-divider {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
    }
    .an-line {
      flex: 1; width: 1.5px; background: var(--hairline-strong);
    }
    .an-vs {
      width: 74px; height: 74px; border-radius: 50%;
      background: var(--accent); color: #FFFFFF;
      font-size: 19px; font-weight: 900; line-height: 1.1; text-align: center;
      display: flex; align-items: center; justify-content: center;
    }
    .an-footer-anchor {
      border-top: 2px solid var(--hairline-strong);
      padding-top: 16px;
      display: flex; align-items: center; gap: 12px;
      font-size: 21px; font-weight: 700; color: var(--green);
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=3, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_04_ecosystem(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    eco = data["ecosystem"]
    m = data["meta"]
    pls = eco["players"]

    # Triangular orbital system diagram
    orbital_svg = f"""
    <svg viewBox="0 0 968 410" width="968" height="410" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <ellipse cx="484" cy="215" rx="355" ry="152" fill="none" stroke="var(--hairline)" stroke-width="2" stroke-dasharray="7 7"/>
      <line x1="218" y1="275" x2="430" y2="122" stroke="var(--accent)" stroke-width="3.5"/>
      <line x1="538" y1="122" x2="750" y2="275" stroke="var(--green)" stroke-width="3.5"/>
      <line x1="252" y1="296" x2="716" y2="296" stroke="var(--hairline-strong)" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="484" y="328" font-size="19" font-weight="800" fill="var(--muted)" text-anchor="middle" letter-spacing="1" font-family="Segoe UI, sans-serif">NO DIRECT UNCONSENTED ACCESS</text>

      <!-- Top Hub: AA -->
      <circle cx="484" cy="108" r="82" fill="var(--accent)" stroke="var(--surface-glass)" stroke-width="5"/>
      <text x="484" y="96" font-size="38" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(pls[1]['code'])}</text>
      <text x="484" y="128" font-size="19" font-weight="700" fill="#FFF7ED" text-anchor="middle" font-family="Segoe UI, sans-serif">Consent Pipe</text>

      <!-- Left Hub: FIP -->
      <circle cx="176" cy="285" r="78" fill="var(--ink)"/>
      <text x="176" y="274" font-size="36" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(pls[0]['code'])}</text>
      <text x="176" y="304" font-size="19" font-weight="700" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Segoe UI, sans-serif">Holds Data</text>

      <!-- Right Hub: FIU -->
      <circle cx="792" cy="285" r="78" fill="var(--green)"/>
      <text x="792" y="274" font-size="36" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(pls[2]['code'])}</text>
      <text x="792" y="304" font-size="19" font-weight="700" fill="#ECFDF5" text-anchor="middle" font-family="Segoe UI, sans-serif">Uses Data</text>

      <!-- Signal labels cleanly offset away from circle perimeters -->
      <text x="272" y="156" font-size="19" font-weight="800" fill="var(--accent)" text-anchor="middle" transform="rotate(-35 272 156)" font-family="Segoe UI, sans-serif">ENCRYPTED FETCH</text>
      <text x="696" y="156" font-size="19" font-weight="800" fill="var(--green)" text-anchor="middle" transform="rotate(35 696 156)" font-family="Segoe UI, sans-serif">BLIND RELAY</text>
    </svg>
    """

    cols_html = ""
    tone_map = {"ink": "var(--ink)", "accent": "var(--accent)", "green": "var(--green)"}
    for i, p in enumerate(pls):
        col = tone_map.get(p.get("tone", "ink"), "var(--ink)")
        sep = '<div class="eco-vrule"></div>' if i > 0 else ""
        cols_html += f"""
        {sep}
        <div class="eco-col">
          <div class="eco-icon-row">{svg_icon(p['icon'], 32, col, 2.0)}</div>
          <div class="eco-code" style="color:{col};">{esc(p['code'])} · {esc(p['role'])}</div>
          <h3 class="eco-name">{esc(p['name'])}</h3>
          <p class="eco-desc">{esc(p['details'])}</p>
          <div class="eco-rule" style="border-color:{col};color:{col};">{esc(p['rule'])}</div>
        </div>
        """

    body = f"""
    {_header_block(eco['eyebrow'], eco['title'], eco['subtitle'])}
    <div class="eco-map">{orbital_svg}</div>
    <div class="eco-columns">{cols_html}</div>
    """

    extra_css = """
    .ed-head { margin-bottom: 12px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .eco-map { margin: 4px 0 14px; }
    .eco-columns {
      flex: 1;
      display: flex;
      align-items: stretch;
      border-top: 2px solid var(--hairline-strong);
      padding-top: 22px;
    }
    .eco-vrule {
      width: 1.5px;
      background: var(--hairline);
      margin: 0 20px;
    }
    .eco-col {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .eco-icon-row {
      margin-bottom: 12px;
    }
    .eco-code {
      font-size: 19px; font-weight: 900; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 8px;
    }
    .eco-name {
      font-size: 29px; font-weight: 900; color: var(--ink-strong); line-height: 1.15; margin-bottom: 14px;
    }
    .eco-desc {
      font-size: 23px; font-weight: 500; line-height: 1.44; color: var(--body); margin-bottom: 24px;
    }
    .eco-rule {
      margin-top: auto;
      border-top: 2px solid;
      padding: 14px 0 8px;
      font-size: 21px;
      font-weight: 800;
      line-height: 1.28;
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=4, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_05_scurve(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    sc = data["scurve"]
    m = data["meta"]
    st = sc["stations"]

    # Sweeping 6-station serpentine infographic highway (tracks run below station copy so lines never touch text)
    # Lane y-positions: 200, 478, 756
    coords = [
        (110, 200), (540, 200),
        (540, 478), (110, 478),
        (110, 756), (540, 756),
    ]
    colors = ["var(--accent)", "var(--ink)", "var(--accent)", "var(--ink)", "var(--green)", "var(--green)"]

    stations_svg = ""
    for i, item in enumerate(st[:6]):
        cx, lane_y = coords[i]
        col = colors[i]
        text_x = cx - 40
        top_y = lane_y - 178
        stations_svg += f"""
        <!-- Vertical drop-stem from station header down to highway dot -->
        <line x1="{cx}" y1="{lane_y - 36}" x2="{cx}" y2="{lane_y}" stroke="{col}" stroke-width="3"/>
        <circle cx="{cx}" cy="{lane_y}" r="13" fill="{col}" stroke="var(--canvas-fallback)" stroke-width="4"/>

        <!-- Step badge + elapsed timestamp -->
        <rect x="{text_x}" y="{top_y}" width="52" height="36" rx="10" fill="{col}"/>
        <text x="{text_x + 26}" y="{top_y + 25}" font-size="21" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(item['num'])}</text>
        <text x="{text_x + 64}" y="{top_y + 26}" font-size="27" font-weight="900" fill="var(--ink-strong)" font-family="Segoe UI, sans-serif">{esc(item['title'])}</text>
        <rect x="{text_x + 318}" y="{top_y + 4}" width="64" height="30" rx="8" fill="var(--surface-glass)" stroke="var(--hairline-strong)"/>
        <text x="{text_x + 350}" y="{top_y + 25}" font-size="19" font-weight="800" fill="{col}" text-anchor="middle" font-family="Consolas, monospace">{esc(item['time'])}</text>

        <foreignObject x="{text_x}" y="{top_y + 46}" width="386" height="104">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:22px;line-height:1.34;color:var(--body);font-weight:500;">{esc(item['body'])}</div>
        </foreignObject>
        """

    path_svg = f"""
    <svg viewBox="0 0 968 820" width="968" height="820" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Serpentine highway track sitting cleanly underneath each row of copy -->
      <path d="M 110 200 L 868 200 C 942 200, 942 478, 868 478 L 100 478 C 24 478, 24 756, 100 756 L 830 756"
            fill="none" stroke="var(--hairline-strong)" stroke-width="10" stroke-linecap="round"/>
      <path d="M 110 200 L 868 200 C 942 200, 942 478, 868 478 L 100 478 C 24 478, 24 756, 100 756 L 830 756"
            fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="10 10" stroke-linecap="round"/>
      <!-- Directional arrows on lanes -->
      <polygon points="342,200 324,190 324,210" fill="var(--accent)"/>
      <polygon points="312,478 330,468 330,488" fill="var(--accent)"/>
      <polygon points="342,756 324,746 324,766" fill="var(--green)"/>
      <polygon points="846,756 826,745 826,767" fill="var(--green)"/>

      {stations_svg}
    </svg>
    """

    body = f"""
    {_header_block(sc['eyebrow'], sc['title'], sc['subtitle'])}
    <div class="sc-wrap">{path_svg}</div>
    """

    extra_css = """
    .ed-head { margin-bottom: 14px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .sc-wrap {
      flex: 1;
      display: flex;
      align-items: center;
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=5, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_06_xray(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    xr = data["xray"]
    m = data["meta"]
    ph = xr["phone"]

    # Annotated Smartphone UI X-Ray SVG using foreignObject wrapping so long text never clips bezel
    phone_svg = f"""
    <svg viewBox="0 0 436 830" width="436" height="830" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Phone shell -->
      <rect x="12" y="12" width="384" height="804" rx="44" fill="#0F2342" stroke="var(--hairline-strong)" stroke-width="3"/>
      <rect x="28" y="30" width="352" height="768" rx="32" fill="#FFFDF9"/>
      <rect x="148" y="44" width="112" height="13" rx="6.5" fill="#0F2342"/>

      <!-- Screen Header -->
      <text x="50" y="94" font-size="18" font-weight="900" fill="#B83B08" letter-spacing="1.1" font-family="Segoe UI, sans-serif">{esc(ph['app'])}</text>
      <foreignObject x="50" y="102" width="304" height="58">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:21px;font-weight:900;line-height:1.18;color:#0F2342;">{esc(ph['requester'])}</div>
      </foreignObject>
      <line x1="50" y1="162" x2="358" y2="162" stroke="#E2D9C8" stroke-width="1.5"/>

      <!-- Row 1: Purpose -->
      <text x="50" y="190" font-size="18" font-weight="800" fill="#64748B" font-family="Segoe UI, sans-serif">1 · PURPOSE</text>
      <foreignObject x="50" y="198" width="292" height="54">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:19px;font-weight:700;line-height:1.25;color:#0F2342;">{esc(ph['purpose'])}</div>
      </foreignObject>
      <circle cx="370" cy="212" r="9" fill="#E8540D"/>
      <line x1="379" y1="212" x2="436" y2="212" stroke="#E8540D" stroke-width="2.5" stroke-dasharray="4 4"/>

      <!-- Row 2: Accounts -->
      <rect x="46" y="264" width="306" height="84" rx="14" fill="#F4EFE4" stroke="#D5CBB8"/>
      <text x="64" y="294" font-size="18" font-weight="800" fill="#64748B" font-family="Segoe UI, sans-serif">2 · LINKED ACCOUNT</text>
      <text x="64" y="328" font-size="20" font-weight="800" fill="#0F2342" font-family="Segoe UI, sans-serif">{esc(ph['accounts'])}</text>
      <circle cx="370" cy="306" r="9" fill="#E8540D"/>
      <line x1="379" y1="306" x2="436" y2="306" stroke="#E8540D" stroke-width="2.5" stroke-dasharray="4 4"/>

      <!-- Row 3: Date Range -->
      <text x="50" y="388" font-size="18" font-weight="800" fill="#64748B" font-family="Segoe UI, sans-serif">3 · DATE SPAN</text>
      <text x="50" y="420" font-size="19" font-weight="700" fill="#0F2342" font-family="Segoe UI, sans-serif">{esc(ph['range'])}</text>
      <circle cx="370" cy="408" r="9" fill="#E8540D"/>
      <line x1="379" y1="408" x2="436" y2="408" stroke="#E8540D" stroke-width="2.5" stroke-dasharray="4 4"/>

      <!-- Row 4: Frequency -->
      <rect x="46" y="452" width="306" height="96" rx="14" fill="#EEF8F0" stroke="#A7D7B0"/>
      <text x="64" y="482" font-size="18" font-weight="800" fill="#116924" font-family="Segoe UI, sans-serif">4 · FETCH MODE</text>
      <foreignObject x="64" y="490" width="276" height="50">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,sans-serif;font-size:19px;font-weight:800;line-height:1.22;color:#0F2342;">{esc(ph['freq'])}</div>
      </foreignObject>
      <circle cx="370" cy="500" r="9" fill="#137A2A"/>
      <line x1="379" y1="500" x2="436" y2="500" stroke="#137A2A" stroke-width="2.5" stroke-dasharray="4 4"/>

      <!-- Row 5: Expiry -->
      <text x="50" y="590" font-size="18" font-weight="800" fill="#64748B" font-family="Segoe UI, sans-serif">5 · AUTO SHUT-OFF</text>
      <text x="50" y="622" font-size="20" font-weight="800" fill="#B83B08" font-family="Segoe UI, sans-serif">{esc(ph['expiry'])}</text>
      <circle cx="370" cy="608" r="9" fill="#E8540D"/>
      <line x1="379" y1="608" x2="436" y2="608" stroke="#E8540D" stroke-width="2.5" stroke-dasharray="4 4"/>

      <!-- Action Buttons -->
      <rect x="52" y="684" width="138" height="58" rx="14" fill="#F1F5F9" stroke="#CBD5E1"/>
      <text x="121" y="720" font-size="20" font-weight="800" fill="#475569" text-anchor="middle" font-family="Segoe UI, sans-serif">Reject</text>
      <rect x="206" y="684" width="144" height="58" rx="14" fill="#137A2A"/>
      <text x="278" y="720" font-size="20" font-weight="800" fill="#FFFFFF" text-anchor="middle" font-family="Segoe UI, sans-serif">Approve</text>
    </svg>
    """

    callouts_html = ""
    for item in xr["callouts"]:
        callouts_html += f"""
        <div class="xr-item">
          <div class="xr-num">{esc(item['num'])}</div>
          <div>
            <div class="xr-title">{esc(item['title'])}</div>
            <div class="xr-body">{esc(item['body'])}</div>
          </div>
        </div>
        """

    body = f"""
    {_header_block(xr['eyebrow'], xr['title'], xr['subtitle'])}
    <div class="xr-grid">
      <div class="xr-phone">{phone_svg}</div>
      <div class="xr-notes">{callouts_html}</div>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 16px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .xr-grid {
      flex: 1;
      display: grid;
      grid-template-columns: 430px 1fr;
      gap: 24px;
      align-items: center;
    }
    .xr-notes {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 22px;
      padding: 12px 0;
    }
    .xr-item {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding-bottom: 18px;
      border-bottom: 1.5px solid var(--hairline);
    }
    .xr-item:last-child { border-bottom: none; padding-bottom: 0; }
    .xr-num {
      width: 44px; height: 44px; border-radius: 50%;
      background: var(--accent); color: #FFFFFF;
      font-family: "Bahnschrift", "Segoe UI", sans-serif;
      font-size: 23px; font-weight: 900;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .xr-title {
      font-size: 26px; font-weight: 800; color: var(--ink-strong); margin-bottom: 5px;
    }
    .xr-body {
      font-size: 22px; font-weight: 500; line-height: 1.36; color: var(--body);
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=6, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_07_crypto(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    cr = data["crypto"]
    m = data["meta"]
    frames = cr["frames"]

    def frame_visual(kind: str) -> str:
        if kind == "plain":
            return """
            <svg viewBox="0 0 180 120" width="180" height="120" xmlns="http://www.w3.org/2000/svg">
              <rect x="26" y="14" width="128" height="92" rx="10" fill="var(--surface-glass)" stroke="var(--ink)" stroke-width="2.5"/>
              <line x1="46" y1="42" x2="134" y2="42" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
              <line x1="46" y1="62" x2="120" y2="62" stroke="var(--muted)" stroke-width="3.5" stroke-linecap="round"/>
              <line x1="46" y1="80" x2="104" y2="80" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
            </svg>
            """
        if kind == "encrypt":
            return """
            <svg viewBox="0 0 180 120" width="180" height="120" xmlns="http://www.w3.org/2000/svg">
              <rect x="52" y="46" width="76" height="58" rx="12" fill="var(--accent)"/>
              <path d="M 68 46 L 68 30 A 22 22 0 0 1 112 30 L 112 46" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>
              <circle cx="90" cy="74" r="7" fill="#FFFFFF"/>
            </svg>
            """
        if kind == "cipher":
            return """
            <svg viewBox="0 0 180 120" width="180" height="120" xmlns="http://www.w3.org/2000/svg">
              <rect x="14" y="18" width="152" height="84" rx="12" fill="var(--panel-dark)" stroke="var(--accent)" stroke-width="2.5"/>
              <text x="90" y="54" font-size="18" font-weight="800" fill="var(--panel-dark-gold)" text-anchor="middle" font-family="Consolas, monospace">9F#A2X*7K</text>
              <text x="90" y="82" font-size="18" font-weight="800" fill="#94A3B8" text-anchor="middle" font-family="Consolas, monospace">04Q$M8!Z1</text>
            </svg>
            """
        return """
        <svg viewBox="0 0 180 120" width="180" height="120" xmlns="http://www.w3.org/2000/svg">
          <circle cx="62" cy="64" r="24" fill="none" stroke="var(--green)" stroke-width="6"/>
          <path d="M 84 64 L 152 64 M 128 64 L 128 84 M 146 64 L 146 78" stroke="var(--green)" stroke-width="6" stroke-linecap="round"/>
        </svg>
        """

    panels_html = ""
    for i, fr in enumerate(frames[:4]):
        panels_html += f"""
        <div class="cr-panel">
          <div class="cr-step mono">{esc(fr['num'])}</div>
          <div class="cr-art">{frame_visual(fr['visual'])}</div>
          <h3 class="cr-title">{esc(fr['title'])}</h3>
          <p class="cr-cap">{esc(fr['caption'])}</p>
        </div>
        """

    body = f"""
    {_header_block(cr['eyebrow'], cr['title'], cr['subtitle'])}
    <div class="cr-strip">
      {panels_html}
    </div>
    <div class="cr-takeaway">
      {svg_icon("shield", 28, "var(--accent)", 2.2)}
      <span>{esc(cr['takeaway'])}</span>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 24px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .cr-strip {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      gap: 0;
      border-top: 2px solid var(--hairline-strong);
      border-bottom: 2px solid var(--hairline-strong);
      margin-bottom: 20px;
    }
    .cr-panel {
      padding: 24px 28px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .cr-panel:nth-child(1), .cr-panel:nth-child(3) {
      border-right: 1.5px solid var(--hairline);
    }
    .cr-panel:nth-child(1), .cr-panel:nth-child(2) {
      border-bottom: 1.5px solid var(--hairline);
    }
    .cr-step {
      font-size: 19px; font-weight: 800; color: var(--accent); letter-spacing: 1.2px; margin-bottom: 12px;
    }
    .cr-art { margin-bottom: 14px; }
    .cr-title {
      font-size: 28px; font-weight: 900; color: var(--ink-strong); margin-bottom: 8px;
    }
    .cr-cap {
      font-size: 23px; font-weight: 500; line-height: 1.38; color: var(--body);
    }
    .cr-takeaway {
      display: flex; align-items: center; gap: 14px;
      border-left: 5px solid var(--accent);
      padding: 8px 0 8px 18px;
      font-size: 23px; font-weight: 700; line-height: 1.35; color: var(--ink);
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=7, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_08_story(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    st = data["story"]
    m = data["meta"]
    wf = st["waffle"]

    beats_html = ""
    for i, b in enumerate(st["beats"][:4]):
        sep = '<div class="st-vrule"></div>' if i > 0 else ""
        beats_html += f"""
        {sep}
        <div class="st-beat">
          <div class="st-beat-step">{esc(b['step'])}</div>
          <div class="st-beat-icon">{svg_icon(b['icon'], 34, 'var(--accent)', 2.0)}</div>
          <div class="st-beat-title">{esc(b['title'])}</div>
          <div class="st-beat-body">{esc(b['body'])}</div>
        </div>
        """

    # 168-square (14 x 12 or 21 x 8) waffle time matrix: 168 hrs = 7 days vs 1 glowing green square = 12 mins
    cols, rows = 21, 8
    sq_size = 34
    gap = 10
    cells_svg = ""
    idx = 0
    for r in range(rows):
        for c in range(cols):
            x = c * (sq_size + gap)
            y = r * (sq_size + gap)
            if idx == 0:
                fill = "var(--green)"
                stroke = "var(--ink)"
                sw = "2.5"
            else:
                fill = "var(--track-muted)"
                stroke = "none"
                sw = "0"
            cells_svg += f'<rect x="{x}" y="{y}" width="{sq_size}" height="{sq_size}" rx="6" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
            idx += 1
    waffle_w = cols * (sq_size + gap) - gap
    waffle_h = rows * (sq_size + gap) - gap
    waffle_svg = f'<svg viewBox="0 0 {waffle_w} {waffle_h}" width="{waffle_w}" height="{waffle_h}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{cells_svg}</svg>'

    body = f"""
    {_header_block(st['eyebrow'], st['title'])}
    <div class="st-persona">{esc(st['persona'])}</div>

    <div class="st-beats-row">
      {beats_html}
    </div>

    <div class="st-waffle-section">
      <div class="st-wf-head">
        <div>
          <div class="st-wf-title">{esc(wf['title'])}</div>
          <div class="st-wf-legend">
            <span><i class="dot-old"></i> {esc(wf['old_label'])} (168 hrs)</span>
            <span><i class="dot-aa"></i> {esc(wf['aa_label'])} (1st block)</span>
          </div>
        </div>
        <div class="display-num st-wf-stat">{esc(wf['highlight_stat'])}</div>
      </div>
      <div class="st-wf-grid">{waffle_svg}</div>
      <p class="st-wf-note">{esc(wf['note'])}</p>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 10px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 47px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .st-persona {
      font-size: 23px; font-weight: 700; color: var(--accent);
      padding-bottom: 14px; border-bottom: 2px solid var(--hairline-strong);
      margin-bottom: 18px;
    }
    .st-beats-row {
      display: flex;
      align-items: stretch;
      padding-bottom: 22px;
      border-bottom: 2px solid var(--hairline-strong);
      margin-bottom: 22px;
    }
    .st-vrule { width: 1.5px; background: var(--hairline); margin: 0 14px; }
    .st-beat { flex: 1; display: flex; flex-direction: column; }
    .st-beat-step { font-size: 19px; font-weight: 900; color: var(--muted); letter-spacing: 0.8px; margin-bottom: 10px; }
    .st-beat-icon { margin-bottom: 10px; }
    .st-beat-title { font-size: 25px; font-weight: 900; color: var(--ink-strong); line-height: 1.18; margin-bottom: 6px; }
    .st-beat-body { font-size: 21px; font-weight: 500; line-height: 1.35; color: var(--body); }
    .st-waffle-section { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .st-wf-head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 18px; }
    .st-wf-title { font-size: 20px; font-weight: 900; letter-spacing: 1.1px; color: var(--ink); margin-bottom: 8px; }
    .st-wf-legend { display: flex; gap: 22px; font-size: 20px; font-weight: 700; color: var(--body); }
    .st-wf-legend span { display: inline-flex; align-items: center; gap: 8px; }
    .dot-old { display: inline-block; width: 16px; height: 16px; border-radius: 4px; background: var(--track-muted); }
    .dot-aa { display: inline-block; width: 16px; height: 16px; border-radius: 4px; background: var(--green); }
    .st-wf-stat { font-size: 50px; font-weight: 900; color: var(--green); line-height: 1; }
    .st-wf-grid { margin: auto 0; }
    .st-wf-note { font-size: 21px; font-weight: 600; color: var(--muted); margin-top: 16px; }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=8, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_09_scale(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    sc = data["scale"]
    m = data["meta"]
    b0, b1 = sc["bubbles"][0], sc["bubbles"][1]

    # Economist / FT style proportional circle scale (strictly isolated columns; zero divider overlap)
    bubbles_svg = f"""
    <svg viewBox="0 0 968 342" width="968" height="342" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <!-- Left nested proportion bubbles centered at x=226 -->
      <circle cx="226" cy="146" r="134" fill="var(--surface-tint)" stroke="var(--hairline-strong)" stroke-width="2"/>
      <text x="226" y="62" font-size="36" font-weight="900" fill="var(--ink)" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b0['big'])}</text>
      <text x="226" y="90" font-size="19" font-weight="700" fill="var(--muted)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(b0['label'])}</text>

      <circle cx="226" cy="192" r="84" fill="var(--accent)"/>
      <text x="226" y="186" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Bahnschrift, Segoe UI, sans-serif">28.46 Cr+</text>
      <text x="226" y="216" font-size="19" font-weight="700" fill="#FFF7ED" text-anchor="middle" font-family="Segoe UI, sans-serif">Accounts Linked</text>
      <text x="226" y="318" font-size="21" font-weight="700" fill="var(--body)" text-anchor="middle" font-family="Segoe UI, sans-serif">{esc(b0['note'])}</text>

      <!-- Vertical divider cleanly between columns -->
      <line x1="484" y1="20" x2="484" y2="320" stroke="var(--hairline)" stroke-width="1.5"/>

      <!-- Right milestone surge starting cleanly at x=532 -->
      <text x="532" y="60" font-size="19" font-weight="800" fill="var(--muted)" letter-spacing="1.2" font-family="Segoe UI, sans-serif">CONSENTS MILESTONE</text>
      <text x="532" y="124" font-size="66" font-weight="900" fill="var(--ink-strong)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b1['big'])}</text>
      <text x="532" y="158" font-size="23" font-weight="700" fill="var(--body)" font-family="Segoe UI, sans-serif">{esc(b1['label'])}</text>

      <text x="532" y="236" font-size="56" font-weight="900" fill="var(--green)" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(b1['small'])}</text>
      <text x="532" y="272" font-size="21" font-weight="700" fill="var(--body)" font-family="Segoe UI, sans-serif">{esc(b1['note'])}</text>
    </svg>
    """

    # Horizontal Lollipop Dot Plot (FT style)
    lolli_rows = ""
    y = 26
    tone_col = {"accent": "var(--accent)", "ink": "var(--ink)", "green": "var(--green)"}
    track_x0, track_w = 365, 465
    for item in sc["lollipops"]:
        pct = float(item["pct"])
        cx = track_x0 + max(24, int(track_w * min(pct, 60.0) / 55.0))
        col = tone_col.get(item.get("tone", "ink"), "var(--ink)")
        lolli_rows += f"""
        <text x="0" y="{y + 8}" font-size="23" font-weight="700" fill="var(--ink)" font-family="Segoe UI, sans-serif">{esc(item['label'])}</text>
        <line x1="{track_x0}" y1="{y}" x2="{track_x0 + track_w}" y2="{y}" stroke="var(--hairline)" stroke-width="2" stroke-dasharray="4 5"/>
        <line x1="{track_x0}" y1="{y}" x2="{cx}" y2="{y}" stroke="{col}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="{cx}" cy="{y}" r="14" fill="{col}"/>
        <text x="{cx + 24}" y="{y + 9}" font-size="28" font-weight="900" fill="{col}" font-family="Bahnschrift, Segoe UI, sans-serif">{esc(item['display'])}</text>
        """
        y += 74
    lolli_svg = f'<svg viewBox="0 0 968 232" width="968" height="232" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{lolli_rows}</svg>'

    body = f"""
    {_header_block(sc['eyebrow'], sc['title'])}

    <div class="sc-hero">
      <div class="display-num sc-hero-num">{esc(sc['hero_num'])}</div>
      <div class="sc-hero-sub">{esc(sc['hero_sub'])}</div>
    </div>

    <div class="sc-bubbles">{bubbles_svg}</div>

    <div class="sc-lolli">
      <div class="sc-lolli-title">{esc(sc['lollipop_title'])}</div>
      {lolli_svg}
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 14px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .sc-hero {
      border-top: 3px solid var(--ink);
      border-bottom: 1.5px solid var(--hairline-strong);
      padding: 16px 0 18px;
      margin-bottom: 14px;
    }
    .sc-hero-num {
      font-size: 84px; font-weight: 900; color: var(--accent); line-height: 0.96; margin-bottom: 8px;
    }
    .sc-hero-sub {
      font-size: 23px; font-weight: 600; color: var(--body); line-height: 1.32;
    }
    .sc-bubbles {
      margin: 4px 0 12px;
      border-bottom: 1.5px solid var(--hairline-strong);
      padding-bottom: 12px;
    }
    .sc-lolli { flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .sc-lolli-title {
      font-size: 20px; font-weight: 900; letter-spacing: 1.4px; color: var(--ink); margin-bottom: 12px;
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=9, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_10_inclusion(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    inc = data["inclusion"]
    m = data["meta"]

    # 10x10 (100-dot) pictogram waffle per metric
    def dot_matrix_svg(filled: int, color_var: str) -> str:
        dots = ""
        n = 0
        for r in range(5):
            for c in range(20):
                cx = 10 + c * 20
                cy = 10 + r * 22
                fill = color_var if n < filled else "var(--track-muted)"
                dots += f'<circle cx="{cx}" cy="{cy}" r="6.5" fill="{fill}"/>'
                n += 1
        return f'<svg viewBox="0 0 400 112" width="400" height="112" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">{dots}</svg>'

    waffles_html = ""
    for i, wf in enumerate(inc["waffles"]):
        col = "var(--accent)" if wf["tone"] == "accent" else "var(--green)"
        sep = '<div class="inc-vrule"></div>' if i > 0 else ""
        waffles_html += f"""
        {sep}
        <div class="inc-wf-col">
          <div class="display-num inc-pct" style="color:{col};">{esc(wf['exact'])}</div>
          <div class="inc-wf-title">{esc(wf['title'])}</div>
          <div class="inc-wf-sub">{esc(wf['sub'])}</div>
          <div class="inc-dots">{dot_matrix_svg(int(wf['pct']), col)}</div>
          <div class="inc-dot-cap">Each dot = 1% of AA loan originations</div>
        </div>
        """

    groups_html = ""
    for i, grp in enumerate(inc["groups"]):
        groups_html += f"""
        <div class="inc-grp">
          <div class="display-num inc-grp-num">0{i + 1}</div>
          <div>
            <div class="inc-grp-name">{esc(grp['name'])}</div>
            <div class="inc-grp-desc">{esc(grp['desc'])}</div>
          </div>
        </div>
        """

    body = f"""
    {_header_block(inc['eyebrow'], inc['title'], inc['subtitle'])}

    <div class="inc-top-grid">
      {waffles_html}
    </div>

    <div class="inc-groups-block">
      <div class="inc-grp-head">{esc(inc['groups_title'])}</div>
      <div class="inc-grp-list">{groups_html}</div>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 20px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .inc-top-grid {
      display: flex;
      align-items: stretch;
      border-top: 2px solid var(--hairline-strong);
      border-bottom: 2px solid var(--hairline-strong);
      padding: 20px 0;
      margin-bottom: 20px;
    }
    .inc-vrule { width: 1.5px; background: var(--hairline); margin: 0 26px; }
    .inc-wf-col { flex: 1; display: flex; flex-direction: column; }
    .inc-pct { font-size: 68px; font-weight: 900; line-height: 0.98; margin-bottom: 6px; }
    .inc-wf-title { font-size: 27px; font-weight: 900; color: var(--ink-strong); margin-bottom: 6px; }
    .inc-wf-sub { font-size: 21px; font-weight: 500; line-height: 1.32; color: var(--body); margin-bottom: 16px; }
    .inc-dots { margin-bottom: 10px; }
    .inc-dot-cap { font-size: 19px; font-weight: 700; color: var(--muted); }
    .inc-groups-block { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
    .inc-grp-head { font-size: 20px; font-weight: 900; letter-spacing: 1.4px; color: var(--accent); margin-bottom: 10px; }
    .inc-grp-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
    .inc-grp {
      display: flex; align-items: flex-start; gap: 20px;
      border-bottom: 1.5px solid var(--hairline); padding: 14px 0;
    }
    .inc-grp:last-child { border-bottom: none; padding-bottom: 0; }
    .inc-grp-num {
      font-size: 38px; font-weight: 900; color: var(--accent); line-height: 1; min-width: 50px;
    }
    .inc-grp-name { font-size: 25px; font-weight: 800; color: var(--ink-strong); margin-bottom: 5px; }
    .inc-grp-desc { font-size: 22px; font-weight: 500; line-height: 1.35; color: var(--body); }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=10, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_11_tension(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int) -> str:
    tn = data["tension"]
    m = data["meta"]

    left_rows = "".join(
        f"""
        <div class="tn-item tn-item-l">
          <div class="tn-title" style="color:var(--green);">{esc(it['title'])}</div>
          <div class="tn-body">{esc(it['body'])}</div>
        </div>
        """
        for it in tn["left_items"]
    )
    right_rows = "".join(
        f"""
        <div class="tn-item tn-item-r">
          <div class="tn-title" style="color:var(--accent);">{esc(it['title'])}</div>
          <div class="tn-body">{esc(it['body'])}</div>
        </div>
        """
        for it in tn["right_items"]
    )

    balance_svg = """
    <svg viewBox="0 0 968 126" width="968" height="126" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;">
      <line x1="80" y1="62" x2="888" y2="62" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
      <polygon points="484,22 456,96 512,96" fill="var(--ink)"/>
      <circle cx="80" cy="62" r="22" fill="var(--green)"/>
      <circle cx="888" cy="62" r="22" fill="var(--accent)"/>
      <text x="120" y="42" font-size="21" font-weight="900" fill="var(--green)" font-family="Segoe UI, sans-serif">SHIELD: LAW &amp; CRYPTO</text>
      <text x="848" y="42" font-size="21" font-weight="900" fill="var(--accent)" text-anchor="end" font-family="Segoe UI, sans-serif">RADAR: USER &amp; MARKET LIMITS</text>
    </svg>
    """

    body = f"""
    {_header_block(tn['eyebrow'], tn['title'], tn['subtitle'])}
    <div class="tn-scale">{balance_svg}</div>
    <div class="tn-split">
      <div class="tn-col">
        <div class="tn-col-head" style="border-color:var(--green);color:var(--green);">{esc(tn['left_head'])}</div>
        <div class="tn-list">{left_rows}</div>
      </div>
      <div class="tn-spine"></div>
      <div class="tn-col">
        <div class="tn-col-head" style="border-color:var(--accent);color:var(--accent);">{esc(tn['right_head'])}</div>
        <div class="tn-list">{right_rows}</div>
      </div>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 10px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 24px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .tn-scale { margin: 6px 0 10px; }
    .tn-split {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 2px 1fr;
      gap: 24px;
      align-items: stretch;
    }
    .tn-spine {
      background: linear-gradient(180deg, var(--ink) 0%, var(--hairline) 100%);
    }
    .tn-col {
      display: flex;
      flex-direction: column;
    }
    .tn-col-head {
      font-size: 21px; font-weight: 900; letter-spacing: 1.3px;
      padding-bottom: 12px; border-bottom: 3px solid; margin-bottom: 14px;
    }
    .tn-list {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0;
    }
    .tn-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 10px 0;
      border-bottom: 1.5px solid var(--hairline);
    }
    .tn-item:last-child { border-bottom: none; padding-bottom: 0; }
    .tn-title { font-size: 25px; font-weight: 900; margin-bottom: 6px; }
    .tn-body { font-size: 22px; font-weight: 500; line-height: 1.36; color: var(--body); }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=11, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def render_slide_12_closing(data: Dict[str, Any], bg_uri: Optional[str], tokens: Dict[str, Any], handle: str, total: int, slide_num: int) -> str:
    cl = data["closing"]
    m = data["meta"]

    tickets_html = ""
    for i, tk in enumerate(cl["tickets"][:3]):
        sep = '<div class="tk-tear"></div>' if i > 0 else ""
        tip_html = f'<div class="tk-tip">{esc(tk["tip"])}</div>' if tk.get("tip") else ""
        tickets_html += f"""
        {sep}
        <div class="tk-col">
          <div class="tk-tag">{esc(tk['tag'])}</div>
          <div class="display-num tk-num">{esc(tk['num'])}</div>
          <h3 class="tk-title">{esc(tk['title'])}</h3>
          <p class="tk-body">{esc(tk['body'])}</p>
          {tip_html}
        </div>
        """

    sources_html = "".join(f'<li>{esc(s)}</li>' for s in cl["sources"])

    body = f"""
    {_header_block(cl['eyebrow'], cl['title'])}
    <p class="cl-takeaway serif-accent">“{esc(cl['takeaway'])}”</p>

    <div class="tk-strip">
      {tickets_html}
    </div>

    <div class="cl-sources">
      <div class="cl-src-head">{esc(cl['sources_title'])}</div>
      <ul class="cl-src-list">{sources_html}</ul>
    </div>

    <div class="cl-cta">
      {svg_icon("bookmark", 24, "var(--accent)", 2.2)}
      <span>{esc(cl['cta'])}</span>
    </div>
    """

    extra_css = """
    .ed-head { margin-bottom: 12px; }
    .ed-eyebrow { font-size: 20px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 48px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .cl-takeaway {
      font-size: 28px; line-height: 1.36; color: var(--ink);
      border-left: 5px solid var(--accent);
      padding-left: 20px;
      margin-bottom: 24px;
    }
    .tk-strip {
      flex: 1;
      display: flex;
      align-items: stretch;
      border-top: 2.5px dashed var(--hairline-strong);
      border-bottom: 2.5px dashed var(--hairline-strong);
      padding: 24px 0;
      margin-bottom: 22px;
    }
    .tk-tear {
      width: 0;
      border-left: 2.5px dashed var(--hairline-strong);
      margin: 0 22px;
    }
    .tk-col { flex: 1; display: flex; flex-direction: column; }
    .tk-tag { font-size: 19px; font-weight: 900; letter-spacing: 1.5px; color: var(--accent); margin-bottom: 8px; }
    .tk-num { font-size: 68px; font-weight: 900; color: var(--ink); line-height: 0.95; margin-bottom: 14px; }
    .tk-title { font-size: 27px; font-weight: 900; color: var(--ink-strong); line-height: 1.18; margin-bottom: 10px; }
    .tk-body { font-size: 23px; font-weight: 500; line-height: 1.4; color: var(--body); margin-bottom: 18px; }
    .tk-tip {
      margin-top: auto;
      border-top: 2px solid var(--accent);
      padding-top: 12px;
      font-size: 21px;
      font-weight: 800;
      color: var(--accent);
    }
    .cl-sources { margin-bottom: 18px; }
    .cl-src-head { font-size: 19px; font-weight: 900; letter-spacing: 1.4px; color: var(--muted); margin-bottom: 10px; }
    .cl-src-list {
      list-style: none; display: flex; flex-direction: column; gap: 6px;
      font-size: 21px; font-weight: 600; color: var(--body);
    }
    .cl-cta {
      display: flex; align-items: center; gap: 12px;
      font-size: 23px; font-weight: 800; color: var(--accent);
      max-width: 620px; /* Keep bottom-right watermark zone completely clear */
    }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=slide_num, total_slides=total,
        body_html=body, footer_text=m["closing_footer_text"], extra_css=extra_css,
    )


def render_extra_deep_slide(
    slide_spec: Dict[str, Any],
    data: Dict[str, Any],
    bg_uri: Optional[str],
    tokens: Dict[str, Any],
    handle: str,
    slide_num: int,
    total: int,
) -> str:
    """Optional dynamic deep-dive slide allowing 13-20 slide Explainer decks via JSON."""
    m = data["meta"]
    points = slide_spec.get("points", [])
    rows_html = ""
    for i, pt in enumerate(points):
        rows_html += f"""
        <div class="ex-row">
          <div class="display-num ex-num">0{i + 1}</div>
          <div>
            <div class="ex-title">{esc(pt.get('title', ''))}</div>
            <div class="ex-body">{esc(pt.get('body', ''))}</div>
          </div>
        </div>
        """
    body = f"""
    {_header_block(slide_spec.get('eyebrow', 'DEEP DIVE'), slide_spec.get('title', ''), slide_spec.get('subtitle', ''))}
    <div class="ex-list">{rows_html}</div>
    """
    extra_css = """
    .ed-head { margin-bottom: 24px; }
    .ed-eyebrow { font-size: 18px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 6px; }
    .ed-title { font-family: "Bahnschrift", "Segoe UI", sans-serif; font-size: 46px; font-weight: 900; line-height: 1.08; color: var(--ink-strong); }
    .ed-sub { margin-top: 8px; font-size: 22px; font-weight: 500; line-height: 1.36; color: var(--body); }
    .ex-list { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; }
    .ex-row {
      display: flex; align-items: flex-start; gap: 22px;
      border-top: 1.5px solid var(--hairline); padding: 22px 0;
    }
    .ex-num { font-size: 42px; font-weight: 900; color: var(--accent); line-height: 1; min-width: 56px; }
    .ex-title { font-size: 26px; font-weight: 800; color: var(--ink-strong); margin-bottom: 6px; }
    .ex-body { font-size: 21px; font-weight: 500; line-height: 1.38; color: var(--body); }
    """
    return wrap_slide_html(
        bg_data_uri=bg_uri, tokens=tokens, ig_handle=handle,
        section_label=m["mode_label"], slide_num=slide_num, total_slides=total,
        body_html=body, footer_text=m["footer_text"], extra_css=extra_css,
    )


def build_explainer_slides(
    data: Dict[str, Any],
    *,
    cover_bg_uri: Optional[str],
    slide_bg_uri: Optional[str],
    cover_tokens: Dict[str, Any],
    slide_tokens: Dict[str, Any],
    handle: str,
) -> List[str]:
    """Assemble 10-to-20 slides for Explainer mode (12 core slides + optional extra_slides)."""
    extra_specs = list(data.get("extra_slides") or [])
    total = 12 + len(extra_specs)
    if total < MIN_CAROUSEL_SLIDES or total > MAX_CAROUSEL_SLIDES:
        raise ValueError(
            f"Explainer carousel must have {MIN_CAROUSEL_SLIDES}..{MAX_CAROUSEL_SLIDES} slides; got {total}."
        )

    slides = [
        render_slide_01_cover(data, cover_bg_uri, cover_tokens, handle, total),
        render_slide_02_maze(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_03_analogy(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_04_ecosystem(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_05_scurve(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_06_xray(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_07_crypto(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_08_story(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_09_scale(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_10_inclusion(data, slide_bg_uri, slide_tokens, handle, total),
        render_slide_11_tension(data, slide_bg_uri, slide_tokens, handle, total),
    ]
    for idx, spec in enumerate(extra_specs, start=12):
        slides.append(render_extra_deep_slide(spec, data, slide_bg_uri, slide_tokens, handle, idx, total))
    slides.append(render_slide_12_closing(data, slide_bg_uri, slide_tokens, handle, total, total))
    return slides


def parse_args() -> argparse.Namespace:
    repo_root = find_repo_root()
    parser = argparse.ArgumentParser(description="Build a 10-20 slide Explainer Instagram carousel PPTX.")
    parser.add_argument("--data", type=str, default="", help="Path to JSON topic payload")
    parser.add_argument(
        "--out",
        type=str,
        default=str(repo_root / "templates" / "modes" / "pptx" / "01_Explainer_Template.pptx"),
        help="Output .pptx file path",
    )
    parser.add_argument(
        "--preview-dir",
        type=str,
        default=str(repo_root / "templates" / "modes" / "previews" / "01_explainer"),
        help="Output folder for 1080x1350 slide PNGs",
    )
    parser.add_argument(
        "--bg",
        type=str,
        default="",
        help="Dynamic background for slides: path to PNG/JPG, #hex solid color, or 'none' (defaults to brand_slide_bg.png)",
    )
    parser.add_argument(
        "--cover-bg",
        type=str,
        default="",
        help="Optional separate cover background path/#hex (defaults to --bg)",
    )
    parser.add_argument(
        "--theme",
        choices=["auto", "light", "dark"],
        default="",
        help="Override ink/palette polarity (default: auto-detected from background luminance)",
    )
    parser.add_argument("--dump-schema", type=str, default="", help="Export JSON input template and exit")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if args.dump_schema:
        schema_path = Path(args.dump_schema).resolve()
        schema_path.parent.mkdir(parents=True, exist_ok=True)
        schema_path.write_text(json.dumps(DEFAULT_TEMPLATE_DATA, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote Explainer JSON schema template: {schema_path}")
        return

    repo_root = find_repo_root()
    data = json.loads(Path(args.data).read_text(encoding="utf-8")) if args.data else DEFAULT_TEMPLATE_DATA
    bg_cfg = data.get("background") or {}

    slide_bg_arg = args.bg or bg_cfg.get("slide_bg") or None
    cover_bg_arg = args.cover_bg or bg_cfg.get("cover_bg") or slide_bg_arg
    theme_mode = args.theme or bg_cfg.get("theme") or "auto"

    slide_bg_path = resolve_brand_background(repo_root, slide_bg_arg)
    cover_bg_path = resolve_brand_background(repo_root, cover_bg_arg)

    slide_bg_color = slide_bg_arg if (slide_bg_arg and slide_bg_arg.startswith("#")) else None
    cover_bg_color = cover_bg_arg if (cover_bg_arg and cover_bg_arg.startswith("#")) else None

    slide_tokens = build_theme_tokens(slide_bg_path, slide_bg_color, theme_mode)
    cover_tokens = build_theme_tokens(cover_bg_path, cover_bg_color, theme_mode)

    slide_bg_uri = encode_image_data_uri(slide_bg_path) if slide_bg_path else None
    cover_bg_uri = encode_image_data_uri(cover_bg_path) if cover_bg_path else None
    handle = resolve_instagram_handle(repo_root)

    slides = build_explainer_slides(
        data,
        cover_bg_uri=cover_bg_uri,
        slide_bg_uri=slide_bg_uri,
        cover_tokens=cover_tokens,
        slide_tokens=slide_tokens,
        handle=handle,
    )
    report = build_deck(
        slide_builders=slides,
        out_pptx=Path(args.out).resolve(),
        preview_dir=Path(args.preview_dir).resolve(),
        repo_root=repo_root,
    )
    print(f"Slide BG: {slide_bg_path or slide_bg_color or 'default'}")
    print(f"Cover BG: {cover_bg_path or cover_bg_color or 'default'}")
    print(f"Theme polarity: slide={'dark' if slide_tokens['is_dark'] else 'light'}, cover={'dark' if cover_tokens['is_dark'] else 'light'}")
    print(f"Instagram handle: {handle}")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
