import catalogJson from '@/data/catalog.json';
import type {
  BrandThemeRecord,
  CategorySpec,
  CoverStyleKey,
  CoverTemplateRecord,
  InfographicVariantKey,
  KeywordSlug,
  KeywordSpec,
  PptVariantKey,
  SlideData,
  StudioPayload,
  TemplateRecord,
  ThemeConfigSpec,
  ThemePalette,
  VariantSpec,
} from '@/types/studio';
interface RawCatalog {
  categories: CategorySpec[];
  keywords: KeywordSpec[];
  pptVariants: VariantSpec<PptVariantKey>[];
  infographicVariants: VariantSpec<InfographicVariantKey>[];
  coverStyles: VariantSpec<CoverStyleKey>[];
  keywordCoverEditions?: Record<string, Partial<Record<CoverStyleKey, { name: string; badge: string; description: string }>>>;
  themes: Array<{
    brand_key: string;
    name: string;
    description: string;
    style_family: string;
    polarity: 'auto' | 'light' | 'dark';
    recommended_keywords: string[];
    palette: ThemePalette;
    theme_config: ThemeConfigSpec;
  }>;
  templates: Array<{
    slug: string;
    keywordSlug: KeywordSlug;
    keywordName: string;
    categorySlug: CategorySpec['slug'];
    categoryName: string;
    kind: 'ppt' | 'infographic';
    variantKey: PptVariantKey | InfographicVariantKey;
    variantName: string;
    name: string;
    description: string;
    defaultSlideCount: number;
    minSlides: number;
    maxSlides: number;
    recommendedThemes: string[];
    tags: string[];
    modeScript: string;
  }>;
  covers: Array<{
    slug: string;
    keywordSlug: KeywordSlug;
    keywordName: string;
    categorySlug: CategorySpec['slug'];
    name: string;
    styleKey: CoverStyleKey;
    description: string;
    defaultCoverData: KeywordSpec['sampleData']['cover'];
  }>;
}

const raw = catalogJson as unknown as RawCatalog;

export const CATEGORIES: CategorySpec[] = raw.categories;
export const KEYWORDS: KeywordSpec[] = raw.keywords;
export const PPT_VARIANTS: VariantSpec<PptVariantKey>[] = raw.pptVariants;
export const INFOGRAPHIC_VARIANTS: VariantSpec<InfographicVariantKey>[] = raw.infographicVariants;
export const COVER_STYLES: VariantSpec<CoverStyleKey>[] = raw.coverStyles;
export const KEYWORD_COVER_EDITIONS = raw.keywordCoverEditions || {};

export function getKeywordCoverEdition(
  keywordSlug: KeywordSlug | string,
  styleKey: CoverStyleKey | string
): { name: string; badge: string; description: string } | null {
  return KEYWORD_COVER_EDITIONS[keywordSlug]?.[styleKey as CoverStyleKey] || null;
}

export const BUILTIN_THEMES: BrandThemeRecord[] = raw.themes.map((t, idx) => ({
  brand_key: t.brand_key,
  name: t.name,
  description: t.description,
  style_family: t.style_family,
  handle: '@content.studio',
  brand_name: 'Content Studio',
  polarity: t.polarity,
  active_cover_style: 'hero',
  cover_bg_path: '',
  cover_bg_url: '',
  slide_bg_path: '',
  slide_bg_url: '',
  palette: t.palette,
  theme_config: t.theme_config,
  recommended_keywords: t.recommended_keywords,
  is_builtin: true,
  is_custom: false,
  is_default: idx === 0,
}));

export const BUILTIN_TEMPLATES: TemplateRecord[] = raw.templates.map((t) => ({
  slug: t.slug,
  keyword_slug: t.keywordSlug,
  keyword_name: t.keywordName,
  category_slug: t.categorySlug,
  category_name: t.categoryName,
  kind: t.kind,
  variant_key: t.variantKey,
  variant_name: t.variantName,
  name: t.name,
  description: t.description,
  default_slide_count: t.defaultSlideCount,
  min_slides: t.minSlides,
  max_slides: t.maxSlides,
  supported_aspects: ['4:5', '1:1', '9:16', '16:9', '4:3', 'a4', 'custom'],
  recommended_themes: t.recommendedThemes,
  tags: t.tags,
  is_builtin: true,
}));

export const BUILTIN_COVERS: CoverTemplateRecord[] = raw.covers.map((c) => ({
  slug: c.slug,
  keyword_slug: c.keywordSlug,
  keyword_name: c.keywordName,
  category_slug: c.categorySlug,
  name: c.name,
  style_key: c.styleKey,
  description: c.description,
  default_cover_data: c.defaultCoverData,
  is_builtin: true,
  is_custom: false,
}));
