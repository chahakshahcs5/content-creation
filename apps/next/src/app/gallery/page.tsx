'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  Layers,
  Palette,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BUILTIN_COVERS,
  BUILTIN_TEMPLATES,
  BUILTIN_THEMES,
  CATEGORIES,
  COVER_STYLES,
  KEYWORDS,
  buildTopicPayload,
} from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import {
  renderCoverSvg,
  renderInfographicSvg,
  renderInnerSlideSvg,
} from '@/lib/studio/svg';
import {
  fetchStudioCovers,
  fetchStudioTemplates,
  fetchStudioThemes,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { TemplatePreviewModal } from '@/components/studio/previews/TemplatePreviewModal';
import { ThemePreviewModal } from '@/components/studio/previews/ThemePreviewModal';
import { CoverPreviewModal } from '@/components/studio/previews/CoverPreviewModal';
import { ModernSelect } from '@/components/ModernSelect';
import { PaletteSwatchEditor } from '@/components/studio/palette/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import type {
  AspectSpec,
  BrandThemeRecord,
  CategorySlug,
  CoverStyleKey,
  CoverTemplateRecord,
  KeywordSlug,
  TemplateKind,
  TemplateRecord,
  ThemePalette,
} from '@/types/studio';

type ShowcaseType = 'all' | 'template' | 'theme' | 'cover';
type SortOption = 'recommended' | 'name' | 'type';

type ShowcaseItem =
  | { type: 'template'; key: string; name: string; template: TemplateRecord }
  | { type: 'theme'; key: string; name: string; theme: BrandThemeRecord }
  | { type: 'cover'; key: string; name: string; cover: CoverTemplateRecord };

interface ShowcaseCard {
  key: string;
  type: 'template' | 'theme' | 'cover';
  typeLabel: string;
  badgeClass: string;
  subLabel: string;
  metaRight: string;
  eyebrow: string;
  name: string;
  description: string;
  svg: string;
  palette: ThemePalette;
  tags: string[];
  preview: () => void;
  useLabel: string;
  studioHref: string;
  browseHref: string;
  browseLabel: string;
}

const ITEMS_PER_PAGE = 18;

const TYPE_TABS: Array<{ value: ShowcaseType; label: string }> = [
  { value: 'all', label: 'Everything' },
  { value: 'template', label: 'Templates' },
  { value: 'theme', label: 'Themes' },
  { value: 'cover', label: 'Covers' },
];

export default function ShowcaseGalleryPage() {
  const [templates, setTemplates] = useState<TemplateRecord[]>(BUILTIN_TEMPLATES);
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [covers, setCovers] = useState<CoverTemplateRecord[]>(BUILTIN_COVERS);

  const [typeFilter, setTypeFilter] = useState<ShowcaseType>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');
  const [keywordFilter, setKeywordFilter] = useState<'all' | KeywordSlug>('all');
  const [templateKindFilter, setTemplateKindFilter] = useState<'all' | TemplateKind>('all');
  const [polarityFilter, setPolarityFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [styleFamilyFilter, setStyleFamilyFilter] = useState<string>('all');
  const [coverStyleFilter, setCoverStyleFilter] = useState<'all' | CoverStyleKey>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [showRatio, setShowRatio] = useState(false);
  const [page, setPage] = useState(1);

  const [activeTemplate, setActiveTemplate] = useState<TemplateRecord | null>(null);
  const [activeTheme, setActiveTheme] = useState<BrandThemeRecord | null>(null);
  const [activeCover, setActiveCover] = useState<CoverTemplateRecord | null>(null);

  useEffect(() => {
    Promise.allSettled([
      fetchStudioTemplates(),
      fetchStudioThemes(),
      fetchStudioCovers(),
    ]).then(([tplRes, thmRes, covRes]) => {
      if (tplRes.status === 'fulfilled' && tplRes.value.length > 0) setTemplates(tplRes.value);
      if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) setThemes(thmRes.value);
      if (covRes.status === 'fulfilled' && covRes.value.length > 0) setCovers(covRes.value);
    });
  }, []);

  const styleFamilies = useMemo(
    () =>
      Array.from(new Set(themes.map((t) => t.style_family || 'editorial'))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [themes]
  );

  const { counts, items } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const kwCategory = (kwSlug: string) =>
      KEYWORDS.find((k) => k.slug === kwSlug)?.categorySlug;
    const kwName = (kwSlug: string) => KEYWORDS.find((k) => k.slug === kwSlug)?.name || kwSlug;

    const matchesTemplate = (t: TemplateRecord) => {
      if (categoryFilter !== 'all' && t.category_slug !== categoryFilter) return false;
      if (keywordFilter !== 'all' && t.keyword_slug !== keywordFilter) return false;
      if (
        typeFilter === 'template' &&
        templateKindFilter !== 'all' &&
        t.kind !== templateKindFilter
      ) {
        return false;
      }
      if (q) {
        const hay = [
          t.name,
          t.keyword_name,
          t.category_name,
          t.description,
          t.variant_key,
          t.kind,
          ...(t.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const matchesTheme = (th: BrandThemeRecord) => {
      const recs = th.recommended_keywords || [];
      if (categoryFilter !== 'all' && !recs.some((kw) => kwCategory(kw) === categoryFilter)) {
        return false;
      }
      if (keywordFilter !== 'all' && !recs.includes(keywordFilter)) return false;
      if (typeFilter === 'theme') {
        if (polarityFilter !== 'all' && th.polarity !== polarityFilter) return false;
        if (styleFamilyFilter !== 'all' && (th.style_family || 'editorial') !== styleFamilyFilter) {
          return false;
        }
      }
      if (q) {
        const hay = [
          th.name,
          th.description,
          th.style_family,
          th.polarity,
          th.theme_config?.pattern,
          th.theme_config?.cardStyle,
          th.theme_config?.fontStyle,
          ...recs.map(kwName),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const matchesCover = (c: CoverTemplateRecord) => {
      if (categoryFilter !== 'all' && c.category_slug !== categoryFilter) return false;
      if (keywordFilter !== 'all' && c.keyword_slug !== keywordFilter) return false;
      if (
        typeFilter === 'cover' &&
        coverStyleFilter !== 'all' &&
        c.style_key !== coverStyleFilter
      ) {
        return false;
      }
      if (q) {
        const hay = [
          c.name,
          c.keyword_name,
          c.description,
          c.style_key,
          CATEGORIES.find((cat) => cat.slug === c.category_slug)?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const tplItems: ShowcaseItem[] = templates
      .filter(matchesTemplate)
      .map((t) => ({ type: 'template', key: `template:${t.slug}`, name: t.name, template: t }));
    const thmItems: ShowcaseItem[] = themes
      .filter(matchesTheme)
      .map((t) => ({ type: 'theme', key: `theme:${t.brand_key}`, name: t.name, theme: t }));
    const covItems: ShowcaseItem[] = covers
      .filter(matchesCover)
      .map((c) => ({ type: 'cover', key: `cover:${c.slug}`, name: c.name, cover: c }));

    const counts = {
      all: tplItems.length + thmItems.length + covItems.length,
      template: tplItems.length,
      theme: thmItems.length,
      cover: covItems.length,
    };

    let ordered: ShowcaseItem[] = [];
    if (typeFilter === 'all') {
      const max = Math.max(tplItems.length, thmItems.length, covItems.length);
      for (let i = 0; i < max; i += 1) {
        if (tplItems[i]) ordered.push(tplItems[i]);
        if (thmItems[i]) ordered.push(thmItems[i]);
        if (covItems[i]) ordered.push(covItems[i]);
      }
    } else if (typeFilter === 'template') {
      ordered = tplItems;
    } else if (typeFilter === 'theme') {
      ordered = thmItems;
    } else {
      ordered = covItems;
    }

    if (sortBy === 'name') {
      ordered = [...ordered].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'type') {
      const rank = { template: 0, theme: 1, cover: 2 } as const;
      ordered = [...ordered].sort(
        (a, b) => rank[a.type] - rank[b.type] || a.name.localeCompare(b.name)
      );
    }

    return { counts, items: ordered };
  }, [
    templates,
    themes,
    covers,
    search,
    categoryFilter,
    keywordFilter,
    typeFilter,
    templateKindFilter,
    polarityFilter,
    styleFamilyFilter,
    coverStyleFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = items.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const visibleKeywords = useMemo(() => {
    if (categoryFilter === 'all') return KEYWORDS;
    return KEYWORDS.filter((k) => k.categorySlug === categoryFilter);
  }, [categoryFilter]);

  const handleTypeChange = (next: ShowcaseType) => {
    setTypeFilter(next);
    if (next !== 'template') setTemplateKindFilter('all');
    if (next !== 'theme') {
      setPolarityFilter('all');
      setStyleFamilyFilter('all');
    }
    if (next !== 'cover') setCoverStyleFilter('all');
    setPage(1);
  };

  const resetAllFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setKeywordFilter('all');
    setTemplateKindFilter('all');
    setPolarityFilter('all');
    setStyleFamilyFilter('all');
    setCoverStyleFilter('all');
    setSortBy('recommended');
    setPage(1);
  };

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (search.trim()) {
    activeChips.push({
      key: 'search',
      label: `“${search.trim()}”`,
      clear: () => {
        setSearch('');
        setPage(1);
      },
    });
  }
  if (typeFilter !== 'all') {
    activeChips.push({
      key: 'type',
      label: TYPE_TABS.find((t) => t.value === typeFilter)?.label || typeFilter,
      clear: () => handleTypeChange('all'),
    });
  }
  if (categoryFilter !== 'all') {
    activeChips.push({
      key: 'category',
      label: CATEGORIES.find((c) => c.slug === categoryFilter)?.name || categoryFilter,
      clear: () => {
        setCategoryFilter('all');
        setPage(1);
      },
    });
  }
  if (keywordFilter !== 'all') {
    activeChips.push({
      key: 'keyword',
      label: KEYWORDS.find((k) => k.slug === keywordFilter)?.name || keywordFilter,
      clear: () => {
        setKeywordFilter('all');
        setPage(1);
      },
    });
  }
  if (templateKindFilter !== 'all') {
    activeChips.push({
      key: 'kind',
      label: templateKindFilter === 'ppt' ? 'PPT Decks' : 'Infographics',
      clear: () => {
        setTemplateKindFilter('all');
        setPage(1);
      },
    });
  }
  if (polarityFilter !== 'all') {
    activeChips.push({
      key: 'polarity',
      label: `${polarityFilter === 'dark' ? 'Dark' : 'Light'} themes`,
      clear: () => {
        setPolarityFilter('all');
        setPage(1);
      },
    });
  }
  if (styleFamilyFilter !== 'all') {
    activeChips.push({
      key: 'style',
      label: styleFamilyFilter,
      clear: () => {
        setStyleFamilyFilter('all');
        setPage(1);
      },
    });
  }
  if (coverStyleFilter !== 'all') {
    activeChips.push({
      key: 'coverStyle',
      label: `Cover: ${coverStyleFilter}`,
      clear: () => {
        setCoverStyleFilter('all');
        setPage(1);
      },
    });
  }

  const resolveThemeForKeyword = (kwSlug: KeywordSlug): BrandThemeRecord => {
    const recKey = KEYWORDS.find((k) => k.slug === kwSlug)?.recommendedThemes?.[0];
    return themes.find((t) => t.brand_key === recKey) || themes[0] || BUILTIN_THEMES[0];
  };

  const tokensForTheme = (th: BrandThemeRecord, hasBg: boolean) =>
    resolveThemeTokens({ theme: th, hasCustomBgImage: hasBg, backgroundEnabled: true });

  const brandingForTheme = (th: BrandThemeRecord) => ({
    brandingEnabled: true,
    backgroundEnabled: true,
    brandHandle: th.handle || '@content.studio',
    brandName: th.brand_name || 'Content Studio',
    brandLogoUrl: th.logo_url || null,
    polarity: th.polarity,
  });

  const renderTemplateThumb = (tpl: TemplateRecord): string => {
    const th = resolveThemeForKeyword(tpl.keyword_slug);
    const tokens = tokensForTheme(th, Boolean(th.slide_bg_url));
    const payload = buildTopicPayload({
      keywordSlug: tpl.keyword_slug,
      slideCount: 10,
      includeCover: true,
      variantKey: tpl.variant_key,
    });
    const branding = brandingForTheme(th);
    if (tpl.kind === 'infographic') {
      return renderInfographicSvg({
        payload,
        aspect,
        tokens,
        variantKey: tpl.variant_key,
        branding,
        bgDataUri: th.slide_bg_url || null,
      });
    }
    const coverStyle =
      tpl.variant_key === 'data-visual-grid'
        ? 'spotlight'
        : tpl.variant_key === 'executive-brief'
        ? 'split'
        : 'hero';
    return renderCoverSvg({
      payload,
      aspect,
      tokens,
      coverStyle,
      branding,
      bgDataUri: th.cover_bg_url || th.slide_bg_url || null,
      slideNum: 1,
      totalSlides: 10,
    });
  };

  const renderThemeThumb = (th: BrandThemeRecord): string => {
    const kwSlug = ((th.recommended_keywords || [])[0] as KeywordSlug) || 'explainer';
    const payload = buildTopicPayload({ keywordSlug: kwSlug, slideCount: 10, includeCover: true });
    const tokens = tokensForTheme(th, Boolean(th.slide_bg_url));
    return renderInnerSlideSvg({
      payload,
      slide: payload.slides[0],
      aspect,
      tokens,
      slideNum: 2,
      totalSlides: 10,
      branding: brandingForTheme(th),
      bgDataUri: th.slide_bg_url || null,
    });
  };

  const renderCoverThumb = (cov: CoverTemplateRecord): string => {
    const th = resolveThemeForKeyword(cov.keyword_slug);
    const tokens = tokensForTheme(th, Boolean(th.cover_bg_url || th.slide_bg_url));
    const payload = buildTopicPayload({
      keywordSlug: cov.keyword_slug,
      slideCount: 10,
      includeCover: true,
    });
    return renderCoverSvg({
      payload,
      aspect,
      tokens,
      coverStyle: cov.style_key === 'custom' ? 'hero' : cov.style_key,
      branding: brandingForTheme(th),
      bgDataUri: th.cover_bg_url || th.slide_bg_url || null,
      coverBgDataUri: th.cover_bg_url || th.slide_bg_url || null,
      customCoverUri: cov.is_custom && cov.image_url ? cov.image_url : null,
      customCoverOverlay: true,
      slideNum: 1,
      totalSlides: 10,
    });
  };

  const buildCard = (item: ShowcaseItem): ShowcaseCard => {
    if (item.type === 'template') {
      const tpl = item.template;
      const th = resolveThemeForKeyword(tpl.keyword_slug);
      return {
        key: item.key,
        type: 'template',
        typeLabel: 'Template',
        badgeClass: 'bg-rose-600 text-white dark:bg-pink-600',
        subLabel: tpl.kind === 'ppt' ? 'PPT Deck' : 'Infographic',
        metaRight: tpl.variant_key,
        eyebrow: tpl.keyword_name,
        name: tpl.name,
        description: tpl.description,
        svg: renderTemplateThumb(tpl),
        palette: th.palette,
        tags: (tpl.tags || []).slice(0, 3),
        preview: () => setActiveTemplate(tpl),
        useLabel: 'Use Template',
        studioHref: buildStudioUrl({
          kind: tpl.kind,
          keyword: tpl.keyword_slug,
          variant: tpl.variant_key,
          theme: th.brand_key,
          aspect,
          slideCount: tpl.kind === 'ppt' ? tpl.default_slide_count || 10 : undefined,
        }),
        browseHref: '/templates',
        browseLabel: 'View Templates',
      };
    }

    if (item.type === 'theme') {
      const th = item.theme;
      const kwSlug = ((th.recommended_keywords || [])[0] as KeywordSlug) || 'explainer';
      return {
        key: item.key,
        type: 'theme',
        typeLabel: 'Theme',
        badgeClass: 'bg-indigo-600 text-white',
        subLabel: th.polarity,
        metaRight: th.style_family || 'editorial',
        eyebrow: th.style_family || 'editorial',
        name: th.name,
        description: th.description,
        svg: renderThemeThumb(th),
        palette: th.palette,
        tags: (th.recommended_keywords || []).slice(0, 3),
        preview: () => setActiveTheme(th),
        useLabel: 'Use Theme',
        studioHref: buildStudioUrl({
          kind: 'ppt',
          theme: th.brand_key,
          keyword: kwSlug,
          aspect,
        }),
        browseHref: '/themes',
        browseLabel: 'View Themes',
      };
    }

    const cov = item.cover;
    const th = resolveThemeForKeyword(cov.keyword_slug);
    return {
      key: item.key,
      type: 'cover',
      typeLabel: 'Cover',
      badgeClass: 'bg-amber-600 text-white',
      subLabel: cov.style_key,
      metaRight: cov.is_custom ? 'Custom Upload' : 'Built-in',
      eyebrow: cov.keyword_name,
      name: cov.name,
      description: cov.description,
      svg: renderCoverThumb(cov),
      palette: th.palette,
      tags: [],
      preview: () => setActiveCover(cov),
      useLabel: 'Use Cover',
      studioHref: buildStudioUrl({
        kind: 'ppt',
        keyword: cov.keyword_slug,
        coverMode: cov.is_custom && cov.image_url ? 'custom' : 'dynamic',
        coverStyle: cov.style_key,
        customCover: cov.is_custom && cov.image_url ? cov.image_url : null,
        theme: th.brand_key,
        aspect,
      }),
      browseHref: '/covers',
      browseLabel: 'View Covers',
    };
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header Hero */}
        <section className="rounded-3xl border border-stone-200/90 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20">
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Unified Showcase · {templates.length + themes.length + covers.length} Assets</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Showcase Gallery
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Everything in one place: presentation templates, brand themes &amp; backgrounds, and
                cover editions. Filter by type, category, keyword, tone, style, or layout &mdash;
                then preview, customize, or jump straight into the Studio.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100"
              >
                <Layers className="w-4 h-4 text-rose-600 dark:text-pink-400" />
                <span>Templates</span>
              </Link>
              <Link
                href="/themes"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100"
              >
                <Palette className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Themes</span>
              </Link>
              <Link
                href="/covers"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100"
              >
                <ImageIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Covers</span>
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Studio</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search templates, themes, covers, keywords, styles..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10 overflow-x-auto shrink-0">
              {TYPE_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => handleTypeChange(tab.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    typeFilter === tab.value
                      ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                      typeFilter === tab.value
                        ? 'bg-rose-100 text-rose-700 dark:bg-pink-500/20 dark:text-pink-300'
                        : 'bg-stone-200/80 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {counts[tab.value]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <ModernSelect
                value={categoryFilter}
                ariaLabel="Filter by category"
                prefix="Category"
                searchable={false}
                onChange={(val) => {
                  const next = val as 'all' | CategorySlug;
                  setCategoryFilter(next);
                  if (
                    keywordFilter !== 'all' &&
                    next !== 'all' &&
                    KEYWORDS.find((k) => k.slug === keywordFilter)?.categorySlug !== next
                  ) {
                    setKeywordFilter('all');
                  }
                  setPage(1);
                }}
                options={[
                  { value: 'all', label: 'All 5 Categories', badge: '37' },
                  ...CATEGORIES.map((c) => ({
                    value: c.slug,
                    label: c.name,
                    badge: String(KEYWORDS.filter((k) => k.categorySlug === c.slug).length),
                  })),
                ]}
              />

              <ModernSelect
                value={keywordFilter}
                ariaLabel="Filter by keyword"
                prefix="Keyword"
                searchable
                searchPlaceholder="Search 37 keywords..."
                onChange={(val) => {
                  setKeywordFilter(val as 'all' | KeywordSlug);
                  setPage(1);
                }}
                options={[
                  {
                    value: 'all',
                    label:
                      categoryFilter === 'all'
                        ? `All ${KEYWORDS.length} Keywords`
                        : `All (${visibleKeywords.length})`,
                  },
                  ...visibleKeywords.map((kw) => ({
                    value: kw.slug,
                    label: `${kw.num}. ${kw.name}`,
                    badge: kw.categoryName,
                  })),
                ]}
              />

              {typeFilter === 'template' && (
                <ModernSelect
                  value={templateKindFilter}
                  ariaLabel="Filter by template kind"
                  prefix="Format"
                  searchable={false}
                  onChange={(val) => {
                    setTemplateKindFilter(val as 'all' | TemplateKind);
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Formats' },
                    { value: 'ppt', label: 'PPT Decks (10–20 slides)' },
                    { value: 'infographic', label: 'Single Infographics' },
                  ]}
                />
              )}

              {typeFilter === 'theme' && (
                <>
                  <ModernSelect
                    value={polarityFilter}
                    ariaLabel="Filter by theme tone"
                    prefix="Tone"
                    searchable={false}
                    onChange={(val) => {
                      setPolarityFilter(val as 'all' | 'light' | 'dark');
                      setPage(1);
                    }}
                    options={[
                      { value: 'all', label: 'All Tones' },
                      { value: 'light', label: 'Light' },
                      { value: 'dark', label: 'Dark' },
                    ]}
                  />
                  <ModernSelect
                    value={styleFamilyFilter}
                    ariaLabel="Filter by theme style family"
                    prefix="Style"
                    searchable={false}
                    onChange={(val) => {
                      setStyleFamilyFilter(val);
                      setPage(1);
                    }}
                    options={[
                      { value: 'all', label: 'All Families' },
                      ...styleFamilies.map((st) => ({ value: st, label: st })),
                    ]}
                  />
                </>
              )}

              {typeFilter === 'cover' && (
                <ModernSelect
                  value={coverStyleFilter}
                  ariaLabel="Filter by cover layout"
                  prefix="Layout"
                  searchable={false}
                  onChange={(val) => {
                    setCoverStyleFilter(val as 'all' | CoverStyleKey);
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: `All ${COVER_STYLES.length} Layouts` },
                    ...COVER_STYLES.map((cs) => ({ value: cs.key, label: cs.name })),
                    { value: 'custom', label: 'Custom Uploaded' },
                  ]}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ModernSelect
                value={sortBy}
                ariaLabel="Sort showcase items"
                prefix="Sort"
                searchable={false}
                onChange={(val) => {
                  setSortBy(val as SortOption);
                  setPage(1);
                }}
                options={[
                  { value: 'recommended', label: 'Recommended Mix' },
                  { value: 'type', label: 'By Type' },
                  { value: 'name', label: 'Name A–Z' },
                ]}
              />

              <button
                type="button"
                onClick={() => setShowRatio((s) => !s)}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  showRatio || aspect.key !== '4:5'
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                    : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Preview Ratio · {aspect.key === 'custom' ? aspect.ratioText : aspect.key.toUpperCase()}</span>
              </button>
            </div>
          </div>

          {showRatio && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Live Showcase Aspect Ratio ({aspect.width}×{aspect.height})
              </label>
              <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            </div>
          )}

          {activeChips.length > 0 && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
                Active filters
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10 text-slate-700 dark:text-zinc-200 hover:border-rose-300 hover:text-rose-700 dark:hover:text-pink-300"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-rose-600 dark:text-pink-400 hover:bg-rose-50 dark:hover:bg-pink-500/10"
              >
                Reset all
              </button>
            </div>
          )}
        </section>

        {/* Results Meta + Pagination Top */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-zinc-400">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Showing <strong>{pageItems.length}</strong> of <strong>{items.length}</strong> assets
            </span>
            <span className="text-slate-400 dark:text-zinc-500">·</span>
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-pink-400 font-semibold">
              <Layers className="w-3 h-3" /> {counts.template} templates
            </span>
            <span className="text-slate-400 dark:text-zinc-500">·</span>
            <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold">
              <Palette className="w-3 h-3" /> {counts.theme} themes
            </span>
            <span className="text-slate-400 dark:text-zinc-500">·</span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
              <ImageIcon className="w-3 h-3" /> {counts.cover} covers
            </span>
            <span className="text-slate-400 dark:text-zinc-500">·</span>
            <span className="font-mono">
              {aspect.width}×{aspect.height}
            </span>
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 disabled:opacity-40 font-semibold"
              >
                Prev
              </button>
              <span className="px-2 font-bold">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 disabled:opacity-40 font-semibold"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {pageItems.length === 0 && (
          <section className="glass-card rounded-3xl p-10 text-center space-y-3">
            <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-zinc-600" />
            <p className="font-bold text-slate-900 dark:text-white">No assets match these filters</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Try a different search term, or clear the active filters to see the full showcase.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 dark:bg-pink-600 hover:bg-rose-600"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear all filters</span>
            </button>
          </section>
        )}

        {/* Unified Showcase Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pageItems.map((item) => {
            const card = buildCard(item);
            return (
              <div
                key={card.key}
                className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div className="px-3.5 pt-3 pb-1 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shadow-sm shrink-0 ${card.badgeClass}`}
                    >
                      {card.typeLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10 truncate max-w-[110px]">
                      {card.subLabel}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 truncate max-w-[140px]">
                    {card.metaRight}
                  </span>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={card.preview}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      card.preview();
                    }
                  }}
                  title="Click for full live preview"
                  className="group relative px-3 pb-3 pt-1.5 bg-stone-100/80 dark:bg-zinc-950/80 flex justify-center cursor-pointer"
                >
                  <div className={aspect.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[260px]'}>
                    <SvgCanvas svg={card.svg} aspect={aspect} />
                  </div>
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-4 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/85 text-white shadow">
                    <Eye className="w-3 h-3" /> Live Preview
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                        <span className="truncate">{card.eyebrow}</span>
                        <Link
                          href={card.browseHref}
                          className="shrink-0 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 hover:underline normal-case"
                        >
                          {card.browseLabel} →
                        </Link>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug mt-0.5">
                        {card.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {card.description}
                      </p>
                      {card.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1.5">
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-stone-200/60 dark:border-white/5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 shrink-0">
                        Colors Used
                      </span>
                      <PaletteSwatchEditor
                        basePalette={card.palette}
                        mode="compact"
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-200/80 dark:border-white/5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={card.preview}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-stone-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview &amp; Export</span>
                    </button>

                    <Link
                      href={card.studioHref}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-pink-600 dark:hover:bg-pink-500 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{card.useLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Bottom Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-bold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-bold px-3">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-bold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <TemplatePreviewModal
        template={activeTemplate}
        themes={themes}
        initialAspect={aspect}
        onClose={() => setActiveTemplate(null)}
      />

      <ThemePreviewModal
        theme={activeTheme}
        initialAspect={aspect}
        onClose={() => setActiveTheme(null)}
      />

      <CoverPreviewModal
        cover={activeCover}
        themes={themes}
        initialAspect={aspect}
        onClose={() => setActiveCover(null)}
      />
    </>
  );
}
