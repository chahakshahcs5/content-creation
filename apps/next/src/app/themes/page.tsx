'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Palette,
  Plus,
  Sparkles,
  Trash2,
  CheckCircle2,
  Layers,
  Image as ImageIcon,
  Sun,
  Moon,
  Eye,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BUILTIN_THEMES, KEYWORDS, buildTopicPayload } from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderCoverSvg, renderInfographicSvg, renderInnerSlideSvg } from '@/lib/studio/svg';
import {
  deleteCustomTheme,
  fetchStudioThemes,
  updateThemeRecord,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { ThemeUploadModal } from '@/components/studio/uploads/ThemeUploadModal';
import { ThemePreviewModal } from '@/components/studio/previews/ThemePreviewModal';
import { CoverLayoutPicker } from '@/components/studio/pickers/CoverLayoutPicker';
import { ModernSelect } from '@/components/ModernSelect';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '@/components/studio/palette/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import type { AspectSpec, BrandThemeRecord, CoverStyleKey, KeywordSlug } from '@/types/studio';

const PER_PAGE = 18;

export default function ThemesExplorePage() {
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [polarityFilter, setPolarityFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [styleFilter, setStyleFilter] = useState<string>('all');
  const [keywordFilter, setKeywordFilter] = useState<'all' | KeywordSlug>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'tone'>('featured');
  const [page, setPage] = useState(1);
  const [previewMode, setPreviewMode] = useState<'slide' | 'infographic' | 'cover'>('slide');
  const [coverStylePreview, setCoverStylePreview] = useState<CoverStyleKey>('hero');
  const [liveTopic, setLiveTopic] = useState('');
  const [previewAspect, setPreviewAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [showColorBar, setShowColorBar] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [globalColors, setGlobalColors] = useState<PaletteColorOverrides>({});
  const [showBranding, setShowBranding] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<BrandThemeRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [themeColorOverrides, setThemeColorOverrides] = useState<
    Record<string, PaletteColorOverrides>
  >({});
  const [savingColorsKey, setSavingColorsKey] = useState<string | null>(null);

  const loadThemes = useCallback(async () => {
    try {
      const data = await fetchStudioThemes();
      if (data.length > 0) setThemes(data);
    } catch {
      // keep fallback
    }
  }, []);

  useEffect(() => {
    loadThemes();
  }, [loadThemes]);

  const styleFamilies = useMemo(() => {
    const set = new Set<string>(themes.map((t) => t.style_family || 'editorial'));
    return ['all', ...Array.from(set)];
  }, [themes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = themes.filter((t) => {
      if (polarityFilter !== 'all' && t.polarity !== polarityFilter) return false;
      if (styleFilter !== 'all' && t.style_family !== styleFilter) return false;
      if (keywordFilter !== 'all' && !(t.recommended_keywords || []).includes(keywordFilter)) {
        return false;
      }
      if (q) {
        const hay = [
          t.name,
          t.description,
          t.style_family,
          t.polarity,
          t.theme_config?.pattern,
          t.theme_config?.cardStyle,
          t.theme_config?.fontStyle,
          ...(t.recommended_keywords || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'tone') {
      return [...list].sort(
        (a, b) => a.polarity.localeCompare(b.polarity) || a.name.localeCompare(b.name)
      );
    }
    return list;
  }, [themes, polarityFilter, styleFilter, keywordFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const activeFilterCount =
    (polarityFilter !== 'all' ? 1 : 0) +
    (styleFilter !== 'all' ? 1 : 0) +
    (keywordFilter !== 'all' ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const resetFilters = () => {
    setPolarityFilter('all');
    setStyleFilter('all');
    setKeywordFilter('all');
    setSearch('');
    setSortBy('featured');
    setPage(1);
  };

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (polarityFilter !== 'all') {
    activeChips.push({
      key: 'polarity',
      label: polarityFilter === 'dark' ? 'Dark tone' : 'Light tone',
      clear: () => setPolarityFilter('all'),
    });
  }
  if (styleFilter !== 'all') {
    activeChips.push({ key: 'style', label: styleFilter, clear: () => setStyleFilter('all') });
  }
  if (keywordFilter !== 'all') {
    activeChips.push({
      key: 'keyword',
      label: KEYWORDS.find((k) => k.slug === keywordFilter)?.name || keywordFilter,
      clear: () => setKeywordFilter('all'),
    });
  }
  if (search.trim()) {
    activeChips.push({
      key: 'search',
      label: `“${search.trim()}”`,
      clear: () => setSearch(''),
    });
  }

  const samplePayload = useMemo(
    () =>
      buildTopicPayload({
        keywordSlug: keywordFilter === 'all' ? 'explainer' : keywordFilter,
        topic: liveTopic.trim() || undefined,
        slideCount: 10,
      }),
    [keywordFilter, liveTopic]
  );

  const handleSetDefault = async (theme: BrandThemeRecord) => {
    if (!theme.id) return;
    try {
      setBusyId(theme.id);
      await updateThemeRecord(theme.id, { is_default: true });
      await loadThemes();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (theme: BrandThemeRecord) => {
    if (!theme.id || !theme.is_custom) return;
    if (!confirm(`Delete custom theme "${theme.name}"?`)) return;
    try {
      setBusyId(theme.id);
      await deleteCustomTheme(theme.id);
      await loadThemes();
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveCustomThemeColors = async (
    theme: BrandThemeRecord,
    explicitOverrides?: PaletteColorOverrides
  ) => {
    const ov = explicitOverrides || themeColorOverrides[theme.brand_key];
    if (!theme.id || !theme.is_custom || !ov) return;
    try {
      setSavingColorsKey(theme.brand_key);
      const nextPalette = {
        ...theme.palette,
        ...(ov.canvasBg ? { canvasBg: ov.canvasBg, canvasBgAlt: ov.canvasBg } : {}),
        ...(ov.accent ? { accent: ov.accent } : {}),
        ...(ov.secondary ? { secondary: ov.secondary } : {}),
        ...(ov.gold ? { gold: ov.gold } : {}),
        ...(ov.ink ? { ink: ov.ink, inkStrong: ov.ink, body: ov.ink } : {}),
      };
      await updateThemeRecord(theme.id, { palette: nextPalette });
      setThemeColorOverrides((prev) => {
        const next = { ...prev };
        delete next[theme.brand_key];
        return next;
      });
      await loadThemes();
    } finally {
      setSavingColorsKey(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <section className="rounded-3xl border border-stone-200/90 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20">
                <Palette className="w-3.5 h-3.5" />
                <span>Explore Themes &amp; Backgrounds ({themes.length} Available)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Explore PPT &amp; Infographic Themes &amp; Backgrounds
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Preview curated editorial backgrounds and color systems layered beneath our PPT slides, infographics, and covers — or upload your own brand background image, logo, and custom palette.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm shrink-0 self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Custom Background / Theme</span>
            </button>
          </div>
        </section>

        {/* Filter & Live Layer Controls (Matches Gallery Preview Toolbar) */}
        <section className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <input
              type="text"
              value={liveTopic}
              onChange={(e) => setLiveTopic(e.target.value)}
              placeholder={`Optional: Type a custom topic headline to preview live across all ${themes.length} themes...`}
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
            />
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowColorBar((c) => !c)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Ratio &amp; Presets</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={`Search ${themes.length} themes by name, style, tone, pattern, keyword...`}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>
            <ModernSelect
              value={sortBy}
              ariaLabel="Sort themes"
              prefix="Sort"
              searchable={false}
              onChange={(val) => {
                setSortBy(val as 'featured' | 'name' | 'tone');
                setPage(1);
              }}
              options={[
                { value: 'featured', label: 'Featured Order' },
                { value: 'name', label: 'Name A–Z' },
                { value: 'tone', label: 'By Tone' },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Polarity filter */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10">
                {([
                  { v: 'all', l: 'All Tones', icon: Palette },
                  { v: 'light', l: 'Light', icon: Sun },
                  { v: 'dark', l: 'Dark', icon: Moon },
                ] as const).map(({ v, l, icon: Icon }) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPolarityFilter(v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      polarityFilter === v
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{l}</span>
                  </button>
                ))}
              </div>

              <ModernSelect
                value={styleFilter}
                ariaLabel="Filter by theme style family"
                prefix="Style"
                searchable={false}
                onChange={setStyleFilter}
                options={styleFamilies.map((st) => ({
                  value: st,
                  label: st === 'all' ? 'All Families' : st,
                }))}
              />

              <ModernSelect
                value={keywordFilter}
                ariaLabel="Filter themes by recommended keyword"
                prefix="For"
                searchable
                searchPlaceholder="Search 37 keywords..."
                onChange={(val) => setKeywordFilter(val as 'all' | KeywordSlug)}
                options={[
                  { value: 'all', label: 'All 37 Keywords' },
                  ...KEYWORDS.map((k) => ({
                    value: k.slug,
                    label: `${k.num}. ${k.name}`,
                    badge: k.categoryName,
                  })),
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10">
                {([
                  { v: 'slide', l: 'PPT Slide', icon: Layers },
                  { v: 'infographic', l: 'Infographic', icon: ImageIcon },
                  { v: 'cover', l: 'Cover', icon: Sparkles },
                ] as const).map(({ v, l, icon: Icon }) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPreviewMode(v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      previewMode === v
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{l}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowBranding((b) => !b)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                  showBranding
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                    : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-white/10 text-slate-600 dark:text-zinc-400'
                }`}
              >
                Brand Chrome: {showBranding ? 'ON' : 'OFF (Optional)'}
              </button>
            </div>
          </div>

          {showColorBar && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={(themes[0] || BUILTIN_THEMES[0]).palette}
                overrides={globalColors}
                onChange={setGlobalColors}
                mode="panel"
                title="Override Colors & Font Across All Theme Previews (Synced to Studio)"
              />
            </div>
          )}

          {showControls && (
            <div className="pt-3 border-t border-stone-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Live Preview Aspect Ratio ({previewAspect.width}×{previewAspect.height})
                </label>
                <AspectRatioPicker value={previewAspect} onChange={setPreviewAspect} compact />
              </div>
              <CoverLayoutPicker
                value={coverStylePreview}
                keywordSlug={keywordFilter === 'all' ? 'explainer' : keywordFilter}
                compact
                label="Cover Layout & Edition (When Previewing Covers)"
                onChange={(st) => {
                  setCoverStylePreview(st);
                  setPreviewMode('cover');
                }}
              />
            </div>
          )}
        </section>

        {/* Results meta + active filters + pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-zinc-400">
          <span>
            Showing <strong>{pageItems.length}</strong> of <strong>{filtered.length}</strong> themes
            {activeFilterCount > 0
              ? ` · ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : ''}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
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
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-rose-600 dark:text-pink-400 hover:bg-rose-50 dark:hover:bg-pink-500/10"
              >
                Reset all
              </button>
            )}
            {totalPages > 1 && (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* Themes Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pageItems.map((th) => {
            const ov = { ...globalColors, ...(themeColorOverrides[th.brand_key] || {}) };
            const hasEdits = Object.values(ov).some(Boolean);
            const tokens = resolveThemeTokens({
              theme: th,
              hasCustomBgImage: Boolean(th.slide_bg_url),
              bgColorOverride: ov.canvasBg || null,
              accentOverride: ov.accent || null,
              secondaryOverride: ov.secondary || null,
              goldOverride: ov.gold || null,
              inkOverride: ov.ink || null,
              backgroundEnabled: true,
            });
            const studioThemeHref = buildStudioUrl({
              kind: previewMode === 'infographic' ? 'infographic' : 'ppt',
              theme: th.brand_key,
              keyword: keywordFilter === 'all' ? undefined : keywordFilter,
              coverStyle: previewMode === 'cover' ? coverStylePreview : undefined,
              topic: liveTopic.trim() || undefined,
              brandingEnabled: showBranding,
              aspect: previewAspect,
              colors: ov,
            });
            const branding = {
              brandingEnabled: showBranding,
              backgroundEnabled: true,
              brandHandle: th.handle || '@content.studio',
              brandName: th.brand_name || 'Content Studio',
              brandLogoUrl: th.logo_url || null,
              polarity: th.polarity,
            };
            const svg =
              previewMode === 'infographic'
                ? renderInfographicSvg({
                    payload: samplePayload,
                    aspect: previewAspect,
                    tokens,
                    variantKey: 'broadsheet',
                    branding,
                    bgDataUri: th.slide_bg_url || null,
                  })
                : previewMode === 'cover'
                ? renderCoverSvg({
                    payload: samplePayload,
                    aspect: previewAspect,
                    tokens,
                    coverStyle: coverStylePreview,
                    branding,
                    bgDataUri: th.cover_bg_url || th.slide_bg_url || null,
                  })
                : renderInnerSlideSvg({
                    payload: samplePayload,
                    slide: samplePayload.slides[0],
                    aspect: previewAspect,
                    tokens,
                    slideNum: 2,
                    totalSlides: 10,
                    branding,
                    bgDataUri: th.slide_bg_url || null,
                  });

            return (
              <div
                key={th.brand_key}
                className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div className="px-3.5 pt-3 pb-1 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10">
                      {th.polarity}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-white dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-stone-200 dark:border-white/10">
                      {th.style_family}
                    </span>
                    {th.theme_config?.pattern && th.theme_config.pattern !== 'none' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/25">
                        {th.theme_config.pattern}
                      </span>
                    )}
                    {th.theme_config?.cardStyle && th.theme_config.cardStyle !== 'rounded' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/25">
                        {th.theme_config.cardStyle}
                      </span>
                    )}
                    {th.theme_config?.fontStyle && th.theme_config.fontStyle !== 'modern-sans' && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300 border border-rose-200/70 dark:border-pink-500/25">
                        {th.theme_config.fontStyle}
                      </span>
                    )}
                    {th.is_custom && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-indigo-600 text-white">
                        Custom Upload
                      </span>
                    )}
                    {th.is_default && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-emerald-600 text-white flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Active Default
                      </span>
                    )}
                  </div>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewTheme(th)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewTheme(th);
                    }
                  }}
                  title="Click for full live theme preview across cover, slides & infographic"
                  className="group relative px-3 pb-3 pt-1.5 bg-stone-100/80 dark:bg-zinc-950/80 flex justify-center cursor-pointer"
                >
                  <div className="w-full max-w-[260px]">
                    <SvgCanvas svg={svg} aspect={previewAspect} />
                  </div>
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-4 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/85 text-white shadow">
                    <Eye className="w-3 h-3" /> Live Preview
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">{th.name}</h3>
                      <PaletteSwatchEditor
                        basePalette={th.palette}
                        overrides={ov}
                        mode="compact"
                        readOnly
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{th.description}</p>
                    {th.recommended_keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {th.recommended_keywords.slice(0, 4).map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-stone-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {th.is_custom && th.id && hasEdits && (
                        <button
                          type="button"
                          disabled={savingColorsKey === th.brand_key}
                          onClick={() => handleSaveCustomThemeColors(th)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {savingColorsKey === th.brand_key ? 'Saving...' : 'Save Colors'}
                        </button>
                      )}
                      {th.id && !th.is_default && (
                        <button
                          type="button"
                          disabled={busyId === th.id}
                          onClick={() => handleSetDefault(th)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-white/10 hover:bg-stone-100 dark:hover:bg-zinc-800"
                        >
                          Set Default
                        </button>
                      )}
                      {th.is_custom && th.id && (
                        <button
                          type="button"
                          disabled={busyId === th.id}
                          onClick={() => handleDelete(th)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                          title="Delete custom theme"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewTheme(th)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview &amp; Export</span>
                      </button>

                      <Link
                        href={studioThemeHref}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-pink-600 dark:hover:bg-pink-500 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{hasEdits ? 'Use With Colors' : 'Use This Theme'}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {pageItems.length === 0 && (
          <section className="glass-card rounded-3xl p-10 text-center space-y-3">
            <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-zinc-600" />
            <p className="font-bold text-slate-900 dark:text-white">No themes match these filters</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Try a different search term, or clear the active filters to browse all themes.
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

      <ThemeUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={() => loadThemes()}
      />

      <ThemePreviewModal
        theme={previewTheme}
        initialAspect={previewAspect}
        initialKeyword={keywordFilter === 'all' ? 'explainer' : keywordFilter}
        initialCoverStyle={coverStylePreview}
        initialViewMode={previewMode === 'infographic' ? 'infographic' : 'deck'}
        initialSlideIdx={previewMode === 'cover' ? 0 : 1}
        initialBranding={showBranding}
        initialTopic={liveTopic}
        initialColorOverrides={
          previewTheme
            ? { ...globalColors, ...(themeColorOverrides[previewTheme.brand_key] || {}) }
            : undefined
        }
        onColorsChange={(brandKey, next) =>
          setThemeColorOverrides((prev) => ({
            ...prev,
            [brandKey]: next,
          }))
        }
        onSaveCustomColors={async (brandKey, next) => {
          const target = themes.find((t) => t.brand_key === brandKey);
          if (!target) return;
          setThemeColorOverrides((prev) => ({ ...prev, [brandKey]: next }));
          await handleSaveCustomThemeColors(target, next);
        }}
        savingCustomColors={Boolean(savingColorsKey)}
        onClose={() => setPreviewTheme(null)}
      />
    </>
  );
}
