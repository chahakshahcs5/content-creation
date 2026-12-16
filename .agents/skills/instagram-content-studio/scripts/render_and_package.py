"""Validate, render, package (PNG or 4:5 PPTX), and pipeline-verify Instagram content."""

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Validate, render 1080x1350 previews, package PNG/PPTX, and verify with SlideService/WatermarkRemoverEngine."
    )
    parser.add_argument("--project", required=True, help="Path to ppt-master project folder containing svg_output/")
    parser.add_argument("--kind", choices=["single", "carousel"], required=True, help="Output type")
    parser.add_argument("--out", required=True, help="Output .png (single) or .pptx (carousel) file path")
    parser.add_argument(
        "--ppt-master",
        default=os.getenv("PPT_MASTER_DIR", r"C:\Users\chaha\Projects\ppt-master"),
        help="Path to local ppt-master repository (or set PPT_MASTER_DIR)",
    )
    parser.add_argument(
        "--repo-root",
        default=str(Path(__file__).resolve().parents[4]),
        help="Path to content-creation repository root",
    )
    parser.add_argument("--width", type=int, default=1080, help="Render viewport width in px (default: 1080)")
    parser.add_argument("--height", type=int, default=1350, help="Render viewport height in px (default: 1350)")
    parser.add_argument("--skip-editable-pptx", action="store_true", help="Skip svg_to_pptx.py native export")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    proj = Path(args.project).resolve()
    out_file = Path(args.out).resolve()
    repo_root = Path(args.repo_root).resolve()
    scripts_dir = Path(args.ppt_master).resolve() / "skills" / "ppt-master" / "scripts"

    if not (proj / "svg_output").is_dir():
        raise FileNotFoundError(f"Missing svg_output directory in {proj}")
    if not scripts_dir.is_dir():
        raise FileNotFoundError(f"Missing ppt-master scripts directory: {scripts_dir}")

    # 1. Validate and finalize SVGs
    subprocess.run(
        [sys.executable, str(scripts_dir / "svg_quality_checker.py"), str(proj), "--quick-generate", "--canonical-authoring", "--stage", "final", "--json"],
        check=True,
    )
    subprocess.run([sys.executable, str(scripts_dir / "finalize_svg.py"), str(proj)], check=True)

    if args.kind == "carousel" and not args.skip_editable_pptx:
        subprocess.run(
            [sys.executable, str(scripts_dir / "svg_to_pptx.py"), str(proj), "--quick-generate", "--no-notes", "--no-animations"],
            check=True,
        )

    # 2. Render finalized SVGs with Playwright Chromium using explicit UTF-8 meta tag
    from playwright.sync_api import sync_playwright

    svg_finals = sorted((proj / "svg_final").glob("*.svg"))
    if not svg_finals:
        raise RuntimeError(f"No finalized SVGs found in {proj / 'svg_final'}")
    if args.kind == "single" and len(svg_finals) != 1:
        raise ValueError(f"--kind single expects 1 SVG in svg_final/, found {len(svg_finals)}")
    if args.kind == "carousel" and len(svg_finals) > 20:
        raise ValueError(f"Instagram carousels support at most 20 slides, found {len(svg_finals)}")

    preview_dir = proj / ".preview"
    preview_dir.mkdir(exist_ok=True)
    rendered_pngs = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": args.width, "height": args.height}, device_scale_factor=1)
        for svg_path in svg_finals:
            out_png = preview_dir / f"{svg_path.stem}.png"
            html = (
                '<!DOCTYPE html><html><head><meta charset="utf-8">'
                f"<style>html,body{{margin:0;padding:0;width:{args.width}px;height:{args.height}px;overflow:hidden;background:#FAF5EB;}}</style>"
                f"</head><body>{svg_path.read_text(encoding='utf-8')}</body></html>"
            )
            page.set_content(html, wait_until="load")
            page.screenshot(path=str(out_png), type="png")
            rendered_pngs.append(out_png)
            print(f"Rendered {out_png.name}: {out_png.stat().st_size} bytes")
        browser.close()

    # 3. Package output artifact
    out_file.parent.mkdir(parents=True, exist_ok=True)
    if args.kind == "single":
        shutil.copy2(rendered_pngs[0], out_file)
    else:
        from pptx import Presentation
        from pptx.util import Inches

        prs = Presentation()
        prs.slide_width = Inches(args.width / 108.0)
        prs.slide_height = Inches(args.height / 108.0)
        blank = prs.slide_layouts[6]
        for png in rendered_pngs:
            slide = prs.slides.add_slide(blank)
            slide.shapes.add_picture(str(png), 0, 0, prs.slide_width, prs.slide_height)
        prs.save(str(out_file))
    print(f"Saved output: {out_file} ({round(out_file.stat().st_size / 1024, 1)} KB)")

    # 4. Verify through the backend processing pipeline (SlideService + WatermarkRemoverEngine + ImageOptimizer)
    sys.path.insert(0, str(repo_root / "apps" / "api"))
    from services.optimizer_service import ImageOptimizer
    from services.slide_service import SlideService
    from services.watermark_service import WatermarkRemoverEngine

    engine = WatermarkRemoverEngine()
    raw_bytes = out_file.read_bytes()

    if args.kind == "single":
        cleaned = engine.clean_image_bytes(raw_bytes, ext=out_file.suffix or ".png")
        opt_bytes, w, h = ImageOptimizer.optimize(cleaned)
        print(f"Pipeline verified single image: {w}x{h}, {round(len(opt_bytes) / 1024, 1)} KB")
    else:
        extracted = SlideService.pptx_to_slides(raw_bytes)
        summary = []
        for idx, (slide_bytes, _, _) in enumerate(extracted, start=1):
            cleaned = engine.clean_image_bytes(slide_bytes, ext=".jpg")
            opt_bytes, w, h = ImageOptimizer.optimize(cleaned)
            summary.append((idx, (w, h), round(len(opt_bytes) / 1024, 1)))
        print(f"Pipeline verified {len(summary)} PPTX slides: {summary}")


if __name__ == "__main__":
    main()
