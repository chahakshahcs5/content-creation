"""Multi-format exporter (PPTX, PDF, PNG, JPG, SVG, HTML, JSON, ZIP) using PyMuPDF + python-pptx + Pillow."""

from __future__ import annotations

import io
import json
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

import pymupdf as fitz
from PIL import Image
from pptx import Presentation
from pptx.util import Inches

from .aspect import AspectSpec


def svg_to_png_bytes(svg_text: str, target_w: int, target_h: int) -> bytes:
    """Rasterize SVG string to exact-resolution PNG bytes using PyMuPDF."""
    doc = fitz.open(stream=svg_text.encode("utf-8"), filetype="svg")
    page = doc[0]
    rect = page.rect
    scale_x = target_w / max(1.0, rect.width)
    scale_y = target_h / max(1.0, rect.height)
    pix = page.get_pixmap(matrix=fitz.Matrix(scale_x, scale_y), alpha=False)
    png = pix.tobytes("png")
    doc.close()
    return png


def svg_to_jpg_bytes(svg_text: str, target_w: int, target_h: int, quality: int = 92) -> bytes:
    png = svg_to_png_bytes(svg_text, target_w, target_h)
    with Image.open(io.BytesIO(png)) as im:
        rgb = im.convert("RGB")
        buf = io.BytesIO()
        rgb.save(buf, format="JPEG", quality=quality, optimize=True)
        return buf.getvalue()


def svgs_to_pdf_bytes(svgs: Sequence[str], target_w: int, target_h: int) -> bytes:
    """Combine one or more SVGs into a crisp vector PDF document of exact dimensions."""
    out_doc = fitz.open()
    for svg_text in svgs:
        svg_doc = fitz.open(stream=svg_text.encode("utf-8"), filetype="svg")
        pdf_bytes = svg_doc.convert_to_pdf()
        svg_doc.close()
        page_doc = fitz.open("pdf", pdf_bytes)
        src_page = page_doc[0]
        new_page = out_doc.new_page(width=float(target_w), height=float(target_h))
        new_page.show_pdf_page(new_page.rect, page_doc, 0)
        page_doc.close()
    result = out_doc.tobytes(deflate=True)
    out_doc.close()
    return result


def svgs_to_pptx_bytes(svgs: Sequence[str], aspect: AspectSpec, notes: Optional[List[str]] = None) -> bytes:
    """Build a PPTX file sized cleanly to AspectSpec containing full-bleed high-res slides."""
    prs = Presentation()
    prs.slide_width = Inches(aspect.pptx_width_in)
    prs.slide_height = Inches(aspect.pptx_height_in)
    blank = prs.slide_layouts[6]

    for idx, svg_text in enumerate(svgs):
        png_bytes = svg_to_png_bytes(svg_text, aspect.width, aspect.height)
        slide = prs.slides.add_slide(blank)
        slide.shapes.add_picture(io.BytesIO(png_bytes), 0, 0, prs.slide_width, prs.slide_height)
        if notes and idx < len(notes) and notes[idx]:
            slide.notes_slide.notes_text_frame.text = notes[idx]

    buf = io.BytesIO()
    prs.save(buf)
    return buf.getvalue()


def svgs_to_html_bytes(svgs: Sequence[str], title: str) -> bytes:
    """Build a self-contained responsive HTML deck / infographic viewer."""
    cards = "\n".join(
        f'<section class="card"><div class="badge">Slide {i+1} / {len(svgs)}</div>{svg}</section>'
        for i, svg in enumerate(svgs)
    )
    html_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{title}</title>
  <style>
    body {{ margin:0; padding:32px 16px; background:#0f172a; font-family:system-ui,-apple-system,sans-serif; color:#f8fafc; }}
    .wrap {{ max-width:960px; margin:0 auto; display:grid; gap:28px; }}
    .card {{ background:#1e293b; padding:16px; border-radius:16px; border:1px solid rgba(255,255,255,0.1); }}
    .badge {{ font-size:12px; font-weight:700; opacity:0.7; margin-bottom:10px; text-transform:uppercase; letter-spacing:1px; }}
    svg {{ width:100%; height:auto; display:block; border-radius:10px; }}
  </style>
</head>
<body>
  <div class="wrap">{cards}</div>
</body>
</html>"""
    return html_doc.encode("utf-8")


def export_svgs(
    *,
    svgs: Sequence[str],
    payload: Dict[str, Any],
    aspect: AspectSpec,
    formats: Sequence[str],
    out_dir: Path,
    base_name: str,
) -> Dict[str, Path]:
    """Export rendered SVGs and payload to any combination of pptx, pdf, png, jpg, svg, html, json, zip."""
    out_dir.mkdir(parents=True, exist_ok=True)
    written: Dict[str, Path] = {}
    fmt_set = {f.strip().lower() for f in formats if f.strip()}
    if "all" in fmt_set:
        fmt_set = {"pptx", "pdf", "png", "jpg", "svg", "html", "json", "zip"}

    if "pptx" in fmt_set:
        p = out_dir / f"{base_name}.pptx"
        p.write_bytes(svgs_to_pptx_bytes(svgs, aspect))
        written["pptx"] = p

    if "pdf" in fmt_set:
        p = out_dir / f"{base_name}.pdf"
        p.write_bytes(svgs_to_pdf_bytes(svgs, aspect.width, aspect.height))
        written["pdf"] = p

    if "html" in fmt_set:
        p = out_dir / f"{base_name}.html"
        p.write_bytes(svgs_to_html_bytes(svgs, payload.get("topic", base_name)))
        written["html"] = p

    if "json" in fmt_set:
        p = out_dir / f"{base_name}.json"
        p.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        written["json"] = p

    if "png" in fmt_set:
        if len(svgs) == 1:
            p = out_dir / f"{base_name}.png"
            p.write_bytes(svg_to_png_bytes(svgs[0], aspect.width, aspect.height))
            written["png"] = p
        else:
            slide_dir = out_dir / f"{base_name}_pngs"
            slide_dir.mkdir(parents=True, exist_ok=True)
            for i, s_svg in enumerate(svgs, start=1):
                (slide_dir / f"slide_{i:02d}.png").write_bytes(svg_to_png_bytes(s_svg, aspect.width, aspect.height))
            written["png"] = slide_dir

    if "jpg" in fmt_set:
        if len(svgs) == 1:
            p = out_dir / f"{base_name}.jpg"
            p.write_bytes(svg_to_jpg_bytes(svgs[0], aspect.width, aspect.height))
            written["jpg"] = p
        else:
            slide_dir = out_dir / f"{base_name}_jpgs"
            slide_dir.mkdir(parents=True, exist_ok=True)
            for i, s_svg in enumerate(svgs, start=1):
                (slide_dir / f"slide_{i:02d}.jpg").write_bytes(svg_to_jpg_bytes(s_svg, aspect.width, aspect.height))
            written["jpg"] = slide_dir

    if "svg" in fmt_set:
        if len(svgs) == 1:
            p = out_dir / f"{base_name}.svg"
            p.write_text(svgs[0], encoding="utf-8")
            written["svg"] = p
        else:
            slide_dir = out_dir / f"{base_name}_svgs"
            slide_dir.mkdir(parents=True, exist_ok=True)
            for i, s_svg in enumerate(svgs, start=1):
                (slide_dir / f"slide_{i:02d}.svg").write_text(s_svg, encoding="utf-8")
            written["svg"] = slide_dir

    if "zip" in fmt_set:
        p = out_dir / f"{base_name}_bundle.zip"
        with zipfile.ZipFile(p, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for i, s_svg in enumerate(svgs, start=1):
                zf.writestr(f"slides/slide_{i:02d}.png", svg_to_png_bytes(s_svg, aspect.width, aspect.height))
                zf.writestr(f"svg/slide_{i:02d}.svg", s_svg)
            zf.writestr("data.json", json.dumps(payload, indent=2, ensure_ascii=False))
        written["zip"] = p

    return written
