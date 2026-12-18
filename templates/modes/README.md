# 37 Instagram Carousel Content Mode Templates & Generators

All 37 content modes from [content-pillars-and-topics.md](../../.agents/skills/instagram-content-studio/references/content-pillars-and-topics.md) are implemented as standalone, data-driven HTML/SVG-to-PNG-to-PPTX scripts (`1080×1350` portrait carousels packaged into `10in × 12.5in` `.pptx` decks), backed by `_brand_engine.py`.

## Design & Technical Guarantees

- **10–20 Slide Range Enforced**: Default templates contain **10–14 slides** and support appending `extra_slides` (up to `MAX_CAROUSEL_SLIDES = 20`) inside any JSON input.
- **Visually Unique Editorial Infographics**: Open-canvas layouts tailored to each mode's structure—custom SVG charts (funnel, seesaw, dumbbell plot, smiling curve, semicircular gauges, concentric ripples, Gannt tracks, 10×10 paise waffle grid, corridor map SVG, broadsheet quotes, quiz reveal pairs) with zero boxy card-grid cloning.
- **Instagram-Legible Typography**: Generous font hierarchy built for mobile feeds (`>= 21–24px` body, `>= 18–19px` minimum badges/labels, `46–48px` titles, `62–136px` cover & spotlight numerals).
- **Dynamic Background & Auto-Contrast**: Every script accepts `--bg`, `--cover-bg`, `--theme auto|light|dark`, and JSON `"background"` settings—automatically analyzing image luminance to adjust foreground text and diagram palette polarity.
- **Watermark Safe Zone**: Layout footers stay clear of bottom-right `x >= 680, y >= 1230` (`WatermarkRemoverEngine` check: `watermark_triggered=False`), and Playwright verifies `overflowX / overflowY <= 2px` before packaging.

## Dynamic Usage Guide

### Build with a Custom JSON & Custom Background
```powershell
python templates/modes/scripts/mode_01_explainer.py `
  --input my_topic.json `
  --bg C:\path\to\custom_bg.png `
  --cover-bg C:\path\to\custom_cover.png `
  --theme auto `
  --out output/my_carousel.pptx
```

### Generate Editable JSON Schema for Any Mode
```powershell
python templates/modes/scripts/mode_17_ranking_top_n.py --dump-schema topic_schema.json
```

### Parallel Batch Rebuild
```powershell
python templates/modes/scripts/_batch_runner.py mode_*.py --workers 2
```

## Complete 37-Mode Inventory

| # | Mode | Generator Script | Schema JSON | Template PPTX | Default Slides | Size (KB) |
|---|---|---|---|---|---|---|
| 01 | Explainer | [mode_01_explainer.py](./scripts/mode_01_explainer.py) | [01_explainer.schema.json](./schemas/01_explainer.schema.json) | [01_Explainer_Template.pptx](./pptx/01_Explainer_Template.pptx) | 12 | 7210.7 |
| 02 | What Is This? | [mode_02_what_is_this.py](./scripts/mode_02_what_is_this.py) | [02_what_is_this.schema.json](./schemas/02_what_is_this.schema.json) | [02_What_Is_This_Template.pptx](./pptx/02_What_Is_This_Template.pptx) | 10 | 5728.9 |
| 03 | How It Works | [mode_03_how_it_works.py](./scripts/mode_03_how_it_works.py) | [03_how_it_works.schema.json](./schemas/03_how_it_works.schema.json) | [03_How_It_Works_Template.pptx](./pptx/03_How_It_Works_Template.pptx) | 10 | 5522.9 |
| 04 | Simplified | [mode_04_simplified.py](./scripts/mode_04_simplified.py) | [04_simplified.schema.json](./schemas/04_simplified.schema.json) | [04_Simplified_Template.pptx](./pptx/04_Simplified_Template.pptx) | 10 | 5387.2 |
| 05 | Knowledge | [mode_05_knowledge.py](./scripts/mode_05_knowledge.py) | [05_knowledge.schema.json](./schemas/05_knowledge.schema.json) | [05_Knowledge_Template.pptx](./pptx/05_Knowledge_Template.pptx) | 10 | 5457.5 |
| 06 | Glossary | [mode_06_glossary.py](./scripts/mode_06_glossary.py) | [06_glossary.schema.json](./schemas/06_glossary.schema.json) | [06_Glossary_Template.pptx](./pptx/06_Glossary_Template.pptx) | 10 | 5565.1 |
| 07 | FAQ | [mode_07_faq.py](./scripts/mode_07_faq.py) | [07_faq.schema.json](./schemas/07_faq.schema.json) | [07_FAQ_Template.pptx](./pptx/07_FAQ_Template.pptx) | 10 | 5434.3 |
| 08 | Cheat Sheet | [mode_08_cheat_sheet.py](./scripts/mode_08_cheat_sheet.py) | [08_cheat_sheet.schema.json](./schemas/08_cheat_sheet.schema.json) | [08_Cheat_Sheet_Template.pptx](./pptx/08_Cheat_Sheet_Template.pptx) | 10 | 5375.0 |
| 09 | Data | [mode_09_data.py](./scripts/mode_09_data.py) | [09_data.schema.json](./schemas/09_data.schema.json) | [09_Data_Template.pptx](./pptx/09_Data_Template.pptx) | 10 | 5340.2 |
| 10 | Statistics | [mode_10_statistics.py](./scripts/mode_10_statistics.py) | [10_statistics.schema.json](./schemas/10_statistics.schema.json) | [10_Statistics_Template.pptx](./pptx/10_Statistics_Template.pptx) | 10 | 5406.7 |
| 11 | Analytical | [mode_11_analytical.py](./scripts/mode_11_analytical.py) | [11_analytical.schema.json](./schemas/11_analytical.schema.json) | [11_Analytical_Template.pptx](./pptx/11_Analytical_Template.pptx) | 10 | 5384.2 |
| 12 | Facts | [mode_12_facts.py](./scripts/mode_12_facts.py) | [12_facts.schema.json](./schemas/12_facts.schema.json) | [12_Facts_Template.pptx](./pptx/12_Facts_Template.pptx) | 10 | 5349.2 |
| 13 | Myth vs Fact | [mode_13_myth_vs_fact.py](./scripts/mode_13_myth_vs_fact.py) | [13_myth_vs_fact.schema.json](./schemas/13_myth_vs_fact.schema.json) | [13_Myth_Vs_Fact_Template.pptx](./pptx/13_Myth_Vs_Fact_Template.pptx) | 10 | 5328.9 |
| 14 | Fact Check | [mode_14_fact_check.py](./scripts/mode_14_fact_check.py) | [14_fact_check.schema.json](./schemas/14_fact_check.schema.json) | [14_Fact_Check_Template.pptx](./pptx/14_Fact_Check_Template.pptx) | 10 | 5381.7 |
| 15 | One Number Decoded | [mode_15_one_number_decoded.py](./scripts/mode_15_one_number_decoded.py) | [15_one_number_decoded.schema.json](./schemas/15_one_number_decoded.schema.json) | [15_One_Number_Decoded_Template.pptx](./pptx/15_One_Number_Decoded_Template.pptx) | 10 | 5403.2 |
| 16 | Paradox | [mode_16_paradox.py](./scripts/mode_16_paradox.py) | [16_paradox.schema.json](./schemas/16_paradox.schema.json) | [16_Paradox_Template.pptx](./pptx/16_Paradox_Template.pptx) | 10 | 5384.6 |
| 17 | Ranking / Top N | [mode_17_ranking_top_n.py](./scripts/mode_17_ranking_top_n.py) | [17_ranking_top_n.schema.json](./schemas/17_ranking_top_n.schema.json) | [17_Ranking_Top_N_Template.pptx](./pptx/17_Ranking_Top_N_Template.pptx) | 11 | 5934.5 |
| 18 | Comparison | [mode_18_comparison.py](./scripts/mode_18_comparison.py) | [18_comparison.schema.json](./schemas/18_comparison.schema.json) | [18_Comparison_Template.pptx](./pptx/18_Comparison_Template.pptx) | 10 | 5464.5 |
| 19 | Timeline | [mode_19_timeline.py](./scripts/mode_19_timeline.py) | [19_timeline.schema.json](./schemas/19_timeline.schema.json) | [19_Timeline_Template.pptx](./pptx/19_Timeline_Template.pptx) | 10 | 5594.0 |
| 20 | Before / After | [mode_20_before_after.py](./scripts/mode_20_before_after.py) | [20_before_after.schema.json](./schemas/20_before_after.schema.json) | [20_Before_After_Template.pptx](./pptx/20_Before_After_Template.pptx) | 10 | 5489.4 |
| 21 | Then vs Now | [mode_21_then_vs_now.py](./scripts/mode_21_then_vs_now.py) | [21_then_vs_now.schema.json](./schemas/21_then_vs_now.schema.json) | [21_Then_Vs_Now_Template.pptx](./pptx/21_Then_Vs_Now_Template.pptx) | 10 | 5429.8 |
| 22 | Roadmap / What's Next | [mode_22_roadmap.py](./scripts/mode_22_roadmap.py) | [22_roadmap.schema.json](./schemas/22_roadmap.schema.json) | [22_Roadmap_Template.pptx](./pptx/22_Roadmap_Template.pptx) | 10 | 5413.6 |
| 23 | State of Play | [mode_23_state_of_play.py](./scripts/mode_23_state_of_play.py) | [23_state_of_play.schema.json](./schemas/23_state_of_play.schema.json) | [23_State_Of_Play_Template.pptx](./pptx/23_State_Of_Play_Template.pptx) | 10 | 5485.6 |
| 24 | Insights | [mode_24_insights.py](./scripts/mode_24_insights.py) | [24_insights.schema.json](./schemas/24_insights.schema.json) | [24_Insights_Template.pptx](./pptx/24_Insights_Template.pptx) | 10 | 5536.2 |
| 25 | Why It Matters | [mode_25_why_it_matters.py](./scripts/mode_25_why_it_matters.py) | [25_why_it_matters.schema.json](./schemas/25_why_it_matters.schema.json) | [25_Why_It_Matters_Template.pptx](./pptx/25_Why_It_Matters_Template.pptx) | 10 | 5437.9 |
| 26 | Winners & Losers | [mode_26_winners_losers.py](./scripts/mode_26_winners_losers.py) | [26_winners_losers.schema.json](./schemas/26_winners_losers.schema.json) | [26_Winners_Losers_Template.pptx](./pptx/26_Winners_Losers_Template.pptx) | 10 | 5437.9 |
| 27 | Case Study | [mode_27_case_study.py](./scripts/mode_27_case_study.py) | [27_case_study.schema.json](./schemas/27_case_study.schema.json) | [27_Case_Study_Template.pptx](./pptx/27_Case_Study_Template.pptx) | 10 | 5466.7 |
| 28 | Profile | [mode_28_profile.py](./scripts/mode_28_profile.py) | [28_profile.schema.json](./schemas/28_profile.schema.json) | [28_Profile_Template.pptx](./pptx/28_Profile_Template.pptx) | 10 | 5427.3 |
| 29 | Quote | [mode_29_quote.py](./scripts/mode_29_quote.py) | [29_quote.schema.json](./schemas/29_quote.schema.json) | [29_Quote_Template.pptx](./pptx/29_Quote_Template.pptx) | 10 | 5695.1 |
| 30 | Counterpoint | [mode_30_counterpoint.py](./scripts/mode_30_counterpoint.py) | [30_counterpoint.schema.json](./schemas/30_counterpoint.schema.json) | [30_Counterpoint_Template.pptx](./pptx/30_Counterpoint_Template.pptx) | 10 | 5550.0 |
| 31 | Deep Dive | [mode_31_deep_dive.py](./scripts/mode_31_deep_dive.py) | [31_deep_dive.schema.json](./schemas/31_deep_dive.schema.json) | [31_Deep_Dive_Template.pptx](./pptx/31_Deep_Dive_Template.pptx) | 14 | 7604.7 |
| 32 | Policy Primer | [mode_32_policy_primer.py](./scripts/mode_32_policy_primer.py) | [32_policy_primer.schema.json](./schemas/32_policy_primer.schema.json) | [32_Policy_Primer_Template.pptx](./pptx/32_Policy_Primer_Template.pptx) | 10 | 5425.9 |
| 33 | Budget Breakdown | [mode_33_budget_breakdown.py](./scripts/mode_33_budget_breakdown.py) | [33_budget_breakdown.schema.json](./schemas/33_budget_breakdown.schema.json) | [33_Budget_Breakdown_Template.pptx](./pptx/33_Budget_Breakdown_Template.pptx) | 10 | 5384.5 |
| 34 | Cost of X | [mode_34_cost_of_x.py](./scripts/mode_34_cost_of_x.py) | [34_cost_of_x.schema.json](./schemas/34_cost_of_x.schema.json) | [34_Cost_Of_X_Template.pptx](./pptx/34_Cost_Of_X_Template.pptx) | 10 | 5442.4 |
| 35 | Checklist | [mode_35_checklist.py](./scripts/mode_35_checklist.py) | [35_checklist.schema.json](./schemas/35_checklist.schema.json) | [35_Checklist_Template.pptx](./pptx/35_Checklist_Template.pptx) | 10 | 5505.4 |
| 36 | Map | [mode_36_map.py](./scripts/mode_36_map.py) | [36_map.schema.json](./schemas/36_map.schema.json) | [36_Map_Template.pptx](./pptx/36_Map_Template.pptx) | 10 | 5475.3 |
| 37 | Quiz | [mode_37_quiz.py](./scripts/mode_37_quiz.py) | [37_quiz.schema.json](./schemas/37_quiz.schema.json) | [37_Quiz_Template.pptx](./pptx/37_Quiz_Template.pptx) | 11 | 5310.8 |
