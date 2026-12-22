import type { CoverStyleKey } from './studio';

export type BlockCategoryId =
  | 'typography'
  | 'kpi'
  | 'charts'
  | 'compare'
  | 'process'
  | 'time'
  | 'media'
  | 'social'
  | 'flair';

export type BlockType =
  // 1. Typography & Editorial (8)
  | 'headline'
  | 'subhead_lead'
  | 'big_numeral'
  | 'pull_quote'
  | 'callout_banner'
  | 'rich_bullets'
  | 'glossary_rows'
  | 'source_strip'
  | 'data_table'
  | 'footnote_key'
  | 'mini_card_stack'
  // 2. Hero KPI & Spotlight Numbers (7)
  | 'hero_stat'
  | 'stacked_stats_card'
  | 'kpi_strip'
  | 'metric_ticker'
  | 'equation_formula'
  | 'progress_bars_card'
  | 'ratio_compare'
  // 3. Data Charts & Distributions (14)
  | 'bar_chart'
  | 'stacked_bar'
  | 'donut_chart'
  | 'gauge_dial'
  | 'waffle_grid'
  | 'trend_line'
  | 'sparkline_table'
  | 'funnel_pyramid'
  | 'scatter_bubble'
  | 'radar_spider'
  | 'waterfall_chart'
  | 'treemap_grid'
  | 'pictograph_units'
  | 'slope_chart'
  // 4. Comparison, Debate & Frameworks (8)
  | 'versus_split'
  | 'myth_fact'
  | 'winners_losers'
  | 'scorecard_matrix'
  | 'paradox_clash'
  | 'quadrant_2x2'
  | 'venn_diagram'
  | 'spectrum_slider'
  | 'delta_arrow_strip'
  // 5. Process, Systems & Hierarchy (8)
  | 'process_flow'
  | 'cycle_loop'
  | 'layer_stack'
  | 'hub_spoke_diagram'
  | 'decision_tree'
  | 'pros_cons_scale'
  | 'mind_map'
  | 'swot_grid'
  // 6. Time, Roadmaps & Progress (5)
  | 'timeline_track'
  | 'roadmap_gantt'
  | 'dumbbell_delta'
  | 'calendar_heatmap'
  | 'countdown_milestone'
  // 7. Media, Visuals & Geography (5)
  | 'image_frame'
  | 'image_collage'
  | 'image_text_split'
  | 'motif_art'
  | 'geo_callouts'
  // 8. Social, Narrative & Interactive (7)
  | 'checklist'
  | 'quiz_card'
  | 'social_cta_card'
  | 'profile_card'
  | 'chat_dialogue'
  | 'poll_card'
  | 'headline_card'
  // 9. Icons, Badges & Structural Flair (7)
  | 'icon_grid'
  | 'badge_row'
  | 'rating_meter'
  | 'divider_rule'
  | 'spacer'
  | 'accent_shape'
  | 'numbered_banner';

export type LookVariantKey =
  | 'theme-default'
  | 'editorial-open'
  | 'accent-punch'
  | 'secondary-punch'
  | 'dark-invert'
  | 'soft-tint'
  | 'gradient-vivid'
  | 'duotone-header'
  | 'brutalist-pop'
  | 'glass-frost'
  | 'outline-wire'
  | 'gold-luxe';

export interface BlockColorConfig {
  bgOverride?: string | null;
  fgOverride?: string | null;
  accentOverride?: string | null;
  secondaryOverride?: string | null;
  borderOverride?: string | null;
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'pill';
  padding?: 'none' | 'tight' | 'normal' | 'spacious';
  accentBar?: 'none' | 'top' | 'left' | 'bottom';
  emphasis?: 'subtle' | 'standard' | 'bold' | 'hero';
  align?: 'start' | 'center' | 'end';
  autoContrast?: boolean;
}

export interface BlockVariantSpec {
  key: string;
  label: string;
  description: string;
  defaultLook?: LookVariantKey;
  tags?: string[];
}

export interface BlockFieldSchema {
  key: string;
  label: string;
  type:
    | 'text'
    | 'textarea'
    | 'number'
    | 'boolean'
    | 'select'
    | 'image'
    | 'string_list'
    | 'item_list'
    | 'bar_list'
    | 'pair_columns'
    | 'series_list'
    | 'matrix_data'
    | 'image_list';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  hint?: string;
  min?: number;
  max?: number;
}

export interface BlockSpec {
  type: BlockType;
  category: BlockCategoryId;
  name: string;
  shortDesc: string;
  wave: 'A' | 'B';
  defaultSpan: number;
  minSpan: number;
  defaultHeightWeight: number;
  defaultVariant: string;
  defaultLook: LookVariantKey;
  variants: BlockVariantSpec[];
  fields: BlockFieldSchema[];
  defaultData: Record<string, unknown>;
  bindingSuggestions: string[];
  tags: string[];
}

export interface BlockNode {
  id: string;
  type: BlockType;
  variant: string;
  lookVariant: LookVariantKey;
  span: number; // 1..12
  binding?: string | null;
  data: Record<string, unknown>;
  style?: BlockColorConfig;
  visibility?: {
    hideInLandscape?: boolean;
    hideInPortrait?: boolean;
  };
}

export interface SlideRow {
  id: string;
  heightWeight: number; // relative flex weight (e.g. 0.4..6)
  gap?: number;
  stackOnPortrait?: boolean;
  blocks: BlockNode[];
}

export type SlideBackdropMode =
  | 'inherit'
  | 'inverted'
  | 'accent-flood'
  | 'secondary-flood'
  | 'custom-color'
  | 'custom-image';

export interface SlideBackdropSpec {
  mode: SlideBackdropMode;
  color?: string | null;
  imageUrl?: string | null;
  scrimOpacity?: number;
  patternOverride?: string | null;
}

export interface BlockSlideDoc {
  id: string;
  role: 'cover' | 'content' | 'section-break' | 'closing';
  name?: string;
  coverStyleOverride?: CoverStyleKey | 'blocks';
  backdrop?: SlideBackdropSpec;
  padding?: 'tight' | 'normal' | 'spacious' | 'bleed';
  rowGap?: 'tight' | 'normal' | 'spacious';
  hideChrome?: boolean;
  rows: SlideRow[];
}

export interface TemplateDataSlot {
  key: string;
  label: string;
  type: 'text' | 'metric' | 'list' | 'bars' | 'columns' | 'image';
  required?: boolean;
  defaultValue?: unknown;
}

export interface BlockTemplateDoc {
  schemaVersion: 2;
  kind: 'ppt' | 'infographic';
  title?: string;
  description?: string;
  defaultAspect: string;
  recommendedThemes: string[];
  dataSlots: TemplateDataSlot[];
  slides: BlockSlideDoc[];
}

export interface BlockTemplateRecord {
  id?: string;
  slug: string;
  keyword_slug: string;
  keyword_name: string;
  category_slug: string;
  category_name: string;
  kind: 'ppt' | 'infographic';
  variant_key: string;
  name: string;
  description: string;
  default_slide_count: number;
  min_slides: number;
  max_slides: number;
  supported_aspects: string[];
  recommended_themes: string[];
  tags: string[];
  block_schema: BlockTemplateDoc;
  is_builtin: boolean;
  usage_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ComputedBlockBox {
  block: BlockNode;
  rowId: string;
  rowIndex: number;
  colStart: number; // 0..11
  colSpan: number;
  x: number;
  y: number;
  w: number;
  h: number;
  safeZoneOverlap: boolean;
}

export interface SlideLayoutResult {
  boxes: ComputedBlockBox[];
  contentRect: { x: number; y: number; w: number; h: number };
  rowBounds: Array<{ rowId: string; rowIndex: number; y: number; h: number; isStacked: boolean }>;
  warnings: Array<{ blockId: string; level: 'info' | 'warn'; message: string }>;
}
