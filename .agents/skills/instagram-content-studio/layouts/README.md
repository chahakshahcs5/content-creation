# Mode Layout Library

One SVG template per layout family, all `1080 × 1350` with the fixed brand chrome
(parchment background, ribbons, header, title block, footer). Templates are starting
points: copy one, replace the sample content, keep the chrome.

Every mode maps to one or more families (rotate between them so posts on the same
mode differ). Full mode definitions live in `references/content-pillars-and-topics.md`.

| Mode | Layout templates |
|---|---|
| `Explainer` | editorial_split, process_flow |
| `What Is This?` | editorial_split, hero_stat |
| `How It Works` | process_flow, before_after |
| `Simplified` | editorial_split, checklist |
| `Knowledge` | kpi_grid, big_index |
| `Glossary` | comparison_table, checklist |
| `FAQ` | checklist, comparison_table |
| `Cheat Sheet` | kpi_grid, comparison_table |
| `Data` | bar_compare, donut_share |
| `Statistics` | kpi_grid, comparison_table |
| `Analytical` | editorial_split, bar_compare |
| `Facts` | big_index, kpi_grid |
| `Myth vs Fact` | myth_fact |
| `Fact Check` / `Data Check` | comparison_table |
| `One Number Decoded` | hero_stat, editorial_split |
| `Paradox` | before_after, hero_stat |
| `Ranking` / `Top N` | big_index, bar_compare |
| `Comparison` | comparison_table, before_after |
| `Timeline` | timeline_vertical, timeline_horizontal |
| `Before / After` | before_after |
| `Then vs Now` | before_after, bar_compare |
| `Roadmap` / `What's Next` | timeline_horizontal, checklist |
| `State of Play` | kpi_grid, editorial_split |
| `Insights` | editorial_split, winners_losers |
| `Why It Matters` | editorial_split, winners_losers |
| `Winners & Losers` | winners_losers |
| `Case Study` | editorial_split, timeline_vertical |
| `Profile` | quote_pull, timeline_vertical |
| `Quote` | quote_pull |
| `Counterpoint` | before_after, editorial_split |
| `Deep Dive` | editorial_split, bar_compare, comparison_table |
| `Policy Primer` | checklist, comparison_table |
| `Budget Breakdown` | donut_share, comparison_table |
| `Cost of X` | hero_stat, bar_compare |
| `Checklist` | checklist |
| `Map` | map_callouts |
| `Quiz` | comparison_table |

## Covers & closings

* Covers: `cover_hero.svg`, `cover_split.svg`, `cover_question.svg`
* Closings: `closing_verdict_sources.svg`, `closing_takeaway.svg`

## Usage

1. Copy the template into the project's `svg_output/` as `NN_topic.svg`.
2. Replace every sample label/number with real researched content - keep the composition.
3. Adapt: swap a card for a table, add rows to bars, drop a module if the slide gets crowded.
4. Validate each file (must exit 0):
   ```
   python "skills\ppt-master\scripts\svg_quality_checker.py" "projects\<slug>_20261217\svg_output\NN_topic.svg" --quick-generate --canonical-authoring --stage final --json
   ```

Templates use neutral placeholder copy (`Headline metric`, `42%`, `Label`) - never real statistics.
