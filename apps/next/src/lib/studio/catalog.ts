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

export function getKeywordSpec(keywordOrSlug?: string | null): KeywordSpec {
  if (!keywordOrSlug) return KEYWORDS[0];
  const norm = keywordOrSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const exact = KEYWORDS.find(
    (k) => k.slug === norm || k.name.toLowerCase() === keywordOrSlug.trim().toLowerCase()
  );
  if (exact) return exact;
  return detectKeywordFromTopic(keywordOrSlug);
}

export function detectKeywordFromTopic(topic: string): KeywordSpec {
  const lower = (topic || '').toLowerCase();
  if (!lower.trim()) return KEYWORDS[0];
  let bestScore = -1;
  let best = KEYWORDS[0];
  for (const kw of KEYWORDS) {
    let score = 0;
    if (lower.includes(kw.name.toLowerCase())) score += 10;
    for (const trig of kw.triggers) {
      if (lower.includes(trig)) {
        score += 4 + trig.split(' ').length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = kw;
    }
  }
  return best;
}

export function buildTopicPayload(options: {
  keywordSlug?: string | null;
  topic?: string;
  userNotes?: string;
  slideCount?: number;
  includeCover?: boolean;
  variantKey?: string;
  existingPayload?: Partial<StudioPayload> | null;
}): StudioPayload {
  const {
    keywordSlug,
    topic,
    userNotes,
    slideCount = 10,
    includeCover = true,
    variantKey = 'editorial-signature',
    existingPayload,
  } = options;

  const kw = keywordSlug
    ? getKeywordSpec(keywordSlug)
    : detectKeywordFromTopic(topic || existingPayload?.topic || '');
  const sample = kw.sampleData;
  const clampedSlides = Math.max(10, Math.min(20, Math.round(slideCount)));

  const cleanTopic = (topic || existingPayload?.topic || sample.topic).trim();
  const parsedNotes = (userNotes || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);

  const pillars = sample.pillars.map((p, idx) =>
    parsedNotes[idx]
      ? {
          code: `0${idx + 1}`,
          title: parsedNotes[idx].split(':')[0]?.slice(0, 48) || p.title,
          body: parsedNotes[idx].includes(':')
            ? parsedNotes[idx].split(':').slice(1).join(':').trim()
            : parsedNotes[idx],
          tag: p.tag,
        }
      : { ...p }
  );

  const steps = sample.steps.map((s, idx) => {
    const noteLine = parsedNotes[idx + 4];
    return noteLine
      ? {
          code: `0${idx + 1}`,
          title: noteLine.split(':')[0]?.slice(0, 44) || s.title,
          body: noteLine.includes(':') ? noteLine.split(':').slice(1).join(':').trim() : noteLine,
        }
      : { ...s };
  });

  const cover = includeCover
    ? {
        style: existingPayload?.cover?.style || ('hero' as CoverStyleKey),
        kicker: existingPayload?.cover?.kicker || sample.cover.kicker,
        title: existingPayload?.cover?.title || cleanTopic,
        subtitle:
          existingPayload?.cover?.subtitle ||
          (parsedNotes[0] && parsedNotes.length > 0 && topic ? parsedNotes[0] : sample.cover.subtitle),
        badge: `${kw.name.toUpperCase()} · ${clampedSlides} SLIDES`,
        metrics: existingPayload?.cover?.metrics || sample.cover.metrics.map((m) => ({ ...m })),
      }
    : null;

  const closing = {
    eyebrow: existingPayload?.closing?.eyebrow || 'KEY TAKEAWAY & SOURCES',
    title: existingPayload?.closing?.title || `${cleanTopic}: Key Summary`,
    takeaway: existingPayload?.closing?.takeaway || (cover?.subtitle ?? sample.cover.subtitle),
    sources: existingPayload?.closing?.sources || [...sample.sources],
    cta: existingPayload?.closing?.cta || `Save & share this ${kw.name} breakdown`,
  };

  const neededInner = clampedSlides - (includeCover ? 2 : 1);
  const motif = kw.visualMotif;

  let inner: SlideData[] =
    existingPayload?.slides && existingPayload.slides.length > 0
      ? existingPayload.slides.map((s) => ({ ...s }))
      : [
          {
            id: 's-context',
            layout: 'hero_stat',
            eyebrow: 'THE ANCHOR NUMBER',
            title: `Why ${cleanTopic} Stands Out`,
            subtitle: cover?.subtitle || sample.cover.subtitle,
            heroValue: sample.heroMetric.value,
            heroLabel: sample.heroMetric.label,
            items: pillars.slice(0, 3),
          },
          {
            id: 's-pillars',
            layout: 'kpi_grid',
            eyebrow: 'CORE BREAKDOWN',
            title: `Four Building Blocks of ${kw.name}`,
            subtitle: kw.description,
            items: pillars.slice(0, 4),
          },
          {
            id: 's-contrast',
            layout:
              motif === 'myth_fact'
                ? 'myth_fact'
                : motif === 'winners_losers'
                ? 'winners_losers'
                : motif === 'before_after'
                ? 'before_after'
                : 'comparison_table',
            eyebrow: 'SIDE-BY-SIDE CONTRAST',
            title: `${sample.leftColumn.heading} vs. ${sample.rightColumn.heading}`,
            leftColumn: { ...sample.leftColumn },
            rightColumn: { ...sample.rightColumn },
            items: pillars.slice(0, 2),
          },
          {
            id: 's-flow',
            layout:
              motif === 'timeline'
                ? 'timeline'
                : motif === 'checklist'
                ? 'checklist'
                : motif === 'quiz'
                ? 'quiz_question'
                : 'process_flow',
            eyebrow: motif === 'quiz' ? 'CHALLENGE QUESTIONS' : 'STEP-BY-STEP FLOW',
            title: motif === 'quiz' ? 'Test Yourself Before Peeking' : `Tracing ${cleanTopic}`,
            items: steps.slice(0, 4),
          },
          {
            id: 's-data',
            layout:
              motif === 'donut'
                ? 'donut_share'
                : motif === 'map'
                ? 'map_callouts'
                : 'bar_compare',
            eyebrow: 'EVIDENCE & BENCHMARKS',
            title: 'Numbers & Distribution Behind the Story',
            bars: sample.bars.map((b) => ({ ...b })),
            items: sample.bars.slice(0, 4).map((b, i) => ({
              code: `0${i + 1}`,
              title: b.label,
              body: b.display,
              pct: b.pct,
            })),
          },
          ...pillars.map((p, idx) => ({
            id: `s-pillar-${idx + 1}`,
            layout: (
              motif === 'quote' && idx === 0
                ? 'quote_pull'
                : motif === 'paradox' && idx === 0
                ? 'paradox_clash'
                : motif === 'quiz' && idx === 0
                ? 'quiz_answer'
                : 'editorial_split'
            ) as SlideData['layout'],
            eyebrow: `DEEP LENS 0${idx + 1}`,
            title: p.title,
            subtitle: p.body,
            heroValue: p.tag || `0${idx + 1}`,
            heroLabel: kw.name,
            items: [
              { code: '01', title: 'Core Signal', body: p.body },
              { code: '02', title: 'Operational Context', body: steps[idx % steps.length].body },
            ],
            leftColumn: { ...sample.leftColumn },
            rightColumn: { ...sample.rightColumn },
          })),
        ];

  let padIdx = 0;
  while (inner.length < neededInner) {
    padIdx += 1;
    const st = steps[(padIdx - 1) % steps.length];
    const br = sample.bars[(padIdx - 1) % sample.bars.length];
    inner.push({
      id: `s-pad-${padIdx}`,
      layout: padIdx % 2 === 1 ? 'big_index' : 'editorial_split',
      eyebrow: `EXTENDED BRIEF · PART ${String(padIdx).padStart(2, '0')}`,
      title: `${st.title} — Deeper Context`,
      subtitle: st.body,
      heroValue: br.display,
      heroLabel: br.label,
      items: [
        { code: '01', title: st.title, body: st.body },
        { code: '02', title: br.label, body: `Key metric indicator: ${br.display}` },
      ],
    });
  }
  inner = inner.slice(0, neededInner);

  return {
    keywordSlug: kw.slug,
    keywordName: kw.name,
    categorySlug: kw.categorySlug,
    categoryName: kw.categoryName,
    variantKey,
    topic: cleanTopic,
    meta: {
      ...sample.meta,
      ...(existingPayload?.meta || {}),
      modeLabel: kw.name.toUpperCase(),
      footerText: `SWIPE TO EXPLORE · ${kw.name.toUpperCase()}`,
    },
    includeCover,
    slideCount: clampedSlides,
    cover,
    slides: inner,
    closing,
    infographic: existingPayload?.infographic || {
      eyebrow: `${kw.name.toUpperCase()} · ONE-PAGE VISUAL`,
      title: cleanTopic,
      subtitle: cover?.subtitle || sample.cover.subtitle,
      heroMetric: { ...sample.heroMetric },
      visualType: kw.visualMotif,
      pillars,
      leftColumn: { ...sample.leftColumn },
      rightColumn: { ...sample.rightColumn },
      steps,
      bars: sample.bars.map((b) => ({ ...b })),
      takeaway: closing.takeaway,
      sources: [...closing.sources],
    },
  };
}
