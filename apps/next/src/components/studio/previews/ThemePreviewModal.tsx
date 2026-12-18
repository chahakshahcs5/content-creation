'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { SvgCanvas } from '../SvgCanvas';
import { AspectRatioPicker } from '../pickers/AspectRatioPicker';
import { ExportMenu } from '../ExportMenu';
import { ModernSelect } from '../../ModernSelect';
import { SIGNATURE_COVER_STYLE_KEYS } from '../pickers/CoverLayoutPicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '../palette/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import { COVER_STYLES, KEYWORDS, buildTopicPayload, getKeywordCoverEdition } from '@/lib/studio/catalog';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderDeckSvgs, renderInfographicSvg } from '@/lib/studio/svg';
import type {
  AspectSpec,
  BrandThemeRecord,
  CoverStyleKey,
  KeywordSlug,
} from '@/types/studio';

interface ThemePreviewModalProps {
  theme: BrandThemeRecord | null;
  initialAspect: AspectSpec;
  initialKeyword?: KeywordSlug;
  initialCoverStyle?: CoverStyleKey;
  initialViewMode?: 'deck' | 'infographic';
  initialSlideIdx?: number;
  initialBranding?: boolean;
  initialTopic?: string;
  initialColorOverrides?: PaletteColorOverrides;
  onColorsChange?: (brandKey: string, next: PaletteColorOverrides) => void;
  onSaveCustomColors?: (
    brandKey: string,
    next: PaletteColorOverrides
  ) => Promise<void> | void;
  savingCustomColors?: boolean;
  onClose: () => void;
}

export const ThemePreviewModal: React.FC<ThemePreviewModalProps> = ({
  theme,
  initialAspect,
  initialKeyword,
  initialCoverStyle,
  initialViewMode,
  initialSlideIdx = 1,
  initialBranding = true,
  initialTopic = '',
  initialColorOverrides,
  onColorsChange,
  onSaveCustomColors,
  savingCustomColors = false,
  onClose,
}) => {
  const [aspect, setAspect] = useState<AspectSpec>(initialAspect);
  const [viewMode, setViewMode] = useState<'deck' | 'infographic'>('deck');
  const [slideIdx, setSlideIdx] = useState(1); // Start on Hero Stat slide by default
  const [keywordSlug, setKeywordSlug] = useState<KeywordSlug>('explainer');
  const [coverStyle, setCoverStyle] = useState<CoverStyleKey>('hero');
  const [brandingEnabled, setBrandingEnabled] = useState(true);
  const [topicText, setTopicText] = useState('');
  const [colorOverrides, setColorOverrides] = useState<PaletteColorOverrides>({});

  useEffect(() => {
    if (!theme) return;
    setAspect(initialAspect);
    setKeywordSlug(initialKeyword || (theme.recommended_keywords?.[0] as KeywordSlug) || 'explainer');
    setCoverStyle(
      initialCoverStyle && initialCoverStyle !== 'custom'
        ? initialCoverStyle
        : theme.active_cover_style === 'custom'
        ? 'hero'
        : theme.active_cover_style || 'hero'
    );
    setBrandingEnabled(initialBranding);
    setTopicText(initialTopic || '');
    setColorOverrides(initialColorOverrides ? { ...initialColorOverrides } : {});
    setViewMode(initialViewMode || 'deck');
    setSlideIdx(typeof initialSlideIdx === 'number' ? initialSlideIdx : 1);
  }, [
    theme,
    initialAspect,
    initialKeyword,
    initialCoverStyle,
    initialViewMode,
    initialSlideIdx,
    initialBranding,
    initialTopic,
    initialColorOverrides,
  ]);

  const { payload, deckSvgs, infographicSvg } = useMemo(() => {
    if (!theme) return { payload: null, deckSvgs: [], infographicSvg: '' };
    const p = buildTopicPayload({
      keywordSlug,
      topic: topicText.trim() || undefined,
      slideCount: 10,
      includeCover: true,
      variantKey: 'editorial-signature',
    });
    const tokens = resolveThemeTokens({
      theme,
      hasCustomBgImage: Boolean(theme.slide_bg_url || theme.cover_bg_url),
      bgColorOverride: colorOverrides.canvasBg || null,
      accentOverride: colorOverrides.accent || null,
      secondaryOverride: colorOverrides.secondary || null,
      goldOverride: colorOverrides.gold || null,
      inkOverride: colorOverrides.ink || null,
      backgroundEnabled: true,
    });
    const branding = {
      brandingEnabled,
      backgroundEnabled: true,
      brandHandle: theme.handle || '@content.studio',
      brandName: theme.brand_name || 'Content Studio',
      brandLogoUrl: theme.logo_url || null,
      polarity: theme.polarity,
      customBgColor: colorOverrides.canvasBg || null,
      accentOverride: colorOverrides.accent || null,
      secondaryOverride: colorOverrides.secondary || null,
      goldOverride: colorOverrides.gold || null,
      inkOverride: colorOverrides.ink || null,
    };
    const deck = renderDeckSvgs({
      payload: p,
      aspect,
      tokens,
      variantKey: 'editorial-signature',
      coverMode: 'dynamic',
      coverStyle,
      branding,
      bgDataUri: theme.slide_bg_url || null,
      coverBgDataUri: theme.cover_bg_url || theme.slide_bg_url || null,
    });
    const info = renderInfographicSvg({
      payload: p,
      aspect,
      tokens,
      variantKey: 'broadsheet',
      branding,
      bgDataUri: theme.slide_bg_url || null,
    });
    return { payload: p, deckSvgs: deck, infographicSvg: info };
  }, [theme, keywordSlug, topicText, coverStyle, aspect, brandingEnabled, colorOverrides]);

  if (!theme || !payload) return null;

  const activeSvgs = viewMode === 'infographic' ? [infographicSvg] : deckSvgs;
  const safeIdx = viewMode === 'infographic' ? 0 : Math.min(slideIdx, Math.max(0, deckSvgs.length - 1));

  const handleColorChange = (next: PaletteColorOverrides) => {
    setColorOverrides(next);
    onColorsChange?.(theme.brand_key, next);
  };

  const hasCustomColors = Object.values(colorOverrides).some(Boolean);
  const studioHref = buildStudioUrl({
    kind: viewMode === 'infographic' ? 'infographic' : 'ppt',
    theme: theme.brand_key,
    keyword: keywordSlug,
    coverStyle,
    brandingEnabled,
    aspect,
    topic: topicText.trim() || undefined,
    slideIdx: viewMode === 'deck' ? safeIdx : 0,
    colors: colorOverrides,
  });

  const quickSlides = [
    { label: 'Cover', idx: 0 },
    { label: 'Hero Stat', idx: 1 },
    { label: 'Cards', idx: 2 },
    { label: 'Closing', idx: Math.max(0, deckSvgs.length - 1) },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-900/65 dark:bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[92dvh] bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row"
      >
        {/* Sticky Mobile Header */}
        <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-stone-200 dark:border-white/10">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400 truncate">
              {theme.polarity} · {theme.style_family}
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {theme.name}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme preview"
            className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Left: Live Rendered Preview across Cover, Slides, and Infographic */}
        <div className="lg:w-[50%] bg-stone-100 dark:bg-zinc-950 p-3.5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 lg:overflow-y-auto shrink-0 lg:shrink">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {quickSlides.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    setViewMode('deck');
                    setSlideIdx(q.idx);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                    viewMode === 'deck' && safeIdx === q.idx
                      ? 'bg-slate-900 text-white dark:bg-pink-600'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10'
                  }`}
                >
                  {q.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setViewMode('infographic')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                  viewMode === 'infographic'
                    ? 'bg-slate-900 text-white dark:bg-pink-600'
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10'
                }`}
              >
                Infographic
              </button>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {aspect.width} × {aspect.height}
            </span>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[220px] sm:min-h-[260px] py-2">
            <div className={aspect.orientation === 'landscape' ? 'w-full max-w-xl' : 'w-full max-w-[240px] sm:max-w-[310px] lg:max-w-[360px]'}>
              {activeSvgs[safeIdx] && <SvgCanvas svg={activeSvgs[safeIdx]} aspect={aspect} />}
            </div>

            {viewMode === 'deck' && deckSvgs.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p > 0 ? p - 1 : deckSvgs.length - 1))}
                  className="absolute left-1 sm:left-2 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p < deckSvgs.length - 1 ? p + 1 : 0))}
                  className="absolute right-1 sm:right-2 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {viewMode === 'deck' && deckSvgs.length > 1 && (
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
              {deckSvgs.map((sSvg, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`shrink-0 w-12 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === safeIdx
                      ? 'border-rose-500 scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  title={`Slide ${idx + 1}`}
                >
                  <SvgCanvas svg={sSvg} aspect={aspect} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Palette Editor, Reset, Save & Studio Handoff */}
        <div className="lg:w-[50%] p-4 sm:p-6 lg:overflow-y-auto flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="hidden lg:flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                    {theme.polarity}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 dark:bg-pink-500/15 text-rose-700 dark:text-pink-300">
                    {theme.style_family}
                  </span>
                  {theme.theme_config?.cardStyle && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300">
                      {theme.theme_config.cardStyle}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                  {theme.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                  {theme.description}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close theme preview"
                className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="lg:hidden text-xs text-slate-600 dark:text-zinc-400">
              {theme.description}
            </p>

            {/* Optional Topic Title */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                <Type className="w-3 h-3" /> Test Custom Topic (Optional)
              </label>
              <input
                type="text"
                value={topicText}
                onChange={(e) => setTopicText(e.target.value)}
                placeholder={`Default sample: ${payload.topic}`}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Live Sample Controls: Keyword & Cover Style & Chrome */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                  <Palette className="w-3 h-3" /> Preview Topic Style
                </label>
                <ModernSelect
                  value={keywordSlug}
                  ariaLabel="Preview Topic Style"
                  fullWidth
                  searchable
                  searchPlaceholder="Search 37 keywords..."
                  onChange={(val) => setKeywordSlug(val as KeywordSlug)}
                  options={KEYWORDS.map((kw) => ({
                    value: kw.slug,
                    label: kw.name,
                    badge: theme?.recommended_keywords?.includes(kw.slug)
                      ? 'Best Match'
                      : kw.categoryName,
                  }))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Cover Edition &amp; Chrome
                </label>
                <div className="flex items-center gap-2">
                  <ModernSelect
                    value={coverStyle}
                    ariaLabel="Cover Edition"
                    className="flex-1"
                    fullWidth
                    searchable={false}
                    onChange={(val) => {
                      setCoverStyle(val as CoverStyleKey);
                      setViewMode('deck');
                      setSlideIdx(0);
                    }}
                    options={COVER_STYLES.map((st) => {
                      const isSig = SIGNATURE_COVER_STYLE_KEYS.has(st.key);
                      return {
                        value: st.key,
                        label: getKeywordCoverEdition(keywordSlug, st.key)?.name || st.name,
                        badge: isSig ? 'Signature' : 'Base',
                      };
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setBrandingEnabled((b) => !b)}
                    className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border shrink-0 ${
                      brandingEnabled
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                        : 'bg-stone-100 text-slate-600 border-stone-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-white/10'
                    }`}
                  >
                    {brandingEnabled ? 'Chrome On' : 'Chrome Off'}
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive 5-Color & Font Color Editor */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2.5">
              <PaletteSwatchEditor
                basePalette={theme.palette}
                overrides={colorOverrides}
                onChange={handleColorChange}
                mode="panel"
                title="Live Theme & Font Colors (Updates Cover, All Slides & Infographic)"
              />
              {!theme.is_builtin && hasCustomColors && onSaveCustomColors && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    disabled={savingCustomColors}
                    onClick={() => onSaveCustomColors(theme.brand_key, colorOverrides)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-zinc-900 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingCustomColors ? 'Saving...' : 'Save Palette to This Theme'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Test Aspect Ratio
              </label>
              <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            </div>

            {/* Direct Sample Export */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Export Sample With Active Colors
              </label>
              <ExportMenu
                svgs={activeSvgs}
                payload={payload}
                aspect={aspect}
                fileBaseName={`${theme.brand_key}-${keywordSlug}-${viewMode}`}
                compact
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                Close Preview
              </button>
              {hasCustomColors && (
                <button
                  type="button"
                  onClick={() => handleColorChange({})}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Colors
                </button>
              )}
            </div>
            <Link
              href={studioHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {hasCustomColors ? 'Use This Theme With Custom Colors' : 'Use This Theme'}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
