# Studio Design System: Block Templates, Variants, Themes & Covers

This is the canonical architecture and vocabulary for the **Studio-Only** Content Studio.
All legacy static SVG skeletons, `ppt-master` scripts, standalone `templates/modes/` decks,
and fixed 4-layout renderers have been retired in favor of a single composable block engine.

## 1. Core Concepts

| Concept | What it is | Answers |
| --- | --- | --- |
| **Block** | Atomic composable visual unit (54 types across 9 categories: typography, KPIs, SVG charts, comparisons, flows, timelines, media, social, flair). | "What content or visual is this?" |
| **Block Variant (`variant`)** | A presentation/geometry version of a block sharing the exact same data schema and slot (e.g., `bar_chart` → `horizontal-ranked`, `vertical-columns`, `lollipop-stems`, `segmented-meter`, `diverging-split`, `ranked-pills`). | "How should this block present its data?" |
| **Look Variant (`lookVariant`)** | One of 12 orthogonal color/surface treatments applied to any block, dynamically inheriting the active theme (`theme-default`, `editorial-open`, `accent-punch`, `secondary-punch`, `dark-invert`, `soft-tint`, `gradient-vivid`, `duotone-header`, `brutalist-pop`, `glass-frost`, `outline-wire`, `gold-luxe`). | "What surface & color punch should this block have?" |
| **Template (`BlockTemplateDoc`)** | User-authored reusable multi-slide PPT (1–20 slides) or single infographic composed of rows of blocks on a 12-column responsive grid, with optional dynamic data bindings. | "What goes where?" |
| **Theme** | Atmosphere / background system (`pattern` + `chromeStyle` + `cardStyle` + `fontStyle` + semantic palette). Uniqueness invariant: no two built-in themes may share the same `(pattern, chromeStyle, cardStyle, fontStyle)` signature. | "How does the deck feel?" |
| **Cover** | Slide 1 showcase design (14 curated `cover-art/` styles keyed to the keyword taxonomy, OR composed freely from blocks). | "What is the first impression?" |

Composition order in the renderer:

```
theme atmosphere  ->  slide backdrop mode  ->  12-col row grid  ->  block (type + variant + lookVariant)  ->  dynamic data / bindings  ->  optional color overrides
```

## 2. Platform & Instagram Publishing Rules

| Rule | Standard Value | Reason |
| --- | --- | --- |
| **Default Canvas** | `1080 × 1350` (`4:5` portrait) | +25% vertical feed height vs `1080×1080`; matches `ImageOptimizer` & Instagram with zero cropping. |
| **Supported Aspects** | `4:5`, `1:1`, `9:16`, `16:9`, `4:3`, `a4`, `custom` | 12-column row grid reflows cleanly across every ratio without overlapping text. |
| **PPTX Export Format** | `10in × 12.5in` full-bleed rendered PNG slides (`4:5`) | Required for Vercel Serverless `SlideService.pptx_to_slides` (no LibreOffice in serverless). |
| **Instagram Carousel Range** | `2–20` slides (templates allow `1–20`) | Soft hint shown in Studio/Builder when a deck has fewer than 10 slides. |
| **Mobile-First Type Minimums** | `>= 18px` labels · `>= 20px` body · `>= 23px` headings (`1080×1350`) | Keeps feeds crisp on phones without pinching; split dense content across slides. |
| **Watermark Safe Zone** | Keep bottom-right clear (`x >= 680, y >= 1230` on `1080×1350`) | Prevents `WatermarkRemoverEngine` from touching labels, citations, or logos. |
| **Handles & Secrets** | Never hardcode account handles or credentials | Read dynamically from runtime config / `.env`. |
| **Color Contrast Guard** | WCAG AA `>= 4.5:1` body, `>= 3.0:1` large display | `lookVariant` auto-contrast solver enforces legible ink automatically on solid/gradient/custom fills. |

## 3. Canonical Repo Layout

```text
apps/next/src/
  types/blocks.ts                    # Pure blocks-v2 schema & types
  app/studio/page.tsx                # Deck / infographic generator using saved block templates
  app/studio/builder/page.tsx        # 3-pane drag-and-drop block template builder
  app/templates/page.tsx             # Pure block template library (CRUD + starter launch)
  app/gallery/page.tsx               # Unified showcase (Templates, Themes, Covers)
  app/api/studio/templates/          # GET/POST + [id] GET/PATCH/DELETE CRUD
  lib/studio/
    blocks/                          # registry, looks, layout, binding, presets, renderer/
    cover-art/                       # 14 bespoke cover art styles
    svg/cover.ts, primitives.ts      # Shared backdrop, chrome, card & cover SVG renderers
    themes.ts, aspects.ts, exporter.ts

templates/
  engine/                            # Canonical Python engine (synced -> apps/api/studio_engine/)
    blocks/                          # Mirrored Python block engine
    cover_art/, themes/, catalog_data/, svg_renderer/cover.py, primitives.py
  sync_engine.py                     # Syncs templates/engine -> apps/api/studio_engine
  seed_supabase.py                   # Seeds brand_themes & cover_templates

docs/
  STUDIO_DESIGN_SYSTEM.md            # This document
  TOPIC_BACKLOG.md                   # Ready editorial topic backlog
supabase/schema.sql                  # Schema source of truth
```

## 4. Verification Checklist Before Shipping

```powershell
# TypeScript & production build
cd apps/next; npx tsc --noEmit; npm run build
# Python engine sync & smoke check
python templates/sync_engine.py
python -c "import sys; sys.path.insert(0,'templates'); from engine import *; print('engine ok')"
# Theme signature uniqueness check
python -c "import json; c=json.load(open('apps/next/src/data/catalog.json',encoding='utf-8'))['themes']; sig=[tuple((t.get('theme_config') or {}).get(k,'') for k in ('pattern','chromeStyle','cardStyle','fontStyle')) for t in c]; print(len(sig), len(set(sig)))"
```
