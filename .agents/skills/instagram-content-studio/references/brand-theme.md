# Brand Theme & Asset Reference

## Active Canvas & Palette
- **Active Format**: `portrait_4_5` (`1080 × 1350` px; PPTX `10in × 12.5in`).
- **Active Cover Style**: Unified with inner slide background (`unified_warm_parchment_slide_bg`).
- **Background Gradient (`warmGlow`)**:
  - Radial glow `cx="50%" cy="22%" r="74%"`: `#FFFDF8` (0%) → `#FAF3E5` (60%) → `#F2E6CE` (100%)
  - Top-left saffron ribbon (`deco_ribbon_1`): `M 0 0 L 420 0 C 310 68 185 110 0 165 Z`, `#E8540D` (`fill-opacity="0.10"`)
  - Top-left green ribbon (`deco_ribbon_2`): `M 0 110 C 170 72 295 40 390 0 L 460 0 C 345 84 195 140 0 198 Z`, `#137A2A` (`fill-opacity="0.09"`)
- **Typography & Surface Colors**:
  - Font: `Segoe UI, sans-serif` (one Latin face per stack)
  - Card surface: `#FFFDF9`, border `#DFD5C3`
  - Navy primary / dark hero cards: `#0F2342` (on dark cards: `#FFFFFF`, gold `#F5D08A`, muted `#DCE5F2` / `#CBD5E1`)
  - Saffron text (WCAG AA+ on light): `#B83B08`; Saffron fill accents / strokes: `#E8540D` (never put `#FFFFFF` 17px text on `#E8540D` — use `#B83B08` for white-on-saffron badges)
  - India green text: `#116924`; Green fills/strokes: `#137A2A`
  - Body ink: `#253041` / `#334155`

## Standard Page Chrome & Safe Zones
- **Top Header (`48, 36`)**:
  - `simple-icons/instagram` at `x="48" y="42" width="26" height="26" fill="#0F2342"`
  - Display handle (`<IG_HANDLE>`, loaded from `.env` `INSTAGRAM_USERNAME`) at `x="84" y="63" font-size="22" font-weight="700" fill="#0F2342"`
  - 3-segment tricolour underline at `y="76"` (`#E8540D`, `#D5CBB8`, `#137A2A`)
  - Top-right pill (`02 / 10` or topic badge) inside `x=780..1032, y=38..74`
- **Safe Content Window**: `x = 56..1024` (`width = 968`), `y = 108..1245` (`height = 1137`).
- **Bottom Footer (`y = 1288, height = 62`)**:
  - Solid `#0F2342` bar (`y=1288..1350`) with 4px tricolour strip across `y=1288` (`360px` each: `#E8540D`, `#FAF5EB`, `#137A2A`)
  - Centered footer text (`x="540" y="1327"`, `17px`, `#FAF5EB`, `letter-spacing="2.4"`)
- **Watermark Cleaner Safe Zone**: Keep `x=680..1080, y=1230..1350` clear of badges, page numbers, or logos so `WatermarkRemoverEngine` leaves graphics untouched.

## Stored Assets (Supabase Storage & Local Template)
- **Local template folder**: `<PPT_MASTER_DIR>\templates\local\brands\default\` (`theme.json`, `brand_slide_bg.png`, `brand_cover_bg.png`, plus `spare_cover_ivory_globe_bg.png` and `spare_cover_navy_gold_bg.png`).
- **Supabase Storage (`config/brand-theme/default/` inside your configured bucket)**:
  - `config/brand-theme/default/brand_slide_bg.png` (`1080×1350`)
  - `config/brand-theme/default/brand_cover_bg.png` (`1080×1350`)
  - `config/brand-theme/default/theme.json`
  - Spares preserved: `spare_cover_ivory_globe_bg.png`, `spare_cover_navy_gold_bg.png`
- **Postgres Table SQL**: `brand_themes` schema lives in `supabase/schema.sql`.
