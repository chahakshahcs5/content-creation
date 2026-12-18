# Studio Design System (quick reference)

Full document: [docs/STUDIO_DESIGN_SYSTEM.md](../../../../docs/STUDIO_DESIGN_SYSTEM.md)

## Definitions - use these exactly

- **Template** = *content structure*: slide sequence, layouts, and how data/info/stats/text/media
  are arranged. (What goes where.)
- **Theme** = *background/atmosphere system*: pattern composition + chrome + card + typography +
  base palette sitting behind the content. (How it feels.) **Not** just a color combination.
- **Cover** = the front page (slide 1) composition, defined per keyword × cover layout.
- **Color/font override** = optional user customization layered on top of any theme/cover -
  it is not part of the theme.

## Rules to remember

1. Never ship a theme that differs from another only by palette. The signature
   `(pattern, chromeStyle, cardStyle, fontStyle)` must be unique across all themes.
2. A theme must still feel like itself after color overrides - identity comes from composition.
3. A new template variant must visibly change the rendered deck (layout mix, sequence, data
   presentation). Renaming a variant without changing output is a bug.
4. Templates should be content-first: KPI grids, charts, tables, timelines, matrices, dashboards.
5. Covers: every style is a distinct renderer branch in both engines; keyword art provides the
   per-keyword uniqueness.
6. The catalog is generated - edit `templates/engine/**`, then run
   `python templates/sync_engine.py` and
   `python -c "import sys; sys.path.insert(0,'templates'); from engine.catalog_data import export_catalog_json; export_catalog_json()"`.
