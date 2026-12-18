# Studio Design System: Templates vs Themes vs Covers

This is the canonical vocabulary for the Content Studio. Future agents must use these
definitions when adding, reviewing, or fixing catalog items.

## 1. Definitions

| Concept | What it is | Answers | NOT |
| --- | --- | --- | --- |
| **Template** | The **content structure**: slide sequence, layouts, and how data / info / stats / text / media are arranged inside a deck or infographic. | "What goes where?" | Not a color scheme, not a background. |
| **Theme** | The **atmosphere / background system**: pattern composition, card treatment, chrome style, typography family, and base palette that sit *behind* the content. | "How does it feel?" | **Not just a color combination.** A palette swap alone is a duplicate theme. |
| **Cover** | The **front page** design of a deck (slide 1), defined per keyword × cover layout. | "What is the first impression?" | Not the same as a theme: a cover is a composition keyed to the keyword. |
| **Color / font override** | User-level customization applied *on top of* any theme or cover at preview/export time (`PaletteSwatchEditor`). | "Recolor it?" | Not part of the theme definition. |

Composition order in the renderer:

```
theme background  ->  template structure  ->  content (keyword data)  ->  cover (slide 1)  ->  color/font overrides
```

## 2. Non-negotiable rules

### Themes
1. A theme is a **background design**, not a color preset. It must combine:
   `pattern` + `chromeStyle` + `cardStyle` + `fontStyle` + palette.
2. **Uniqueness invariant:** no two built-in themes may share the same
   `(pattern, chromeStyle, cardStyle, fontStyle)` signature. Verify with:
   ```powershell
   python -c "import json; from collections import Counter; c=json.load(open('apps/next/src/data/catalog.json',encoding='utf-8'))['themes']; sig=[tuple((t.get('theme_config') or {}).get(k,'') for k in ('pattern','chromeStyle','cardStyle','fontStyle')) for t in c]; print(len(sig), len(set(sig)))"
   ```
   Both numbers must match.
3. Pattern choice should fit the theme's `recommended_keywords` (data themes get data
   compositions, quote themes get quote walls, analytical themes get circuit traces...).
4. Themes must still read as themselves after palette overrides - identity comes from
   composition, not only color.

### Templates
1. A template is a **layout/structure family**. A new `variantKey` is only a real template if
   the rendered slides visibly differ (different layouts, sequence, or data presentation).
   Changing only the label is a bug.
2. Every keyword gets every PPT and infographic variant (the catalog expands
   `KEYWORD_LIST x VARIANTS`).
3. Content-first: prefer structures that display information well - KPI grids, bar/donut
   charts, comparison tables, timelines, checklists, matrices, dashboards - over walls of text.

### Covers
1. Covers are **keyword × cover style**. Each style is a distinct composition branch in the
   renderer; each keyword contributes bespoke artwork via `cover-art/`.
2. A new cover style must be implemented in both engines (TS + Python), added to
   `COVER_STYLES`, the `CoverStyleKey` union, and `CoverLayoutPicker` (wireframe + core set).
3. The card thumbnail and the preview modal must show the same cover layout - both use
   `resolveTemplateCoverStyle()`.

## 3. Where the code lives

```
templates/engine/                     canonical Python engine (edit here)
  catalog_data/                       keywords, variants, payload builder, manifest
  themes/presets.py                   theme definitions (the only place to add a theme)
  svg_renderer/                       primitives, cover, slides, infographic
  cover_art/                          keyword vibe + decorated/abstract cover art
templates/sync_engine.py              copies the engine into apps/api/studio_engine
templates/catalog/catalog.json        generated catalog (do not hand-edit)
apps/next/src/data/catalog.json       generated catalog for the web app (do not hand-edit)
apps/next/src/lib/studio/
  catalog/                            data, keyword matching, payload builder
  svg/                                primitives, cover, slides, infographic renderer
  cover-art/                          keyword vibe, decor, abstract art
  themes.ts                           token resolution
apps/next/src/components/studio/       previews/, pickers/, palette/, uploads/
supabase/schema.sql                   DB schema incl. cover_templates style constraint
```

## 4. Adding an item

### New theme
1. Append an entry to `templates/engine/themes/presets.py` with a **unique**
   `(pattern, chromeStyle, cardStyle, fontStyle)` signature and fitting `recommended_keywords`.
2. Add the pattern to `ThemePattern` in `apps/next/src/types/studio.ts` if it is new, and
   implement it in **both** `svg/primitives.ts` and `svg_renderer/primitives.py`.
3. Regenerate and sync:
   ```powershell
   python templates/sync_engine.py
   python -c "import sys; sys.path.insert(0,'templates'); from engine.catalog_data import export_catalog_json; export_catalog_json()"
   ```
4. Seed Supabase (`templates/seed_supabase.py` upserts by `brand_key`).

### New template variant
1. Add the variant to `PPT_VARIANTS` / `INFOGRAPHIC_VARIANTS` in `catalog_data/variants.py`.
2. Add it to the matching union in `apps/next/src/types/studio.ts`.
3. Make the payload builder (`catalog_data/payload.py` and `catalog/payload.ts`) and/or the
   renderer produce a genuinely different structure for that variant.
4. Regenerate the catalog and re-seed.

### New cover style
1. Add a `COVER_STYLES` entry in `catalog_data/variants.py`.
2. Add the key to `CoverStyleKey` and implement the branch in `svg/cover.ts` **and**
   `svg_renderer/cover.py`.
3. Add it to `CORE_COVER_STYLE_KEYS`, `STYLE_HINTS`, and a wireframe in `CoverLayoutPicker`.
4. If the DB is involved, update the `cover_templates_style_key_check` constraint
   (see `supabase/schema.sql`) before seeding.

## 5. Current counts (catalog.json)

- 37 keywords × 5 categories
- 296 templates (37 × 3 PPT variants + 37 × 5 infographic variants)
- 93 built-in themes (+ custom uploads)
- 481 covers (37 × 13 cover styles)

## 6. Verification checklist before shipping

```powershell
# web app
cd apps/next; npx tsc --noEmit; npm run build
# python engine
python -c "import sys; sys.path.insert(0,'templates'); from engine import *; print('engine ok')"
```
Plus the theme-signature uniqueness check from section 2.
