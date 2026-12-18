'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  Layers,
  Image as ImageIcon,
  Search,
  Sparkles,
  Eye,
  ArrowRight,
  SlidersHorizontal,
  Palette,
} from 'lucide-react';
import {
  BUILTIN_TEMPLATES,
  BUILTIN_THEMES,
  CATEGORIES,
  KEYWORDS,
  buildTopicPayload,
  detectKeywordFromTopic,
} from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderCoverSvg, renderInfographicSvg } from '@/lib/studio/svg-builder';
import { fetchStudioTemplates, fetchStudioThemes } from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/AspectRatioPicker';
import { TemplatePreviewModal } from '@/components/studio/TemplatePreviewModal';
import {
  PaletteSwatchEditor,
  buildColorQueryString,
  type PaletteColorOverrides,
} from '@/components/studio/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import type {
  AspectSpec,
  BrandThemeRecord,
  CategorySlug,
  KeywordSlug,
  TemplateKind,
  TemplateRecord,
} from '@/types/studio';

const ITEMS_PER_PAGE = 18;

export default function GalleryPage() {
  const [templates, setTemplates] = useState<TemplateRecord[]>(BUILTIN_TEMPLATES);
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [kindFilter, setKindFilter] = useState<'all' | TemplateKind>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');
  const [keywordFilter, setKeywordFilter] = useState<'all' | KeywordSlug>('all');
  const [search, setSearch] = useState('');
  const [previewAspect, setPreviewAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [previewThemeKey, setPreviewThemeKey] = useState<string>('auto');
  const [showControls, setShowControls] = useState(false);
  const [showColorBar, setShowColorBar] = useState(false);
  const [globalColors, setGlobalColors] = useState<PaletteColorOverrides>({});
  const [cardColorOverrides, setCardColorOverrides] = useState<
    Record<string, PaletteColorOverrides>
  >({});
  const [activeModalState, setActiveModalState] = useState<{
    template: TemplateRecord;
    themeKey: string;
    colors: PaletteColorOverrides;
  } | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.allSettled([fetchStudioTemplates(), fetchStudioThemes()]).then(([tplRes, thmRes]) => {
      if (tplRes.status === 'fulfilled' && tplRes.value.length > 0) {
        setTemplates(tplRes.value);
      }
      if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) {
        setThemes(thmRes.value);
      }
    });
  }, []);

  const detectedKeyword = useMemo(() => {
    if (!search.trim()) return null;
    return detectKeywordFromTopic(search);
  }, [search]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (categoryFilter !== 'all' && t.category_slug !== categoryFilter) return false;
      if (keywordFilter !== 'all' && t.keyword_slug !== keywordFilter) return false;
      if (q) {
        const hit =
          t.name.toLowerCase().includes(q) ||
          t.keyword_name.toLowerCase().includes(q) ||
          t.category_name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
        if (!hit && detectedKeyword?.slug !== t.keyword_slug) return false;
      }
      return true;
    });
  }, [templates, kindFilter, categoryFilter, keywordFilter, search, detectedKeyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const visibleKeywords = useMemo(() => {
    if (categoryFilter === 'all') return KEYWORDS;
    return KEYWORDS.filter((k) => k.categorySlug === categoryFilter);
  }, [categoryFilter]);

  const resolveTemplateTheme = (tpl: TemplateRecord): BrandThemeRecord => {
    if (previewThemeKey !== 'auto') {
      return themes.find((t) => t.brand_key === previewThemeKey) || themes[0] || BUILTIN_THEMES[0];
    }
    const recKey =
      tpl.recommended_themes?.[0] ||
      KEYWORDS.find((k) => k.slug === tpl.keyword_slug)?.recommendedThemes?.[0];
    return themes.find((t) => t.brand_key === recKey) || themes[0] || BUILTIN_THEMES[0];
  };

  const getMergedColors = (slug: string): PaletteColorOverrides => ({
    ...globalColors,
    ...(cardColorOverrides[slug] || {}),
  });

  const renderCardThumbnail = (tpl: TemplateRecord) => {
    const cardTheme = resolveTemplateTheme(tpl);
    const mergedColors = getMergedColors(tpl.slug);
    const cardTokens = resolveThemeTokens({
      theme: cardTheme,
      hasCustomBgImage: Boolean(cardTheme.slide_bg_url),
      bgColorOverride: mergedColors.canvasBg || null,
      accentOverride: mergedColors.accent || null,
      secondaryOverride: mergedColors.secondary || null,
      goldOverride: mergedColors.gold || null,
      inkOverride: mergedColors.ink || null,
      backgroundEnabled: true,
    });
    const payload = buildTopicPayload({
      keywordSlug: tpl.keyword_slug,
      slideCount: 10,
      includeCover: true,
      variantKey: tpl.variant_key,
    });
    const branding = {
      brandingEnabled: true,
      backgroundEnabled: true,
      brandHandle: cardTheme.handle || '@content.studio',
      brandName: cardTheme.brand_name || 'Content Studio',
      brandLogoUrl: cardTheme.logo_url || null,
      polarity: cardTheme.polarity,
      customBgColor: mergedColors.canvasBg || null,
      accentOverride: mergedColors.accent || null,
      secondaryOverride: mergedColors.secondary || null,
      goldOverride: mergedColors.gold || null,
      inkOverride: mergedColors.ink || null,
    };

    if (tpl.kind === 'infographic') {
      return {
        svg: renderInfographicSvg({
          payload,
          aspect: previewAspect,
          tokens: cardTokens,
          variantKey: tpl.variant_key as 'broadsheet' | 'bento' | 'split',
          branding,
          bgDataUri: cardTheme.slide_bg_url || null,
        }),
        cardTheme,
        mergedColors,
      };
    }

    const coverStyle =
      tpl.variant_key === 'data-visual-grid'
        ? 'spotlight'
        : tpl.variant_key === 'executive-brief'
        ? 'split'
        : 'hero';
    return {
      svg: renderCoverSvg({
        payload,
        aspect: previewAspect,
        tokens: cardTokens,
        coverStyle,
        branding,
        bgDataUri: cardTheme.cover_bg_url || cardTheme.slide_bg_url || null,
        slideNum: 1,
        totalSlides: 10,
      }),
      cardTheme,
      mergedColors,
    };
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header Hero */}
        <section className="rounded-3xl border border-stone-200/90 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-pink-500/10 dark:text-pink-300 dark:border-pink-500/20">
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>37 Keywords × Multiple Variants · {templates.length} Templates</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                PPT &amp; Infographic Template Gallery
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Explore multiple 10–20 slide presentation decks and single-sheet infographics across all 5 content categories. Preview any template across custom aspect ratios and brand themes, export directly, or generate from your own data.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/themes"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100"
              >
                <Palette className="w-4 h-4 text-rose-600 dark:text-pink-400" />
                <span>Explore Themes</span>
              </Link>
              <Link
                href="/covers"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-stone-100"
              >
                <ImageIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Explore Covers</span>
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Generator Studio</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search input with auto keyword matcher */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search keyword or paste a topic (e.g. 'How UPI works', 'Myth vs Fact', 'Budget Breakdown')..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Kind Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10 shrink-0">
              {([
                { value: 'all', label: 'All' },
                { value: 'ppt', label: 'PPT Decks (10–20)' },
                { value: 'infographic', label: 'Infographics' },
              ] as const).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setKindFilter(tab.value);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    kindFilter === tab.value
                      ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category & Keyword Dropdowns + Color & Ratio controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={categoryFilter}
                aria-label="Filter by category"
                onChange={(e) => {
                  setCategoryFilter(e.target.value as 'all' | CategorySlug);
                  setKeywordFilter('all');
                  setPage(1);
                }}
                className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              >
                <option value="all">All 5 Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={keywordFilter}
                aria-label="Filter by keyword"
                onChange={(e) => {
                  setKeywordFilter(e.target.value as 'all' | KeywordSlug);
                  setPage(1);
                }}
                className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              >
                <option value="all">
                  {categoryFilter === 'all'
                    ? `All ${KEYWORDS.length} Keywords`
                    : `All Keywords (${visibleKeywords.length})`}
                </option>
                {visibleKeywords.map((kw) => (
                  <option key={kw.slug} value={kw.slug}>
                    {kw.num}. {kw.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowColorBar((c) => !c)}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  showColorBar || Object.values(globalColors).some(Boolean)
                    ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30'
                    : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Customize Colors &amp; Font</span>
              </button>

              <button
                type="button"
                onClick={() => setShowControls((s) => !s)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Ratio &amp; Theme</span>
              </button>
            </div>
          </div>

          {showColorBar && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={
                  (themes.find((t) => t.brand_key === previewThemeKey) || themes[0] || BUILTIN_THEMES[0])
                    .palette
                }
                overrides={globalColors}
                onChange={setGlobalColors}
                mode="panel"
                title="Override Infographic & PPT Palette Colors & Font (Synced to Studio)"
              />
            </div>
          )}

          {detectedKeyword && search.trim().length > 2 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs">
              <span className="text-indigo-800 dark:text-indigo-300 font-medium">
                Topic matched keyword: <strong>{detectedKeyword.name}</strong> ({detectedKeyword.categoryName})
              </span>
              <Link
                href={`/studio?keyword=${detectedKeyword.slug}&topic=${encodeURIComponent(search.trim())}`}
                className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-200 hover:underline"
              >
                <span>Generate &ldquo;{search.trim().slice(0, 32)}&rdquo; in Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {showControls && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Live Gallery Aspect Ratio
                </label>
                <AspectRatioPicker value={previewAspect} onChange={setPreviewAspect} compact />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Live Gallery Theme / Background Layer
                </label>
                <select
                  value={previewThemeKey}
                  onChange={(e) => setPreviewThemeKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  <option value="auto">Auto (Matched Keyword Signature Theme)</option>
                  {themes.map((th) => (
                    <option key={th.brand_key} value={th.brand_key}>
                      {th.name} ({th.polarity})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setKeywordFilter('all');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                categoryFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-stone-200 dark:border-white/10'
              }`}
            >
              All 5 Categories (37)
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat.slug);
                  setKeywordFilter('all');
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  categoryFilter === cat.slug
                    ? 'bg-rose-600 text-white border-rose-600 dark:bg-pink-600'
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-stone-200 dark:border-white/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Keyword Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setKeywordFilter('all');
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 border ${
                keywordFilter === 'all'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-stone-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10'
              }`}
            >
              All Keywords
            </button>
            {visibleKeywords.map((kw) => (
              <button
                key={kw.slug}
                type="button"
                onClick={() => {
                  setKeywordFilter(kw.slug);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 border transition-all ${
                  keywordFilter === kw.slug
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-stone-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10 hover:border-indigo-300'
                }`}
              >
                {kw.name}
              </button>
            ))}
          </div>
        </section>

        {/* Results Meta + Pagination Top */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-zinc-400">
          <span>
            Showing <strong>{pageItems.length}</strong> of <strong>{filtered.length}</strong> templates ·{' '}
            <span className="font-mono">{previewAspect.width}×{previewAspect.height}</span>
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

        {/* Template Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pageItems.map((tpl) => {
            const { svg: thumbSvg, cardTheme, mergedColors } = renderCardThumbnail(tpl);
            const colorQs = buildColorQueryString(mergedColors);
            const openModal = () =>
              setActiveModalState({
                template: tpl,
                themeKey: cardTheme.brand_key,
                colors: mergedColors,
              });

            return (
              <div
                key={tpl.slug}
                className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div className="px-3.5 pt-3 pb-1 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
                      tpl.kind === 'ppt'
                        ? 'bg-slate-900 text-white dark:bg-pink-600'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {tpl.kind === 'ppt' ? 'PPT · 10–20 Slides' : 'Infographic'}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 truncate max-w-[140px]">
                    {cardTheme.name} · {previewAspect.width}×{previewAspect.height}
                  </span>
                </div>
                <div
                  onClick={openModal}
                  className="px-3 pb-3 pt-1.5 bg-stone-100/80 dark:bg-zinc-950/80 cursor-pointer flex items-center justify-center"
                >
                  <div className={previewAspect.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[260px]'}>
                    <SvgCanvas svg={thumbSvg} aspect={previewAspect} />
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                        <span>{tpl.keyword_name}</span>
                        <span className="text-slate-400 dark:text-zinc-500">{tpl.variant_key}</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug mt-0.5">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {tpl.description}
                      </p>
                    </div>

                    {/* Colors Used (like Themes & Covers; click any swatch incl. A Font to customize live) */}
                    <div className="pt-2 border-t border-stone-200/60 dark:border-white/5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 shrink-0">
                        Colors Used
                      </span>
                      <PaletteSwatchEditor
                        basePalette={cardTheme.palette}
                        overrides={mergedColors}
                        mode="compact"
                        onChange={(next) => {
                          setCardColorOverrides((prev) => ({
                            ...prev,
                            [tpl.slug]: next,
                          }));
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-200/80 dark:border-white/5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={openModal}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-stone-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview &amp; Export</span>
                    </button>

                    <Link
                      href={buildStudioUrl({
                        kind: tpl.kind,
                        keyword: tpl.keyword_slug,
                        variant: tpl.variant_key,
                        theme: cardTheme.brand_key,
                        aspect: previewAspect,
                        slideCount: tpl.kind === 'ppt' ? tpl.default_slide_count || 10 : undefined,
                        colors: mergedColors,
                      })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-pink-600 dark:hover:bg-pink-500 transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Use Template</span>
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
        template={activeModalState?.template || null}
        themes={themes}
        initialThemeKey={activeModalState?.themeKey}
        initialAspect={previewAspect}
        initialColorOverrides={activeModalState?.colors}
        onColorsChange={(slug, next) =>
          setCardColorOverrides((prev) => ({
            ...prev,
            [slug]: next,
          }))
        }
        onClose={() => setActiveModalState(null)}
      />
    </>
  );
}
