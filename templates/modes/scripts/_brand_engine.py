"""Dynamic background, adaptive theme, rendering, and PPTX engine for Instagram carousels.

Features:
  - Dynamic background switching (--bg, --cover-bg, JSON config, or solid hex)
  - Automatic luminance detection (adapts light/dark typography, accents, hairlines, and footer)
  - Dynamic INSTAGRAM_USERNAME resolution from apps/api/.env
  - Strict 10-to-20 slide carousel enforcement + Playwright overflow guard
  - Packages 10in x 12.5in (1080x1350) PPTX verified via SlideService, WatermarkRemoverEngine, ImageOptimizer
"""

from __future__ import annotations

import argparse
import base64
import html
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple

import numpy as np
from dotenv import dotenv_values
from PIL import Image
from pptx import Presentation
from pptx.util import Inches

CANVAS_WIDTH = 1080
CANVAS_HEIGHT = 1350
SLIDE_WIDTH_IN = 10.0
SLIDE_HEIGHT_IN = 12.5
MIN_CAROUSEL_SLIDES = 10
MAX_CAROUSEL_SLIDES = 20


def find_repo_root(start: Optional[Path] = None) -> Path:
    """Locate the content-creation repository root."""
    cur = (start or Path(__file__)).resolve()
    for parent in [cur, *cur.parents]:
        if (parent / "apps" / "api").is_dir() and (parent / ".agents").is_dir():
            return parent
    raise FileNotFoundError("Could not locate content-creation repository root.")


def resolve_instagram_handle(repo_root: Path) -> str:
    """Read INSTAGRAM_USERNAME dynamically from environment or apps/api/.env."""
    username = os.getenv("INSTAGRAM_USERNAME", "").strip()
    if not username:
        env_path = repo_root / "apps" / "api" / ".env"
        if env_path.is_file():
            env_vals = dotenv_values(env_path)
            username = (env_vals.get("INSTAGRAM_USERNAME") or "").strip()
    if not username:
        return "@brand.handle"
    return username if username.startswith("@") else f"@{username}"


def resolve_brand_background(repo_root: Path, explicit_bg: Optional[str] = None) -> Optional[Path]:
    """Resolve background image path, or return None if explicit solid color / 'none' requested."""
    if explicit_bg:
        val = explicit_bg.strip()
        if val.lower() == "none" or val.startswith("#"):
            return None
        p = Path(val)
        if not p.is_absolute():
            p = (Path.cwd() / p).resolve()
        if not p.is_file():
            raise FileNotFoundError(f"Specified background image not found: {explicit_bg}")
        return p

    candidates: List[Path] = []
    if os.getenv("BRAND_BG_PATH"):
        candidates.append(Path(os.environ["BRAND_BG_PATH"]))
    ppt_master_dir = Path(os.getenv("PPT_MASTER_DIR", str(repo_root.parent / "ppt-master")))
    candidates.extend([
        ppt_master_dir / "templates" / "local" / "brands" / "default" / "brand_slide_bg.png",
        repo_root / "templates" / "modes" / "assets" / "brand_slide_bg.png",
    ])
    for cand in candidates:
        if cand.is_file():
            return cand.resolve()
    searched = ", ".join(str(c) for c in candidates)
    raise FileNotFoundError(f"Could not find default brand_slide_bg.png. Checked: {searched}")


def encode_image_data_uri(image_path: Path) -> str:
    """Encode PNG/JPEG/WEBP asset as base64 data URI."""
    raw = image_path.read_bytes()
    b64 = base64.b64encode(raw).decode("ascii")
    ext = image_path.suffix.lower().lstrip(".") or "png"
    mime = "image/jpeg" if ext in {"jpg", "jpeg"} else f"image/{ext}"
    return f"data:{mime};base64,{b64}"


def _hex_luma(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def build_theme_tokens(
    bg_path: Optional[Path] = None,
    bg_color: Optional[str] = None,
    theme_mode: str = "auto",
) -> Dict[str, Any]:
    """Analyze background luminance and return an adaptive color/style token dict."""
    canvas_luma = 240.0
    top_luma = 240.0
    footer_luma = 30.0
    has_dark_footer_band = False

    if bg_path is not None and bg_path.is_file():
        with Image.open(bg_path) as im:
            rgb = im.convert("RGB").resize((270, 338), Image.Resampling.BILINEAR)
            arr = np.asarray(rgb, dtype=np.float32)
            luma_map = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
            top_luma = float(np.median(luma_map[:28, :]))
            canvas_luma = float(np.median(luma_map[35:305, 15:255]))
            footer_luma = float(np.median(luma_map[322:, 40:230]))
            has_dark_footer_band = footer_luma < 115.0 and canvas_luma >= 140.0
    elif bg_color and bg_color.startswith("#"):
        canvas_luma = top_luma = footer_luma = _hex_luma(bg_color)

    if theme_mode == "light":
        is_dark = False
    elif theme_mode == "dark":
        is_dark = True
    else:
        is_dark = canvas_luma < 140.0

    footer_is_dark = (footer_luma < 130.0) if theme_mode == "auto" else is_dark

    if not is_dark:
        tokens = {
            "is_dark": False,
            "canvas_fallback": bg_color or "#FAF5EB",
            "ink": "#0F2342",
            "ink_strong": "#09172E",
            "body": "#243247",
            "muted": "#526277",
            "accent": "#D9480F",
            "accent_vivid": "#E8540D",
            "accent_soft": "rgba(232, 84, 13, 0.11)",
            "accent_border": "rgba(217, 72, 15, 0.35)",
            "green": "#116924",
            "green_vivid": "#137A2A",
            "green_soft": "rgba(19, 122, 42, 0.11)",
            "green_border": "rgba(19, 122, 42, 0.35)",
            "teal": "#0E6B74",
            "gold": "#C27D12",
            "panel_dark": "#0F2342",
            "panel_dark_ink": "#FFFFFF",
            "panel_dark_gold": "#F5D08A",
            "surface_glass": "rgba(255, 253, 249, 0.78)",
            "surface_tint": "rgba(15, 35, 66, 0.045)",
            "hairline": "rgba(15, 35, 66, 0.16)",
            "hairline_strong": "rgba(15, 35, 66, 0.30)",
            "track_muted": "#E6DEC9",
            "top_ink": "#0F2342" if top_luma >= 140 else "#FAF5EB",
            "top_muted": "#526277" if top_luma >= 140 else "#CBD5E1",
            "footer_ink": "#FAF5EB" if footer_is_dark else "#0F2342",
            "has_dark_footer_band": has_dark_footer_band,
        }
    else:
        tokens = {
            "is_dark": True,
            "canvas_fallback": bg_color or "#0B192E",
            "ink": "#FFFFFF",
            "ink_strong": "#FFFFFF",
            "body": "#E2E8F0",
            "muted": "#A3B4CC",
            "accent": "#FF8547",
            "accent_vivid": "#FF742E",
            "accent_soft": "rgba(255, 133, 71, 0.16)",
            "accent_border": "rgba(255, 133, 71, 0.45)",
            "green": "#4ADE80",
            "green_vivid": "#22C55E",
            "green_soft": "rgba(74, 222, 128, 0.14)",
            "green_border": "rgba(74, 222, 128, 0.42)",
            "teal": "#38BDF8",
            "gold": "#F5D08A",
            "panel_dark": "rgba(255, 255, 255, 0.09)",
            "panel_dark_ink": "#FFFFFF",
            "panel_dark_gold": "#F5D08A",
            "surface_glass": "rgba(15, 35, 66, 0.56)",
            "surface_tint": "rgba(255, 255, 255, 0.06)",
            "hairline": "rgba(245, 208, 138, 0.24)",
            "hairline_strong": "rgba(245, 208, 138, 0.45)",
            "track_muted": "rgba(255, 255, 255, 0.14)",
            "top_ink": "#FAF5EB" if top_luma < 140 else "#0F2342",
            "top_muted": "#CBD5E1" if top_luma < 140 else "#475569",
            "footer_ink": "#FAF5EB" if footer_is_dark else "#0F2342",
            "has_dark_footer_band": has_dark_footer_band,
        }
    return tokens


def esc(text: Any) -> str:
    """HTML-escape dynamic strings safely."""
    return html.escape(str(text or ""), quote=True)


# Crisp editorial SVG icons
_ICON_PATHS: Dict[str, str] = {
    "shield": '<path d="M12 2.5l7.5 3.2v5.8c0 5-3.2 8.7-7.5 10-4.3-1.3-7.5-5-7.5-10V5.7L12 2.5z"/><path d="M9.2 12.1l2 2 3.8-4"/>',
    "lock": '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    "unlock": '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 017.6-1.6"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    "bank": '<path d="M3 9.5L12 4l9 5.5H3z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 19.5h18"/>',
    "bolt": '<path d="M13.5 2.5L5.5 13h6l-1.5 8.5L18.5 11h-6l1-8.5z"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
    "doc": '<path d="M7 3h7l5 5v12.5a1.5 1.5 0 01-1.5 1.5h-10A1.5 1.5 0 016 20.5v-16A1.5 1.5 0 017.5 3z"/><path d="M14 3v5h5M9 12.5h6M9 16h4"/>',
    "alert": '<path d="M12 3.5L21 19.5H3L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.3l2.3 2.3 4.8-5"/>',
    "key": '<circle cx="8" cy="14" r="4"/><path d="M11 11.2L19.5 3M16.5 6l2.5 2.5M14.2 8.2l2 2"/>',
    "user": '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 19.5c.8-3.5 3.6-5.3 7.2-5.3s6.4 1.8 7.2 5.3"/>',
    "users": '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-2.9 2.7-4.5 5.5-4.5s4.9 1.6 5.5 4.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.8c2 .3 3.8 1.6 4.4 4.2"/>',
    "chart": '<path d="M4 19.5h16"/><rect x="6" y="12" width="3" height="5.5" rx="0.8"/><rect x="10.8" y="8" width="3" height="9.5" rx="0.8"/><rect x="15.6" y="4.5" width="3" height="13" rx="0.8"/>',
    "phone": '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 5.5h3M12 18.2h.01"/>',
    "eye_off": '<path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 002.8 2.8"/><path d="M9.4 5.2A9.8 9.8 0 0112 4.8c5.2 0 8.8 4.4 9.6 7.2a11 11 0 01-3.2 4.5M6.3 7.4A11.3 11.3 0 002.4 12c.8 2.8 4.4 7.2 9.6 7.2 1.4 0 2.7-.3 3.8-.8"/>',
    "sliders": '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/>',
    "arrow_right": '<path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5"/>',
    "bookmark": '<path d="M6.5 3.5h11a1 1 0 011 1v16l-6.5-4-6.5 4v-16a1 1 0 011-1z"/>',
    "spark": '<path d="M12 2.8l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4z"/>',
    "shop": '<path d="M4 9l1.4-4.5h13.2L20 9M4 9h16v1.8a2.7 2.7 0 01-5.4 0A2.7 2.7 0 019.3 10.8 2.7 2.7 0 014 10.8V9z"/><path d="M5.5 13v7h13v-7"/>',
    "scale": '<path d="M12 3v18M7 21h10M4 7h16M6 7l-2.5 6a3 3 0 005 0L6 7zM18 7l-2.5 6a3 3 0 005 0L18 7z"/>',
    "rocket": '<path d="M14 3c3.5 0 7 3.5 7 7-3.5 4-7 7-11 7l-4-4c0-4 3-7.5 8-10z"/><path d="M9 17l-3 4M15 9a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/>',
    "cpu": '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    "satellite": '<path d="M13 7l-6 6 4 4 6-6-4-4z"/><path d="M15 9l4-4M5 19l4-4M17 15l3 3-2 2-3-3M6 9L3 6l2-2 3 3M4 4a9 9 0 0016 16"/>',
    "truck": '<rect x="2" y="7" width="12" height="9" rx="1.5"/><path d="M14 10h4.5l3 3.2V16H14v-6z"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
    "rupee": '<path d="M6 4h12M6 9h12M9 4c3 0 5 1.8 5 5s-2 5-6 5l7 6"/>',
    "leaf": '<path d="M5 19C5 11 11 5 19 4c0 8-6 14-14 15z"/><path d="M5 19l7-7"/>',
    "layers": '<path d="M12 3.5L3.5 8l8.5 4.5L20.5 8 12 3.5z"/><path d="M3.5 12.2l8.5 4.5 8.5-4.5"/><path d="M3.5 16.4l8.5 4.5 8.5-4.5"/>',
    "target": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    "compass": '<circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/>',
    "book": '<path d="M4 5.5A2.5 2.5 0 016.5 3H12v17H6.5A2.5 2.5 0 004 22V5.5zM20 5.5A2.5 2.5 0 0017.5 3H12v17h5.5a2.5 2.5 0 012.5 2V5.5z"/>',
    "award": '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-2.5 5 2.5-1.5-7"/>',
    "calendar": '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    "building": '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><path d="M8.5 8h2M13.5 8h2M8.5 12h2M13.5 12h2M10 20.5V16h4v4.5"/>',
    "help": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 015 .8c0 1.8-2.5 2.2-2.5 3.7"/><circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none"/>',
    "activity": '<path d="M2.5 12h4l2.5-6 4 12 3-6h5.5"/>',
    "wrench": '<path d="M14.7 6.3a4.5 4.5 0 00-5.8 5.8L4 17l3 3 4.9-4.9a4.5 4.5 0 005.8-5.8l-2.6 2.6-2.2-2.2 1.8-3.4z"/>',
    "percent": '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.8" cy="6.8" r="2.2"/><circle cx="17.2" cy="17.2" r="2.2"/>',
}


def svg_icon(name: str, size: int = 28, color: str = "currentColor", stroke_width: float = 2.0) -> str:
    """Return crisp inline SVG vector icon."""
    body = _ICON_PATHS.get(name, _ICON_PATHS["spark"])
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
        f'stroke="{color}" stroke-width="{stroke_width}" stroke-linecap="round" '
        f'stroke-linejoin="round" style="flex-shrink:0;display:block;">{body}</svg>'
    )


def _css_variables(tokens: Dict[str, Any]) -> str:
    return f"""
    :root {{
      --canvas-fallback: {tokens['canvas_fallback']};
      --ink: {tokens['ink']};
      --ink-strong: {tokens['ink_strong']};
      --body: {tokens['body']};
      --muted: {tokens['muted']};
      --accent: {tokens['accent']};
      --accent-vivid: {tokens['accent_vivid']};
      --accent-soft: {tokens['accent_soft']};
      --accent-border: {tokens['accent_border']};
      --green: {tokens['green']};
      --green-vivid: {tokens['green_vivid']};
      --green-soft: {tokens['green_soft']};
      --green-border: {tokens['green_border']};
      --teal: {tokens['teal']};
      --gold: {tokens['gold']};
      --panel-dark: {tokens['panel_dark']};
      --panel-dark-ink: {tokens['panel_dark_ink']};
      --panel-dark-gold: {tokens['panel_dark_gold']};
      --surface-glass: {tokens['surface_glass']};
      --surface-tint: {tokens['surface_tint']};
      --hairline: {tokens['hairline']};
      --hairline-strong: {tokens['hairline_strong']};
      --track-muted: {tokens['track_muted']};
      --top-ink: {tokens['top_ink']};
      --top-muted: {tokens['top_muted']};
      --footer-ink: {tokens['footer_ink']};
    }}
    """


def base_styles(tokens: Dict[str, Any]) -> str:
    """Core editorial infographic typography and open-canvas grid rules."""
    return _css_variables(tokens) + """
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1350px;
      overflow: hidden;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      color: var(--body);
      background: var(--canvas-fallback);
      -webkit-font-smoothing: antialiased;
    }
    .slide {
      position: relative;
      width: 1080px;
      height: 1350px;
      overflow: hidden;
      background: var(--canvas-fallback);
    }
    .bg-layer {
      position: absolute;
      inset: 0;
      width: 1080px;
      height: 1350px;
      object-fit: cover;
      z-index: 0;
      pointer-events: none;
    }

    /* Editorial magazine top folio: minimalist, clean, non-boxy */
    .folio-top {
      position: absolute;
      top: 28px;
      left: 56px;
      right: 56px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.5px solid var(--hairline);
      padding-bottom: 10px;
      z-index: 5;
    }
    .folio-left {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 1.4px;
      text-transform: uppercase;
      color: var(--top-ink);
    }
    .folio-tag {
      color: var(--accent);
      font-weight: 900;
    }
    .folio-sep {
      opacity: 0.35;
    }
    .folio-right {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 20px;
      font-weight: 700;
      color: var(--top-muted);
      letter-spacing: 0.4px;
    }
    .folio-num {
      font-family: "Bahnschrift", "Segoe UI", sans-serif;
      font-size: 22px;
      font-weight: 800;
      color: var(--top-ink);
      letter-spacing: 0.8px;
    }

    .safe-stage {
      position: absolute;
      top: 90px;
      left: 56px;
      right: 56px;
      bottom: 118px; /* ends at y=1232, keeping bottom-right x=680..1080, y=1230..1350 clear */
      display: flex;
      flex-direction: column;
      z-index: 4;
    }

    .serif-accent {
      font-family: Georgia, "Times New Roman", serif;
      font-style: italic;
    }
    .display-num {
      font-family: "Bahnschrift", "Segoe UI", sans-serif;
      letter-spacing: -0.6px;
    }
    .mono {
      font-family: Consolas, monospace;
    }

    /* Footer sits centered inside y=1294..1346 (away from bottom-right watermark ROI x>=860) */
    .folio-footer {
      position: absolute;
      left: 220px;
      right: 220px;
      top: 1296px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 5;
      pointer-events: none;
    }
    .folio-footer-text {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 2.2px;
      text-transform: uppercase;
      color: var(--footer-ink);
      white-space: nowrap;
    }
    """


def wrap_slide_html(
    *,
    bg_data_uri: Optional[str],
    tokens: Dict[str, Any],
    ig_handle: str,
    section_label: str,
    slide_num: int,
    total_slides: int,
    body_html: str,
    footer_text: str,
    extra_css: str = "",
    hide_top_folio: bool = False,
) -> str:
    """Wrap slide HTML with dynamic background, adaptive CSS variables, and editorial folio."""
    bg_tag = f'<img class="bg-layer" src="{bg_data_uri}" alt="" />' if bg_data_uri else ""
    counter = f"{slide_num:02d} / {total_slides:02d}"
    folio_html = ""
    if not hide_top_folio:
        folio_html = f"""
        <header class="folio-top">
          <div class="folio-left">
            <span class="folio-tag">{esc(section_label)}</span>
            <span class="folio-sep">/</span>
            <span>{esc(ig_handle)}</span>
          </div>
          <div class="folio-right">
            <span class="folio-num">{esc(counter)}</span>
          </div>
        </header>
        """

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    {base_styles(tokens)}
    {extra_css}
  </style>
</head>
<body>
  <div class="slide" data-slide="{slide_num}">
    {bg_tag}
    {folio_html}
    <main class="safe-stage" style="{'top:54px;' if hide_top_folio else ''}">
      {body_html}
    </main>
    <footer class="folio-footer">
      <span class="folio-footer-text">{esc(footer_text)}</span>
    </footer>
  </div>
</body>
</html>"""


def render_html_slides_to_pngs(
    slide_htmls: Sequence[str],
    preview_dir: Path,
) -> List[Path]:
    """Render 1080x1350 HTML/SVG slides to PNG and check zero layout overflow."""
    from playwright.sync_api import sync_playwright

    preview_dir.mkdir(parents=True, exist_ok=True)
    for stale in preview_dir.glob("slide_*.png"):
        stale.unlink()

    rendered: List[Path] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(
            viewport={"width": CANVAS_WIDTH, "height": CANVAS_HEIGHT},
            device_scale_factor=1,
        )
        for idx, html_doc in enumerate(slide_htmls, start=1):
            page.set_content(html_doc, wait_until="load")
            audit = page.evaluate(
                """() => {
                  const stage = document.querySelector('.safe-stage');
                  const overflowY = stage ? (stage.scrollHeight - stage.clientHeight) : 0;
                  const overflowX = stage ? (stage.scrollWidth - stage.clientWidth) : 0;
                  return { overflowY, overflowX };
                }"""
            )
            if audit["overflowY"] > 2 or audit["overflowX"] > 2:
                raise RuntimeError(
                    f"Slide {idx} overflow detected: overflowY={audit['overflowY']}px, "
                    f"overflowX={audit['overflowX']}px. Adjust copy length or spacing."
                )
            out_png = preview_dir / f"slide_{idx:02d}.png"
            page.screenshot(path=str(out_png), type="png")
            rendered.append(out_png)
        browser.close()
    return rendered


def package_pngs_to_pptx(
    png_paths: Sequence[Path],
    out_pptx: Path,
    slide_width_in: float = SLIDE_WIDTH_IN,
    slide_height_in: float = SLIDE_HEIGHT_IN,
) -> Path:
    """Package full-bleed PNGs into a carousel PPTX with configurable aspect dimensions."""
    out_pptx.parent.mkdir(parents=True, exist_ok=True)
    prs = Presentation()
    prs.slide_width = Inches(slide_width_in)
    prs.slide_height = Inches(slide_height_in)
    blank_layout = prs.slide_layouts[6]
    for png in png_paths:
        slide = prs.slides.add_slide(blank_layout)
        slide.shapes.add_picture(str(png), 0, 0, prs.slide_width, prs.slide_height)
    prs.save(str(out_pptx))
    return out_pptx


def package_pngs_to_pdf(png_paths: Sequence[Path], out_pdf: Path) -> Path:
    """Package rendered slide PNGs into a multi-page PDF document via PyMuPDF."""
    import pymupdf as fitz

    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    pdf_doc = fitz.open()
    for png in png_paths:
        with Image.open(png) as im:
            w, h = im.size
        page = pdf_doc.new_page(width=float(w), height=float(h))
        page.insert_image(page.rect, filename=str(png))
    pdf_doc.save(str(out_pdf), deflate=True)
    pdf_doc.close()
    return out_pdf


def verify_pptx_pipeline(out_pptx: Path, repo_root: Path) -> Dict[str, Any]:
    """Verify PPTX through SlideService, WatermarkRemoverEngine, and ImageOptimizer (parallelized)."""
    api_dir = str(repo_root / "apps" / "api")
    if api_dir not in sys.path:
        sys.path.insert(0, api_dir)
    from services.optimizer_service import ImageOptimizer
    from services.slide_service import SlideService
    from services.watermark_service import WatermarkRemoverEngine

    raw_bytes = out_pptx.read_bytes()
    extracted = SlideService.pptx_to_slides(raw_bytes)

    def _verify_one(args: Tuple[int, bytes, int, int]) -> Dict[str, Any]:
        idx, slide_bytes, src_w, src_h = args
        engine = WatermarkRemoverEngine()
        cleaned = engine.clean_image_bytes(slide_bytes, ext=".jpg")
        watermark_triggered = cleaned != slide_bytes
        opt_bytes, w, h = ImageOptimizer.optimize(cleaned)
        return {
            "slide": idx,
            "source_dims": (src_w, src_h),
            "final_dims": (w, h),
            "kb": round(len(opt_bytes) / 1024.0, 1),
            "watermark_triggered": watermark_triggered,
        }

    tasks = [(idx, sb, sw, sh) for idx, (sb, sw, sh) in enumerate(extracted, start=1)]
    with ThreadPoolExecutor(max_workers=min(6, max(1, len(tasks)))) as pool:
        slides_report = list(pool.map(_verify_one, tasks))

    return {
        "pptx_path": str(out_pptx),
        "pptx_kb": round(out_pptx.stat().st_size / 1024.0, 1),
        "slide_count": len(slides_report),
        "slides": slides_report,
    }


def header_block(eyebrow: str, title: str, subtitle: str = "", serif_prefix: str = "") -> str:
    """Shared open editorial title header block."""
    prefix_html = (
        f'<span class="serif-accent" style="color:var(--accent);font-weight:400;">{esc(serif_prefix)} </span>'
        if serif_prefix
        else ""
    )
    sub_html = f'<p class="ed-sub">{esc(subtitle)}</p>' if subtitle else ""
    return f"""
    <div class="ed-head">
      <div class="ed-eyebrow">{esc(eyebrow)}</div>
      <h2 class="ed-title">{prefix_html}{esc(title)}</h2>
      {sub_html}
    </div>
    """


def editorial_head_css(title_size: int = 47) -> str:
    """Standard high-readability editorial slide header styles."""
    return f"""
    .ed-head {{ margin-bottom: 16px; }}
    .ed-eyebrow {{
      font-size: 20px; font-weight: 900; letter-spacing: 2px;
      text-transform: uppercase; color: var(--accent); margin-bottom: 6px;
    }}
    .ed-title {{
      font-family: "Bahnschrift", "Segoe UI", sans-serif;
      font-size: {title_size}px; font-weight: 900; line-height: 1.07; color: var(--ink-strong);
    }}
    .ed-sub {{
      margin-top: 8px; font-size: 23px; font-weight: 500; line-height: 1.36; color: var(--body);
    }}
    """


def render_extra_deep_slide(
    slide_spec: Dict[str, Any],
    *,
    bg_data_uri: Optional[str],
    tokens: Dict[str, Any],
    handle: str,
    section_label: str,
    slide_num: int,
    total_slides: int,
    footer_text: str,
) -> str:
    """Shared optional deep-dive slide renderer supporting 11-20 slide custom decks."""
    points = slide_spec.get("points", [])
    rows_html = "".join(
        f"""
        <div class="ex-row">
          <div class="display-num ex-num">0{i + 1}</div>
          <div>
            <div class="ex-title">{esc(pt.get('title', ''))}</div>
            <div class="ex-body">{esc(pt.get('body', ''))}</div>
          </div>
        </div>
        """
        for i, pt in enumerate(points)
    )
    body = f"""
    {header_block(slide_spec.get('eyebrow', 'DEEP DIVE'), slide_spec.get('title', ''), slide_spec.get('subtitle', ''))}
    <div class="ex-list">{rows_html}</div>
    """
    extra_css = editorial_head_css(46) + """
    .ex-list { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; border-top:2px solid var(--ink); margin-top:12px; }
    .ex-row { display:flex; align-items:flex-start; gap:22px; border-bottom:1.5px solid var(--hairline); padding:20px 0; }
    .ex-row:last-child { border-bottom:none; }
    .ex-num { font-size:44px; font-weight:900; color:var(--accent); line-height:1; min-width:56px; }
    .ex-title { font-size:27px; font-weight:800; color:var(--ink-strong); margin-bottom:6px; }
    .ex-body { font-size:22px; font-weight:500; line-height:1.38; color:var(--body); }
    """
    return wrap_slide_html(
        bg_data_uri=bg_data_uri,
        tokens=tokens,
        ig_handle=handle,
        section_label=section_label,
        slide_num=slide_num,
        total_slides=total_slides,
        body_html=body,
        footer_text=footer_text,
        extra_css=extra_css,
    )


def run_mode_cli(
    *,
    mode_name: str,
    default_pptx_name: str,
    preview_slug: str,
    default_data: Dict[str, Any],
    build_fn: Callable[..., List[str]],
) -> None:
    """Standard CLI runner for every mode generator script."""
    repo_root = find_repo_root()
    parser = argparse.ArgumentParser(description=f"Build a 10-20 slide {mode_name} Instagram carousel PPTX.")
    parser.add_argument("--data", type=str, default="", help="Path to JSON topic payload")
    parser.add_argument(
        "--out",
        type=str,
        default=str(repo_root / "templates" / "modes" / "pptx" / default_pptx_name),
        help="Output .pptx file path",
    )
    parser.add_argument(
        "--preview-dir",
        type=str,
        default=str(repo_root / "templates" / "modes" / "previews" / preview_slug),
        help="Output folder for 1080x1350 slide PNGs",
    )
    parser.add_argument(
        "--bg",
        type=str,
        default="",
        help="Dynamic background for slides: path to PNG/JPG, #hex solid color, or 'none'",
    )
    parser.add_argument("--cover-bg", type=str, default="", help="Optional separate cover background path/#hex")
    parser.add_argument("--theme", choices=["auto", "light", "dark"], default="", help="Override theme polarity")
    parser.add_argument("--brand-handle", type=str, default="", help="Override brand/Instagram handle")
    parser.add_argument("--no-branding", action="store_true", help="Hide top folio & footer branding bars")
    parser.add_argument("--no-cover", action="store_true", help="Omit cover slide (requires >=10 remaining slides)")
    parser.add_argument("--out-pdf", type=str, default="", help="Optional output PDF path alongside PPTX")
    parser.add_argument("--dump-schema", type=str, default="", help="Export JSON input template and exit")
    args = parser.parse_args()

    if args.dump_schema:
        schema_path = Path(args.dump_schema).resolve()
        schema_path.parent.mkdir(parents=True, exist_ok=True)
        schema_path.write_text(json.dumps(default_data, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote {mode_name} JSON schema template: {schema_path}")
        return

    data = json.loads(Path(args.data).read_text(encoding="utf-8")) if args.data else default_data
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
    handle = args.brand_handle.strip() if args.brand_handle else resolve_instagram_handle(repo_root)

    slides = build_fn(
        data,
        cover_bg_uri=cover_bg_uri,
        slide_bg_uri=slide_bg_uri,
        cover_tokens=cover_tokens,
        slide_tokens=slide_tokens,
        handle=handle,
    )
    if args.no_cover and len(slides) > 1:
        slides = slides[1:]
    if args.no_branding:
        hide_css = "<style>.folio-top,.folio-footer{display:none!important;}.safe-stage{top:44px!important;bottom:44px!important;}</style>"
        slides = [s.replace("</head>", f"{hide_css}</head>") for s in slides]

    report = build_deck(
        slide_builders=slides,
        out_pptx=Path(args.out).resolve(),
        preview_dir=Path(args.preview_dir).resolve(),
        repo_root=repo_root,
        out_pdf=Path(args.out_pdf).resolve() if args.out_pdf else None,
    )
    print(f"[{mode_name}] Slides: {report['slide_count']} | Size: {report['pptx_kb']} KB | Out: {report['pptx_path']}")
    if report.get("pdf_path"):
        print(f"[{mode_name}] PDF -> {report['pdf_path']}")
    wm_hits = [s['slide'] for s in report['slides'] if s['watermark_triggered']]
    if wm_hits:
        raise RuntimeError(f"WatermarkRemoverEngine triggered on slides: {wm_hits}")


def validate_slide_count(count: int) -> None:
    """Enforce carousel bounds (10 to 20 slides)."""
    if count < MIN_CAROUSEL_SLIDES or count > MAX_CAROUSEL_SLIDES:
        raise ValueError(
            f"Slide count must be between {MIN_CAROUSEL_SLIDES} and {MAX_CAROUSEL_SLIDES}; got {count}."
        )


def build_deck(
    *,
    slide_builders: Sequence[str],
    out_pptx: Path,
    preview_dir: Path,
    repo_root: Optional[Path] = None,
    out_pdf: Optional[Path] = None,
) -> Dict[str, Any]:
    """Validate count (10-20), render slides, package PPTX (and optional PDF), and verify pipeline."""
    validate_slide_count(len(slide_builders))
    root = repo_root or find_repo_root()
    pngs = render_html_slides_to_pngs(slide_builders, preview_dir)
    package_pngs_to_pptx(pngs, out_pptx)
    if out_pdf:
        package_pngs_to_pdf(pngs, out_pdf)
    report = verify_pptx_pipeline(out_pptx, root)
    report["preview_dir"] = str(preview_dir)
    if out_pdf:
        report["pdf_path"] = str(out_pdf)
    return report
