---
name: instagram-content-studio
description: >-
  End-to-end guide and scripts to design, validate, export, and publish
  1080x1350 (4:5 portrait) single infographic images and multi-slide PPTX
  carousels using ppt-master and the live Vercel app. Activate whenever the
  user asks to create an image, infographic, PPT, carousel, or post for
  Instagram in this workspace.
---

# Instagram Image & PPTX Content Workflow

Use this skill whenever creating a new single infographic (`.png`) or multi-slide presentation (`.pptx`, up to 20 slides) and publishing it via the live Next.js + FastAPI Vercel deployment.

## 1. Non-Negotiable Architecture & Platform Constraints

1. **Never Hardcode Account Handles or Secrets in Code**:
   * Read the target Instagram handle dynamically at runtime from `INSTAGRAM_USERNAME` in `apps/api/.env` (never commit the handle into repo code, SQL, or docs).
   * Read Supabase / Vercel URLs from `apps/next/.env` or CLI flags (`WEB_BASE_URL`, `VERCEL_SHARE_URL`).
2. **Canvas Size — `1080 × 1350` (`4:5` Instagram Portrait)**:
   * Gives +25% vertical feed height over `1080 × 1080` and matches `apps/api/services/optimizer_service.py` (`max_width=1080, max_height=1350`) and `instagrapi` without cropping or downscaling.
   * For PPTX decks uploaded to Instagram, set slide dimensions to **`10in × 12.5in`** (`9144000 × 11430000` EMU) with full-bleed rendered PNG slides (`SlideService.pptx_to_slides` extracts embedded slide images — LibreOffice is not available in Vercel Serverless).
3. **Unified Brand Theme & Mobile-First Type Scale**:
   * Load palette, chrome, footer coordinates, mobile-legible font minimums (`>= 20px` body, `>= 23px` headings, `>= 18px` minimum labels), and Storage theme layout from [references/brand-theme.md](./references/brand-theme.md).
   * Keep the **bottom-right corner (`x=680..1080, y=1230..1350`) free of logos, page badges, or text** so `WatermarkRemoverEngine` never blurs content.
4. **Editorial Pillars & Story Arcs**:
   * Let each topic pick its own narrative shape (explainer, timeline, data story, myth vs fact, case study...). Pull ready topics from [references/content-pillars-and-topics.md](./references/content-pillars-and-topics.md) - the blueprint list there is inspiration, not a template. Slide layouts are free-form: design each slide around its content instead of reusing a fixed arrangement.
5. **Instagram Caption & Hashtag Limits**:
   * Keep `caption + hashtags` concise (**~950–1,400 chars**) with **at least 10 targeted hashtags** (brand tag + topic tags, 10–15) plus keyword-rich `altText`.
   * Always end with a save/share/comment prompt and cite verified public sources.
   * After publishing live, read back the media metadata (`caption.text`, `original_width`, `original_height`, `carousel_media_count`) to confirm the caption saved cleanly.

## 2. Step-by-Step Creation Workflow

### Step 1: Pick Story Blueprint, Verify Facts & Resolve Handle
* Match the request (`analytical`, `explainer`, `timeline`, `simplified`, `how it works`, `what is this`, `facts/data`, `why it matters`) to a story blueprint in [references/content-pillars-and-topics.md](./references/content-pillars-and-topics.md) so the layout focuses on clear explanations rather than walls of text.
* Research facts thoroughly via primary public sources (PIB, MEA, RBI, NPCI, UIDAI, UNDP, World Bank, BIS/IMF, reputable news) and frame outcomes cleanly. Never fabricate statistics or dates.
* Resolve the display handle from `apps/api/.env` (`INSTAGRAM_USERNAME`) when authoring slides in the `ppt-master` project workspace.

### Step 2: Scaffold Project in `ppt-master`
Create a project under `<PPT_MASTER_DIR>/projects/<slug>_<yyyymmdd>/` (directories `svg_output/`, `.preview/`, `icons/`) and sync only needed icons:
```powershell
python "<PPT_MASTER_DIR>\skills\ppt-master\scripts\icon_sync.py" "<project_dir>" "simple-icons/instagram" "tabler-outline/<icon1>" ...
```
* **Flags & Complex Emblems**: Draw flags and multi-color emblems as native inline SVG `<rect>`, `<polygon>`, `<circle>`, `<line>` primitives — do NOT rely on `custom/*.svg` `<use>` icons because `finalize_svg.py` can flatten fill colors.
* Start each slide from [references/svg-skeleton.md](./references/svg-skeleton.md).

### Step 3: Author SVGs Cleanly
Follow all rules enforced by `svg_quality_checker.py`:
* Root `<svg viewBox="0 0 1080 1350" width="1080" height="1350" font-family="Segoe UI, sans-serif">`.
* Apply `filter="url(#cardShadow)"` **only** to individual `<rect>` elements — never on `<g>`.
* Keep static background elements (`<rect fill="url(#warmGlow)"/>`, `deco_ribbon_1`, `deco_ribbon_2` with `data-pptx-role="decoration"`) at root level outside `<g>`.
* Set accurate `data-pptx-bounds="x y w h"` on every content `<g id="...">`.
* Combine multi-line labels into one `<text>` with `<tspan x="..." dy="...">` children (do not split one paragraph across sibling `<text>` tags).
* Use high-contrast text: `#0F2342`, `#B83B08`, `#116924`, `#253041` on light ivory/white; `#FFFFFF`, `#F5D08A`, `#DCE5F2` on `#0F2342`.

### Step 4: Validate, Render & Package
Run [scripts/render_and_package.py](./scripts/render_and_package.py):
```powershell
# Single 1080x1350 PNG infographic:
python ".agents/skills/instagram-content-studio/scripts/render_and_package.py" --project "<project_dir>" --kind single --out ".\Output_Name.png"

# Multi-slide 1080x1350 PPTX carousel (up to 20 slides):
python ".agents/skills/instagram-content-studio/scripts/render_and_package.py" --project "<project_dir>" --kind carousel --out ".\Output_Name.pptx"
```
This automatically runs `svg_quality_checker.py` (`--quick-generate --canonical-authoring --stage final --json`), `finalize_svg.py`, `svg_to_pptx.py` (editable PPTX in `<project_dir>\exports\`), Chromium `1080×1350` PNG renders, upload-ready `10in×12.5in` `.pptx` packaging (for carousels), and local verification through `SlideService`, `WatermarkRemoverEngine`, and `ImageOptimizer`.

### Step 5: Mandatory Visual Inspection
* Inspect **every** rendered `.preview/*.png` visually before publishing to catch border collisions, clipping, icon colors, or crowding, then re-run Step 4 if adjusted.

### Step 6: Publish via Live Web App & Verify
Run [scripts/publish_to_live.py](./scripts/publish_to_live.py) (with `--sources "..."` citing verified primary sources, `--web-base` / `WEB_BASE_URL`, and optional `--share-url` if Deployment Protection is enabled), then verify:
1. `GET /api/dashboard` and `GET /api/posts` report `status: "PUBLISHED"` and `1080×1350` dimensions.
2. Live Instagram media check confirms `original_width=1080`, `original_height=1350`, exact slide count, and non-empty `caption.text`.
