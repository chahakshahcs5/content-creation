# Content Creation Playbook — Creating Future Images & PPTXs

This guide documents how to generate high-readability single infographics (`.png`) and multi-slide Instagram carousels (`.pptx`, up to 20 slides) using the saved design system and publish them through your live Vercel deployment.

> [!TIP]
> Antigravity also has a matching workspace skill at [SKILL.md](../.agents/skills/instagram-content-studio/SKILL.md) that automates validation, Chromium rendering, PPTX packaging, and pipeline verification. For ready-to-build topic ideas (`Analytical`, `Explainer / How It Works`, `Event Timeline`, `Insights / Why It Matters`), see [TOPIC_BACKLOG.md](./TOPIC_BACKLOG.md). Your Instagram handle and URLs are always resolved from `.env` (`INSTAGRAM_USERNAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`) rather than committed in code.

---

## 1. Specs & Platform Rules (Learned From Production)

| Rule | Standard Value | Why |
|---|---|---|
| **Canvas Dimensions** | `1080 × 1350` (`4:5` portrait) | +25% vertical feed height vs `1080×1080`; matches `ImageOptimizer(max_width=1080, max_height=1350)` & `instagrapi` with zero cropping |
| **Mobile-First Font Sizes** | `20–22px` body · `23–26px` headings · `>= 18px` labels | Ensures feeds remain crisp on smartphones without pinching to zoom; split dense topics across slides instead of shrinking text |
| **PPTX Slide Size** | `10in × 12.5in` (full-bleed PNGs) | Serverless `SlideService.pptx_to_slides` extracts embedded raster slide images (no LibreOffice on Vercel) |
| **Carousel Limit** | `2` to `20` slides | Instagram `album_upload` / `configure_sidecar` max is `20` |
| **Watermark Safe Zone** | Keep bottom-right empty (`x=680..1080, y=1230..1350`) | Prevents `WatermarkRemoverEngine` from touching footer labels or logos |
| **Captions & Hashtags** | `950–1,400` chars + `<= 5` hashtags | Concise high-intent tags (brand tag + 4 niche tags) plus strong line-1 hook & save/share CTA maximize organic reach |

---

## 2. Saved Reusable Brand Theme

- **Theme Files in Supabase Storage** (`config/brand-theme/default/` inside your configured storage bucket):
  - `brand_slide_bg.png` (`1080 × 1350` warm parchment radial glow + top-left subtle saffron/green swooshes + `#0F2342` tricolour-topped footer)
  - `brand_cover_bg.png` (`1080 × 1350`, unified with inner slide background)
  - `theme.json` (`portrait_4_5`, typography, palette hexes, chrome coordinates)
  - Spares preserved: `spare_cover_ivory_globe_bg.png` & `spare_cover_navy_gold_bg.png`
- **Local `ppt-master` Brand Template**: `<PPT_MASTER_DIR>\templates\local\brands\default\`
- **Database Schema**: `brand_themes` table DDL lives in [schema.sql](../supabase/schema.sql#L135-L157). Populate rows from your runtime configuration without hardcoding handles into Git.

---

## 3. Creating a New Image or PPTX (Step-by-Step)

1. **Fact-Check First**: Pull verified numbers/dates (PIB, MEA, RBI, NPCI, UIDAI, UNDP, World Bank/IMF) and read `INSTAGRAM_USERNAME` from `apps/api/.env` at generation time.
2. **Create a `ppt-master` Project**:
   * Put your SVG slides inside `<PPT_MASTER_DIR>\projects\<topic>_<date>\svg_output\` starting from [svg-skeleton.md](../.agents/skills/instagram-content-studio/references/svg-skeleton.md).
   * Sync icons with `icon_sync.py` (draw national flags and multi-color emblems as native inline SVG shapes rather than `custom/*.svg` `<use>` references).
   * Put `filter="url(#cardShadow)"` only on individual `<rect>` elements (not `<g>`).
3. **Validate, Render & Verify**:
   ```powershell
   # Single 1080x1350 infographic PNG
   python ".agents/skills/instagram-content-studio/scripts/render_and_package.py" `
     --project "<PPT_MASTER_DIR>\projects\<topic_dir>" `
     --kind single `
     --out ".\<Topic_Output>.png"

   # Multi-slide 1080x1350 PPTX carousel
   python ".agents/skills/instagram-content-studio/scripts/render_and_package.py" `
     --project "<PPT_MASTER_DIR>\projects\<topic_dir>" `
     --kind carousel `
     --out ".\<Topic_Output>.pptx"
   ```
   Always open the `.preview/*.png` renders visually before publishing to confirm zero text clipping, overlap, or cramped margins.
4. **Publish Through the Live Web App**:
   * Upload via your deployed Next.js UI or via [publish_to_live.py](../.agents/skills/instagram-content-studio/scripts/publish_to_live.py):
     ```powershell
     python ".agents/skills/instagram-content-studio/scripts/publish_to_live.py" `
       --file ".\<Topic_Output>.pptx" `
       --web-base "<WEB_BASE_URL>" `
       --caption "..." `
       --hashtags "BrandTag,Tag2,Tag3,Tag4,Tag5" `
       --alt-text "..." `
       --share-url "<optional-vercel-share-url>"
     ```
   * Note: `apps/api/routes/process.py` preserves stored DB `caption` and `hashtags` automatically when `/api/posts` or `/api/posts/[id]/publish` triggers publishing.
