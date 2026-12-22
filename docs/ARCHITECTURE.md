# Architecture & Naming Conventions

This repository powers **Content Studio** — a composable, block-based slide & infographic builder (`blocks-v2`, 70 blocks across 9 categories) paired with an Instagram publishing pipeline.

## Repository Layout

```text
apps/
  next/src/
    app/                        # Next.js App Router pages & API route handlers
      api/studio/               # Studio CRUD (templates, themes, covers, projects, upload, publish-post)
      studio/                   # Generator workspace (/studio) & drag-and-drop builder (/studio/builder)
      templates/ themes/ covers/ gallery/ create/ posts/ settings/
    components/
      forms/                    # Reusable form inputs (FileDropzone, HashtagInput, SourcesInput)
      layout/                   # App shell (Navigation)
      posts/                    # Post queue UI (PostCard, PostDetailModal, PostStatusChip)
      ui/                       # Generic UI primitives (ModernSelect, StatsCard)
      studio/
        builder/                # BlockDataEditor, BlockInspector, InteractiveSlideCanvas
        palette/                # PaletteSwatchEditor
        pickers/                # AspectRatioPicker, CoverLayoutPicker, ThemePicker
        previews/               # CoverPreviewModal, TemplatePreviewModal, ThemePreviewModal
        uploads/                # CoverUploadModal, ThemeUploadModal
        ExportMenu.tsx          # Multi-format export dropdown
        SvgCanvas.tsx           # Responsive SVG preview frame
    data/catalog.json           # Generated catalog snapshot (themes, keywords, covers)
    lib/
      studio/
        blocks/
          registry/             # 70 BlockSpecs split by category (typography, kpi, charts, compare, process, time, media, social, flair)
          renderer/             # Domain SVG renderers (typography, charts, compare, flows, media, structure, helpers)
          binding.ts            # Dynamic slot-to-block data binding
          layout.ts             # 12-column row grid solver & IG safe-zone checks
          looks.ts              # 12 LookVariant presets & WCAG auto-contrast solver
          presets.ts            # Slide presets, deck recipes, variant shuffler
          validation.ts         # Zod schema validators (blocks-v2)
          index.ts              # Barrel export
        catalog/                # Keyword specs, themes & payload builder
        cover-art/              # 14 procedural cover-art engines
        svg/                    # Shared SVG backdrop, chrome, cover & primitive helpers
        api.ts aspects.ts exporter.ts query.ts themes.ts theme-specimen.ts url.ts
    types/                      # Shared TypeScript interfaces (blocks.ts, studio.ts, index.ts)
  api/
    api/index.py                # Vercel serverless entrypoint
    core/                       # config.py, supabase_client.py
    routes/                     # health.py, instagram.py, process.py, studio.py
    services/                   # instagram_service.py, optimizer_service.py, slide_service.py, watermark_service.py
    scripts/                    # Local ops helpers (session generation/check)
    studio_engine/              # AUTO-GENERATED mirror of templates/engine/ (do not edit directly)
templates/
  engine/                       # Canonical Python engine (mirrors apps/next/src/lib/studio/)
    blocks/
      palette.py                # Backdrop inversion & per-block look palettes
      helpers.py                # Span solver, data coercions & primitive helpers
      renderers/                # Domain renderers matching TS (typography, charts, compare, flows, media, structure)
      __init__.py               # Public API (render_block_slide_svg, render_block_deck_svgs)
    catalog_data/ cover_art/ svg_renderer/ themes/ aspect.py exporter.py
  catalog/catalog.json
  seed_supabase.py              # Seeds brand_themes & cover_templates
  sync_engine.py                # Mirrors templates/engine/ -> apps/api/studio_engine/
docs/
  ARCHITECTURE.md               # This file
  STUDIO_DESIGN_SYSTEM.md       # Canvas, safe-zone, typography & theme specs
  TOPIC_BACKLOG.md              # Content topic backlog
supabase/
  schema.sql                    # Postgres tables, indexes, RLS & Storage policies
```

## Naming Conventions

| Layer | Files / Folders | Exports / Symbols |
| --- | --- | --- |
| React components (`components/**`) | `PascalCase.tsx` inside domain folder (`posts/`, `forms/`, `layout/`, `ui/`, `studio/*`) | `PascalCase` |
| Next.js pages & API routes (`app/**`) | `kebab-case` folders, `page.tsx` / `route.ts` | Default page / HTTP method verbs |
| TypeScript libs & utils (`lib/**`) | `kebab-case.ts` (avoid repeating parent folder name — e.g., `lib/studio/url.ts`, not `studio-url.ts`) | `camelCase` fns, `UPPER_SNAKE_CASE` constants, `PascalCase` types |
| Block registry & renderers | Split strictly by **domain category**, never by release/wave name | `*_BLOCKS` arrays, `render*Block` fns |
| Python modules (`templates/engine/`, `apps/api/`) | `snake_case.py` packages | `snake_case` fns, `UPPER_SNAKE_CASE` constants |

## Core Rules

1. **Dual-Engine Sync**: Never edit `apps/api/studio_engine/` directly. Edit `templates/engine/` and run `python templates/sync_engine.py`.
2. **Domain Parity**: When adding a new block, add its type in `apps/next/src/types/blocks.ts`, its spec in `registry/<category>.ts`, its TS renderer in `renderer/<domain>.ts`, and its Python parity renderer in `templates/engine/blocks/renderers/<domain>.py`.
3. **Python 3.11 Compatibility**: Avoid PEP 701 nested same-quote or backslash expressions inside f-strings.
4. **Template-Free Drafting**: Posts can be drafted directly from `/studio/builder` (`Draft Post`), `/studio` (`Send to Drafts`), or `/create` without saving a reusable template.
5. **Security**: Never store session files or secrets in public Storage buckets (`content-creation`). Instagram session JSON lives exclusively in the private `private-config` bucket.
