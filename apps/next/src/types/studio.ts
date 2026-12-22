export type CategorySlug =
  | 'understanding'
  | 'data-evidence'
  | 'change-over-time'
  | 'people-interpretation'
  | 'practical';

export type KeywordSlug =
  | 'explainer'
  | 'what-is-this'
  | 'how-it-works'
  | 'simplified'
  | 'knowledge'
  | 'glossary'
  | 'faq'
  | 'cheat-sheet'
  | 'data'
  | 'statistics'
  | 'analytical'
  | 'facts'
  | 'myth-vs-fact'
  | 'fact-check'
  | 'one-number-decoded'
  | 'paradox'
  | 'ranking-top-n'
  | 'comparison'
  | 'timeline'
  | 'before-after'
  | 'then-vs-now'
  | 'roadmap'
  | 'state-of-play'
  | 'insights'
  | 'why-it-matters'
  | 'winners-losers'
  | 'case-study'
  | 'profile'
  | 'quote'
  | 'counterpoint'
  | 'deep-dive'
  | 'policy-primer'
  | 'budget-breakdown'
  | 'cost-of-x'
  | 'checklist'
  | 'map'
  | 'quiz';

export type TemplateKind = 'ppt' | 'infographic';
export type ProjectKind = 'ppt' | 'infographic' | 'cover';

export type PptVariantKey = 'editorial-signature' | 'data-visual-grid' | 'executive-brief';
export type InfographicVariantKey = 'broadsheet' | 'bento' | 'split' | 'dashboard' | 'matrix';
export type VariantKey = PptVariantKey | InfographicVariantKey;

export type CoverStyleKey =
  | 'hero'
  | 'split'
  | 'spotlight'
  | 'diagonal'
  | 'sidebar'
  | 'journal'
  | 'badge'
  | 'masthead'
  | 'monograph'
  | 'blueprint'
  | 'dashboard'
  | 'index'
  | 'frame'
  | 'quote-card'
  | 'custom';
export type CoverMode = 'dynamic' | 'custom' | 'none';

export type AspectRatioPreset = '4:5' | '1:1' | '9:16' | '16:9' | '4:3' | 'a4' | 'custom';
export type Orientation = 'portrait' | 'square' | 'landscape';
export type ThemePolarity = 'auto' | 'light' | 'dark';

export type ExportFormat = 'pptx' | 'pdf' | 'png' | 'jpg' | 'svg' | 'html' | 'json' | 'zip';

export interface AspectSpec {
  key: AspectRatioPreset;
  label: string;
  width: number;
  height: number;
  pptxWidthIn: number;
  pptxHeightIn: number;
  orientation: Orientation;
  ratioText: string;
}

export interface CategorySpec {
  slug: CategorySlug;
  name: string;
  description: string;
}

export interface VariantSpec<K extends string = string> {
  key: K;
  name: string;
  description: string;
}

export interface ThemePalette {
  canvasBg: string;
  canvasBgAlt: string;
  surfaceBg: string;
  surfaceBorder: string;
  ink: string;
  inkStrong: string;
  body: string;
  muted: string;
  accent: string;
  secondary: string;
  gold: string;
  hairline: string;
  footerBg: string;
  footerInk: string;
}

export type ThemePattern =
  | 'radial-swoosh'
  | 'blueprint-grid'
  | 'orb-glow'
  | 'swiss-dots'
  | 'soft-arcs'
  | 'masthead-lines'
  | 'diagonal-mesh'
  | 'aurora-mesh'
  | 'warm-gradient-wash'
  | 'bauhaus-blocks'
  | 'topographic'
  | 'cyber-grid'
  | 'editorial-frame'
  | 'halftone-wave'
  | 'iso-diamonds'
  | 'split-duotone'
  | 'notebook-grid'
  | 'retro-sunburst'
  | 'memphis-play'
  | 'botanical-arches'
  | 'newspaper-columns'
  | 'terminal-scan'
  | 'gradient-mesh-aura'
  | 'mosaic-checker'
  | 'kinetic-stripe'
  | 'ticket-stub'
  | 'zen-waves'
  | 'architect-draft'
  | 'risograph-grain'
  | 'comic-halftone'
  | 'celestial-orbit'
  | 'data-table'
  | 'quote-wall'
  | 'circuit-trace'
  | 'stamp-seal'
  | 'map-contour'
  | 'signal-bars'
  | 'none';

export type ThemeChromeStyle =
  | 'classic'
  | 'editorial-lens'
  | 'pill-float'
  | 'minimal-clean'
  | 'brutalist-box'
  | 'magazine-masthead'
  | 'terminal-hud'
  | 'ribbon-split';

export type ThemeCardStyle =
  | 'rounded'
  | 'brutalist-shadow'
  | 'glass-frost'
  | 'editorial-flat'
  | 'left-accent-bar'
  | 'notebook-ruled'
  | 'ticket-notch'
  | 'double-frame';

export type ThemeFontStyle =
  | 'modern-sans'
  | 'editorial-serif'
  | 'condensed-poster'
  | 'tech-mono';

export interface ThemeConfigSpec {
  pattern?: ThemePattern;
  chromeStyle?: ThemeChromeStyle;
  cardStyle?: ThemeCardStyle;
  fontStyle?: ThemeFontStyle;
  scrimOpacity?: number;
}

export interface BrandThemeRecord {
  id?: string;
  brand_key: string;
  name: string;
  description: string;
  style_family: string;
  handle: string;
  brand_name: string;
  polarity: ThemePolarity;
  active_cover_style: CoverStyleKey;
  cover_bg_path: string;
  cover_bg_url: string;
  spare_cover_bg_path?: string | null;
  spare_cover_bg_url?: string | null;
  slide_bg_path: string;
  slide_bg_url: string;
  logo_path?: string | null;
  logo_url?: string | null;
  palette: ThemePalette;
  theme_config: ThemeConfigSpec;
  recommended_keywords: string[];
  is_builtin: boolean;
  is_custom: boolean;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CoverMetric {
  value: string;
  label: string;
}

export interface CoverData {
  style?: CoverStyleKey;
  kicker: string;
  title: string;
  subtitle: string;
  badge?: string;
  metrics: CoverMetric[];
}

export interface SlideItem {
  code: string;
  title: string;
  body: string;
  tag?: string;
  pct?: number;
}

export interface SlideColumn {
  heading: string;
  points: string[];
}

export interface SlideBar {
  label: string;
  pct: number;
  display: string;
}

export type SlideLayoutType =
  | 'hero_stat'
  | 'editorial_split'
  | 'kpi_grid'
  | 'process_flow'
  | 'timeline'
  | 'comparison_table'
  | 'before_after'
  | 'myth_fact'
  | 'winners_losers'
  | 'bar_compare'
  | 'donut_share'
  | 'map_callouts'
  | 'quote_pull'
  | 'paradox_clash'
  | 'checklist'
  | 'quiz_question'
  | 'quiz_answer'
  | 'big_index';

export interface SlideData {
  id: string;
  layout: SlideLayoutType;
  eyebrow: string;
  title: string;
  subtitle?: string;
  heroValue?: string;
  heroLabel?: string;
  items?: SlideItem[];
  leftColumn?: SlideColumn;
  rightColumn?: SlideColumn;
  bars?: SlideBar[];
  note?: string;
}

export interface ClosingData {
  eyebrow: string;
  title: string;
  takeaway: string;
  sources: string[];
  cta: string;
}

export interface InfographicData {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroMetric: CoverMetric;
  visualType: string;
  pillars: SlideItem[];
  leftColumn: SlideColumn;
  rightColumn: SlideColumn;
  steps: SlideItem[];
  bars: SlideBar[];
  takeaway: string;
  sources: string[];
}

export interface StudioMeta {
  modeLabel: string;
  issueCode: string;
  footerText: string;
  closingFooterText: string;
}

export interface StudioPayload {
  keywordSlug: KeywordSlug;
  keywordName: string;
  categorySlug: CategorySlug;
  categoryName: string;
  variantKey: string;
  topic: string;
  meta: StudioMeta;
  includeCover: boolean;
  slideCount: number;
  cover: CoverData | null;
  slides: SlideData[];
  closing: ClosingData;
  infographic: InfographicData;
}

export interface KeywordSpec {
  num: number;
  slug: KeywordSlug;
  name: string;
  categorySlug: CategorySlug;
  categoryName: string;
  description: string;
  triggers: string[];
  visualMotif: string;
  recommendedThemes: string[];
  modeScript: string;
  sampleTopic: string;
  sampleData: {
    topic: string;
    meta: StudioMeta;
    cover: CoverData;
    heroMetric: CoverMetric;
    pillars: SlideItem[];
    leftColumn: SlideColumn;
    rightColumn: SlideColumn;
    steps: SlideItem[];
    bars: SlideBar[];
    sources: string[];
  };
}

export interface TemplateRecord {
  id?: string;
  slug: string;
  keyword_slug: KeywordSlug;
  keyword_name: string;
  category_slug: CategorySlug;
  category_name: string;
  kind: TemplateKind;
  variant_key: VariantKey;
  variant_name?: string;
  name: string;
  description: string;
  default_slide_count: number;
  min_slides: number;
  max_slides: number;
  supported_aspects: string[];
  recommended_themes: string[];
  tags: string[];
  default_data?: StudioPayload;
  schema_spec?: Record<string, unknown>;
  pptx_storage_path?: string | null;
  preview_urls?: string[];
  is_builtin: boolean;
  usage_count?: number;
}

export interface CoverTemplateRecord {
  id?: string;
  slug: string;
  keyword_slug: KeywordSlug;
  keyword_name: string;
  category_slug: CategorySlug;
  name: string;
  style_key: CoverStyleKey;
  description: string;
  image_path?: string | null;
  image_url?: string | null;
  default_cover_data: CoverData;
  is_builtin: boolean;
  is_custom: boolean;
  created_at?: string;
}

export interface BrandingConfig {
  brandingEnabled: boolean;
  backgroundEnabled: boolean;
  brandHandle: string;
  brandName: string;
  brandLogoUrl?: string | null;
  customBgUrl?: string | null;
  customBgColor?: string | null;
  polarity: ThemePolarity;
  accentOverride?: string | null;
  secondaryOverride?: string | null;
  goldOverride?: string | null;
  inkOverride?: string | null;
  coverColors?: {
    canvasBg?: string | null;
    accent?: string | null;
    secondary?: string | null;
    gold?: string | null;
    ink?: string | null;
  } | null;
  scrimOpacity?: number;
}

export interface ProjectExportItem {
  format: ExportFormat;
  url: string;
  path?: string;
  sizeBytes?: number;
  createdAt: string;
}

export interface GeneratedProjectRecord {
  id: string;
  title: string;
  topic: string;
  kind: ProjectKind;
  keyword_slug: KeywordSlug;
  template_id?: string | null;
  template_slug?: string | null;
  variant_key: string;
  theme_id?: string | null;
  theme_key?: string | null;
  cover_id?: string | null;
  cover_mode: CoverMode;
  aspect_ratio: string;
  canvas_width: number;
  canvas_height: number;
  slide_count: number;
  branding_enabled: boolean;
  background_enabled: boolean;
  brand_config: BrandingConfig;
  input_data: StudioPayload;
  exports: ProjectExportItem[];
  post_id?: string | null;
  created_at: string;
  updated_at: string;
}
