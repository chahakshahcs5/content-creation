'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
  Download,
  SlidersHorizontal,
  Loader2,
  ArrowRight,
  Eye,
  Search,
  X,
} from 'lucide-react';
import {
  BUILTIN_COVERS,
  BUILTIN_THEMES,
  CATEGORIES,
  COVER_STYLES,
  KEYWORDS,
  buildTopicPayload,
} from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderCoverSvg } from '@/lib/studio/svg';
import { getKeywordEditionBadge } from '@/lib/studio/cover-art';
import { generateExportBlob, triggerBlobDownload } from '@/lib/studio/exporter';
import {
  deleteCustomCover,
  fetchStudioCovers,
  fetchStudioThemes,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { CoverUploadModal } from '@/components/studio/uploads/CoverUploadModal';
import { CoverPreviewModal } from '@/components/studio/previews/CoverPreviewModal';
import { ThemePicker } from '@/components/studio/pickers/ThemePicker';
import { SIGNATURE_COVER_STYLE_KEYS } from '@/components/studio/pickers/CoverLayoutPicker';
import { ModernSelect } from '@/components/ModernSelect';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '@/components/studio/palette/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import type {
  AspectSpec,
  BrandThemeRecord,
  CategorySlug,
  CoverStyleKey,
  CoverTemplateRecord,
  ExportFormat,
  KeywordSlug,
} from '@/types/studio';

const PER_PAGE = 18;

export default function CoversExplorePage() {
  const [covers, setCovers] = useState<CoverTemplateRecord[]>(BUILTIN_COVERS);
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');
  const [keywordFilter, setKeywordFilter] = useState<'all' | KeywordSlug>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | CoverStyleKey>('all');
  const [search, setSearch] = useState('');
  const [liveTopic, setLiveTopic] = useState('');
  const [liveKicker, setLiveKicker] = useState('');
  const [liveSubtitle, setLiveSubtitle] = useState('');
  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [themeKey, setThemeKey] = useState('auto');
  const [showRatioBar, setShowRatioBar] = useState(false);
  const [showColorBar, setShowColorBar] = useState(false);
  const [globalColors, setGlobalColors] = useState<PaletteColorOverrides>({});
  const [cardColorOverrides, setCardColorOverrides] = useState<
    Record<string, PaletteColorOverrides>
  >({});
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewCover, setPreviewCover] = useState<CoverTemplateRecord | null>(null);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    const [covRes, thmRes] = await Promise.allSettled([fetchStudioCovers(), fetchStudioThemes()]);
    if (covRes.status === 'fulfilled' && covRes.value.length > 0) {
      setCovers(covRes.value);
    }
    if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) {
      setThemes(thmRes.value);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resolveCardTheme = useCallback(
    (kwSlug: KeywordSlug): BrandThemeRecord => {
      if (themeKey !== 'auto') {
        return themes.find((t) => t.brand_key === themeKey) || themes[0] || BUILTIN_THEMES[0];
      }
      const kwSpec = KEYWORDS.find((k) => k.slug === kwSlug);
      const recKey = kwSpec?.recommendedThemes?.[0];
      return (
        themes.find((t) => t.brand_key === recKey) ||
        themes[0] ||
        BUILTIN_THEMES[0]
      );
    },
    [themes, themeKey]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = covers.filter((c) => {
      if (categoryFilter !== 'all' && c.category_slug !== categoryFilter) return false;
      if (keywordFilter !== 'all' && c.keyword_slug !== keywordFilter) return false;
      if (styleFilter !== 'all' && c.style_key !== styleFilter) return false;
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
    });
    // Covers are layouts: show each design once. In the all-keywords view,
    // rotate the keyword flavor per layout so the grid shows their diversity.
    const byStyle = new Map<string, typeof list>();
    for (const c of list) {
      const arr = byStyle.get(c.style_key) || [];
      arr.push(c);
      byStyle.set(c.style_key, arr);
    }
    return Array.from(byStyle.values()).map((arr, i) => arr[i % arr.length]);
  }, [covers, categoryFilter, keywordFilter, styleFilter, search]);

  const uniqueStyleCount = useMemo(
    () => new Set(covers.map((c) => c.style_key)).size,
    [covers]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (categoryFilter !== 'all') {
    activeChips.push({
      key: 'category',
      label: CATEGORIES.find((c) => c.slug === categoryFilter)?.name || categoryFilter,
      clear: () => setCategoryFilter('all'),
    });
  }
  if (keywordFilter !== 'all') {
    activeChips.push({
      key: 'keyword',
      label: KEYWORDS.find((k) => k.slug === keywordFilter)?.name || keywordFilter,
      clear: () => setKeywordFilter('all'),
    });
  }
  if (styleFilter !== 'all') {
    activeChips.push({
      key: 'style',
      label: styleFilter,
      clear: () => setStyleFilter('all'),
    });
  }
  if (search.trim()) {
    activeChips.push({
      key: 'search',
      label: `“${search.trim()}”`,
      clear: () => setSearch(''),
    });
  }

  const resetFilters = () => {
    setCategoryFilter('all');
    setKeywordFilter('all');
    setStyleFilter('all');
    setSearch('');
    setPage(1);
  };

  const buildCoverPreview = (cov: CoverTemplateRecord) => {
    const cardTheme = resolveCardTheme(cov.keyword_slug);
    const mergedColors: PaletteColorOverrides = {
      ...globalColors,
      ...(cardColorOverrides[cov.slug] || {}),
    };
    const cardTokens = resolveThemeTokens({
      theme: cardTheme,
      hasCustomBgImage: Boolean(cardTheme.cover_bg_url || cardTheme.slide_bg_url),
      bgColorOverride: mergedColors.canvasBg || null,
      accentOverride: mergedColors.accent || null,
      secondaryOverride: mergedColors.secondary || null,
      goldOverride: mergedColors.gold || null,
      inkOverride: mergedColors.ink || null,
      backgroundEnabled: true,
    });
    const payload = buildTopicPayload({
      keywordSlug: cov.keyword_slug,
      topic: liveTopic.trim() || undefined,
      slideCount: 10,
      includeCover: true,
    });
    if (payload.cover) {
      if (liveKicker.trim()) payload.cover.kicker = liveKicker.trim();
      if (liveSubtitle.trim()) payload.cover.subtitle = liveSubtitle.trim();
    }
    const svg = renderCoverSvg({
      payload,
      aspect,
      tokens: cardTokens,
      coverStyle: cov.style_key === 'custom' ? 'hero' : cov.style_key,
      branding: {
        brandingEnabled: true,
        backgroundEnabled: true,
        brandHandle: cardTheme.handle || '@content.studio',
        brandName: cardTheme.brand_name || 'Content Studio',
        brandLogoUrl: cardTheme.logo_url || null,
        polarity: cardTheme.polarity,
      },
      bgDataUri: cardTheme.cover_bg_url || cardTheme.slide_bg_url || null,
      coverBgDataUri: cardTheme.cover_bg_url || cardTheme.slide_bg_url || null,
      customCoverUri: cov.is_custom && cov.image_url ? cov.image_url : null,
      customCoverOverlay: true,
      slideNum: 1,
      totalSlides: 10,
    });
    return { payload, svg, cardTheme, cardTokens, mergedColors };
  };

  const handleQuickExport = async (cov: CoverTemplateRecord, fmt: ExportFormat) => {
    const key = `${cov.slug}:${fmt}`;
    try {
      setExportingKey(key);
      const { payload, svg } = buildCoverPreview(cov);
      const { blob, fileName } = await generateExportBlob({
        svgs: [svg],
        payload,
        aspect,
        format: fmt,
        fileBaseName: `${cov.slug}_cover`,
      });
      triggerBlobDownload(blob, fileName);
    } finally {
      setExportingKey(null);
    }
  };

  const handleDelete = async (cov: CoverTemplateRecord) => {
    if (!cov.id || !cov.is_custom) return;
    if (!confirm(`Delete custom cover "${cov.name}"?`)) return;
    await deleteCustomCover(cov.id);
    await loadData();
  };

  return (
    <>
      <div className="space-y-6">
        <section className="rounded-3xl border border-stone-200/90 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-pink-500/10 dark:text-pink-300 dark:border-pink-500/20">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Explore Covers · {uniqueStyleCount} Unique Layouts · Keyword-Flavored · Usable With Any Keyword</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Dynamic Cover Pages &amp; Custom Cover Studio
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Covers are designed around a keyword&apos;s vibe but are never bound to it &mdash; use
                any cover with any keyword and any theme. Each layout is shown once; pick a keyword
                below to preview its flavor.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm shrink-0 self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Custom Cover</span>
            </button>
          </div>
        </section>

        {/* Live Dynamic Topic Preview Bar */}
        <section className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Dynamic Topic Headline (Updates All Covers Live)
              </label>
              <input
                type="text"
                value={liveTopic}
                onChange={(e) => setLiveTopic(e.target.value)}
                placeholder="e.g. How India's Digital Rupee Scales in 2026"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Custom Kicker (Optional)
              </label>
              <input
                type="text"
                value={liveKicker}
                onChange={(e) => setLiveKicker(e.target.value)}
                placeholder="e.g. SPECIAL FIELD BRIEF"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Custom Subtitle (Optional)
              </label>
              <input
                type="text"
                value={liveSubtitle}
                onChange={(e) => setLiveSubtitle(e.target.value)}
                placeholder="Concise summary line beneath title..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={`Search ${uniqueStyleCount} cover layouts by name, style, description...`}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <ModernSelect
                value={categoryFilter}
                ariaLabel="Filter by category"
                prefix="Category"
                searchable={false}
                onChange={(val) => {
                  setCategoryFilter(val as 'all' | CategorySlug);
                  setKeywordFilter('all');
                  setPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...CATEGORIES.map((c) => ({ value: c.slug, label: c.name })),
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
                  { value: 'all', label: 'All 37 Keywords' },
                  ...KEYWORDS.map((k) => ({
                    value: k.slug,
                    label: `${k.num}. ${k.name}`,
                    badge: k.categoryName,
                  })),
                ]}
              />

              <ModernSelect
                value={styleFilter}
                ariaLabel="Filter by cover style"
                prefix="Style"
                searchable={false}
                onChange={(val) => {
                  setStyleFilter(val as 'all' | CoverStyleKey);
                  setPage(1);
                }}
                options={[
                  { value: 'all', label: `All ${COVER_STYLES.length} Layouts` },
                  ...COVER_STYLES.map((cs) => ({
                    value: cs.key,
                    label: cs.name,
                    badge: SIGNATURE_COVER_STYLE_KEYS.has(cs.key) ? 'Signature' : 'Base',
                  })),
                  { value: 'custom', label: 'Custom Uploaded' },
                ]}
              />

              <ModernSelect
                value={themeKey}
                ariaLabel="Filter or override cover theme"
                prefix="Theme"
                searchable
                searchPlaceholder={`Search ${themes.length} themes...`}
                onChange={setThemeKey}
                options={[
                  { value: 'auto', label: 'Auto (Keyword Vibe)' },
                  ...themes.map((t) => ({
                    value: t.brand_key,
                    label: t.name,
                    badge: t.polarity,
                    dotColor: t.palette.canvasBg,
                  })),
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowColorBar((c) => !c)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  showColorBar || Object.values(globalColors).some(Boolean)
                    ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30'
                    : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Customize All Colors &amp; Font</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRatioBar((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  showRatioBar || themeKey !== 'auto'
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                    : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Ratio &amp; Theme ({aspect.ratioText})</span>
              </button>
            </div>
          </div>

          {showColorBar && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={(resolveCardTheme(keywordFilter === 'all' ? 'explainer' : keywordFilter)).palette}
                overrides={globalColors}
                onChange={setGlobalColors}
                mode="panel"
                title="Override Colors & Font Across All Cover Previews (Synced Into Studio / PPT)"
              />
            </div>
          )}

          {showRatioBar && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Live Cover Aspect Ratio ({aspect.width}×{aspect.height})
                </label>
                <AspectRatioPicker value={aspect} onChange={setAspect} compact />
              </div>
              <ThemePicker
                themes={themes}
                value={themeKey}
                allowAuto
                autoResolvedTheme={resolveCardTheme(keywordFilter === 'all' ? 'explainer' : keywordFilter)}
                recommendedKeys={
                  keywordFilter !== 'all'
                    ? KEYWORDS.find((k) => k.slug === keywordFilter)?.recommendedThemes || []
                    : []
                }
                title="Live Cover Theme Preset"
                onChange={setThemeKey}
              />
            </div>
          )}
        </section>

        {/* Pagination Top */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-zinc-400">
          <span className="flex flex-wrap items-center gap-2">
            <span>
              Showing <strong>{pageItems.length}</strong> of <strong>{filtered.length}</strong> covers
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  chip.clear();
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10 text-slate-700 dark:text-zinc-200 hover:border-rose-300 hover:text-rose-700 dark:hover:text-pink-300"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-rose-600 dark:text-pink-400 hover:bg-rose-50 dark:hover:bg-pink-500/10"
              >
                Reset all
              </button>
            )}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 disabled:opacity-40 font-semibold"
              >
                Prev
              </button>
              <span className="font-bold">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 disabled:opacity-40 font-semibold"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {pageItems.length === 0 && (
          <section className="glass-card rounded-3xl p-10 text-center space-y-3">
            <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-zinc-600" />
            <p className="font-bold text-slate-900 dark:text-white">No covers match these filters</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Try a different search term, or clear the active filters to browse all covers.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 dark:bg-pink-600 hover:bg-rose-600"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear all filters</span>
            </button>
          </section>
        )}

        {/* Cover Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pageItems.map((cov) => {
            const { svg, cardTheme, cardTokens, mergedColors } = buildCoverPreview(cov);
            const badgeLabel = getKeywordEditionBadge(
              cov.keyword_slug,
              cov.style_key === 'custom' ? 'hero' : cov.style_key
            );
            const hasCustomColors = Object.values(mergedColors).some(Boolean);
            const studioUrl = buildStudioUrl({
              kind: 'ppt',
              keyword: cov.keyword_slug,
              coverMode: cov.is_custom && cov.image_url ? 'custom' : 'dynamic',
              coverStyle: cov.style_key === 'custom' ? 'hero' : cov.style_key,
              customCover: cov.is_custom && cov.image_url ? cov.image_url : null,
              theme: cardTheme.brand_key,
              aspect,
              topic: liveTopic,
              kicker: liveKicker,
              subtitle: liveSubtitle,
              colors: mergedColors,
            });

            return (
              <div
                key={cov.slug}
                className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div className="px-3.5 pt-3 pb-1 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10 shrink-0">
                      {cov.style_key}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 dark:bg-pink-500/15 text-rose-700 dark:text-pink-300 truncate">
                      {badgeLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-zinc-400 truncate max-w-[120px]">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                      style={{ background: cardTokens.palette.accent }}
                    />
                    <span className="truncate">{cardTheme.name}</span>
                  </span>
                  {cov.is_custom && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-indigo-600 text-white">
                      Custom Upload
                    </span>
                  )}
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewCover(cov)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewCover(cov);
                    }
                  }}
                  title="Click for full live preview, custom colors & reset"
                  className="group relative px-3 pb-3 pt-1.5 bg-stone-100/80 dark:bg-zinc-950/80 flex justify-center cursor-pointer"
                >
                  <div className={aspect.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[260px]'}>
                    <SvgCanvas svg={svg} aspect={aspect} />
                  </div>
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-4 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/85 text-white shadow">
                    <Eye className="w-3 h-3" /> Live Preview
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                        <span>{cov.keyword_name} Flavor</span>
                        <span className="text-slate-400 dark:text-zinc-500">{cov.style_key}</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                        {COVER_STYLES.find((cs) => cs.key === cov.style_key)?.name || cov.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                        {cov.description}
                      </p>
                    </div>

                    {/* Cover Colors Used (Read-only preview indicator; edit inside Preview & Export modal) */}
                    <div className="pt-2 border-t border-stone-200/60 dark:border-white/5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 shrink-0">
                        Colors Used
                      </span>
                      <PaletteSwatchEditor
                        basePalette={cardTheme.palette}
                        overrides={mergedColors}
                        mode="compact"
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {(['png', 'pdf', 'pptx'] as const).map((fmt) => {
                        const busy = exportingKey === `${cov.slug}:${fmt}`;
                        return (
                          <button
                            key={fmt}
                            type="button"
                            disabled={Boolean(exportingKey)}
                            onClick={() => handleQuickExport(cov, fmt)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold uppercase bg-stone-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-stone-200 disabled:opacity-50"
                          >
                            {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                            <span>{fmt}</span>
                          </button>
                        );
                      })}
                      {cov.is_custom && cov.id && (
                        <button
                          type="button"
                          onClick={() => handleDelete(cov)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewCover(cov)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview &amp; Export</span>
                      </button>

                      <Link
                        href={studioUrl}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-pink-600 dark:hover:bg-pink-500 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{hasCustomColors ? 'Use With Colors' : 'Use Cover'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <CoverUploadModal
        open={uploadOpen}
        defaultKeyword={keywordFilter === 'all' ? 'explainer' : keywordFilter}
        onClose={() => setUploadOpen(false)}
        onCreated={() => loadData()}
      />

      <CoverPreviewModal
        cover={previewCover}
        themes={themes}
        initialThemeKey={themeKey}
        initialAspect={aspect}
        initialColorOverrides={
          previewCover
            ? { ...globalColors, ...(cardColorOverrides[previewCover.slug] || {}) }
            : undefined
        }
        initialTopic={liveTopic}
        initialKicker={liveKicker}
        initialSubtitle={liveSubtitle}
        onColorsChange={(slug, next) =>
          setCardColorOverrides((prev) => ({
            ...prev,
            [slug]: next,
          }))
        }
        onClose={() => setPreviewCover(null)}
      />
    </>
  );
}
