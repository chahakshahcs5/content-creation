'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, RotateCcw, Sparkles, Type, X } from 'lucide-react';
import { useModalBehavior } from '@/lib/use-modal-behavior';
import { SvgCanvas } from '../SvgCanvas';
import { AspectRatioPicker } from '../pickers/AspectRatioPicker';
import { ExportMenu } from '../ExportMenu';
import { ThemePicker } from '../pickers/ThemePicker';
import { CoverLayoutPicker } from '../pickers/CoverLayoutPicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '../palette/PaletteSwatchEditor';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import {
  BUILTIN_THEMES,
  KEYWORDS,
  buildTopicPayload,
} from '@/lib/studio/catalog';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderCoverSvg } from '@/lib/studio/svg';
import { getKeywordEditionBadge } from '@/lib/studio/cover-art';
import type {
  AspectSpec,
  BrandThemeRecord,
  CoverStyleKey,
  CoverTemplateRecord,
} from '@/types/studio';

interface CoverPreviewModalProps {
  cover: CoverTemplateRecord | null;
  themes?: BrandThemeRecord[];
  initialThemeKey?: string;
  initialAspect: AspectSpec;
  initialColorOverrides?: PaletteColorOverrides;
  initialTopic?: string;
  initialKicker?: string;
  initialSubtitle?: string;
  onColorsChange?: (coverSlug: string, next: PaletteColorOverrides) => void;
  onClose: () => void;
}

export const CoverPreviewModal: React.FC<CoverPreviewModalProps> = ({
  cover,
  themes = BUILTIN_THEMES,
  initialThemeKey = 'auto',
  initialAspect,
  initialColorOverrides,
  initialTopic = '',
  initialKicker = '',
  initialSubtitle = '',
  onColorsChange,
  onClose,
}) => {
  const [aspect, setAspect] = useState<AspectSpec>(initialAspect);
  const [themeKey, setThemeKey] = useState<string>(initialThemeKey);
  const [styleKey, setStyleKey] = useState<CoverStyleKey>('hero');
  const [topicText, setTopicText] = useState('');
  const [kickerText, setKickerText] = useState('');
  const [subtitleText, setSubtitleText] = useState('');
  const [colorOverrides, setColorOverrides] = useState<PaletteColorOverrides>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  useModalBehavior(onClose, Boolean(cover));

  useEffect(() => {
    if (!cover) return;
    setAspect(initialAspect);
    setThemeKey(initialThemeKey || 'auto');
    setStyleKey(cover.style_key);
    setTopicText(initialTopic || cover.default_cover_data?.title || '');
    setKickerText(initialKicker || cover.default_cover_data?.kicker || '');
    setSubtitleText(initialSubtitle || cover.default_cover_data?.subtitle || '');
    setColorOverrides(initialColorOverrides ? { ...initialColorOverrides } : {});
  }, [
    cover,
    initialAspect,
    initialThemeKey,
    initialTopic,
    initialKicker,
    initialSubtitle,
    initialColorOverrides,
  ]);

  const resolvedTheme = useMemo(() => {
    if (!cover) return themes[0] || BUILTIN_THEMES[0];
    if (themeKey !== 'auto') {
      return themes.find((t) => t.brand_key === themeKey) || themes[0] || BUILTIN_THEMES[0];
    }
    const kw = KEYWORDS.find((k) => k.slug === cover.keyword_slug);
    const recKey = kw?.recommendedThemes?.[0];
    return themes.find((t) => t.brand_key === recKey) || themes[0] || BUILTIN_THEMES[0];
  }, [cover, themes, themeKey]);

  const { payload, svg } = useMemo(() => {
    if (!cover) return { payload: null, svg: '' };
    const cleanTopic = topicText.trim() || cover.default_cover_data.title;
    const basePayload = buildTopicPayload({
      keywordSlug: cover.keyword_slug,
      topic: cleanTopic,
      slideCount: 10,
      includeCover: true,
    });
    const editedPayload = {
      ...basePayload,
      topic: cleanTopic,
      cover: {
        ...(basePayload.cover || cover.default_cover_data),
        style: styleKey,
        kicker: kickerText.trim() || cover.default_cover_data.kicker,
        title: cleanTopic,
        subtitle: subtitleText.trim() || cover.default_cover_data.subtitle,
      },
    };
    const tokens = resolveThemeTokens({
      theme: resolvedTheme,
      hasCustomBgImage: Boolean(resolvedTheme.cover_bg_url || resolvedTheme.slide_bg_url),
      bgColorOverride: colorOverrides.canvasBg || null,
      accentOverride: colorOverrides.accent || null,
      secondaryOverride: colorOverrides.secondary || null,
      goldOverride: colorOverrides.gold || null,
      inkOverride: colorOverrides.ink || null,
      backgroundEnabled: true,
    });
    const rendered = renderCoverSvg({
      payload: editedPayload,
      aspect,
      tokens,
      coverMode: cover.style_key === 'custom' ? 'custom' : 'dynamic',
      coverStyle: styleKey,
      customCoverUri: cover.is_custom && cover.image_url ? cover.image_url : null,
      customCoverOverlay: true,
      branding: {
        brandingEnabled: true,
        backgroundEnabled: true,
        brandHandle: resolvedTheme.handle || '@content.studio',
        brandName: resolvedTheme.brand_name || 'Content Studio',
        brandLogoUrl: resolvedTheme.logo_url || null,
        polarity: resolvedTheme.polarity,
        customBgColor: colorOverrides.canvasBg || null,
        accentOverride: colorOverrides.accent || null,
        secondaryOverride: colorOverrides.secondary || null,
        goldOverride: colorOverrides.gold || null,
        inkOverride: colorOverrides.ink || null,
      },
      bgDataUri: resolvedTheme.cover_bg_url || resolvedTheme.slide_bg_url || null,
      coverBgDataUri: resolvedTheme.cover_bg_url || resolvedTheme.slide_bg_url || null,
      slideNum: 1,
      totalSlides: 10,
    });
    return { payload: editedPayload, svg: rendered };
  }, [cover, topicText, kickerText, subtitleText, styleKey, resolvedTheme, aspect, colorOverrides]);

  if (!cover || !payload) return null;

  const handleColorChange = (next: PaletteColorOverrides) => {
    setColorOverrides(next);
    onColorsChange?.(cover.slug, next);
  };

  const hasCustomColors = Object.values(colorOverrides).some(Boolean);
  const studioHref = buildStudioUrl({
    kind: 'ppt',
    keyword: cover.keyword_slug,
    coverMode: cover.is_custom && cover.image_url ? 'custom' : 'dynamic',
    coverStyle: styleKey,
    customCover: cover.is_custom && cover.image_url ? cover.image_url : null,
    theme: resolvedTheme.brand_key,
    aspect,
    topic: topicText,
    kicker: kickerText,
    subtitle: subtitleText,
    colors: colorOverrides,
  });

  const editionBadge = getKeywordEditionBadge(cover.keyword_slug, styleKey);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-900/65 dark:bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`${
          isFullscreen
            ? 'w-[98vw] max-w-none h-[96dvh] max-h-[96dvh]'
            : 'w-full max-w-6xl max-h-[92dvh]'
        } bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row`}
      >
        {/* Sticky Mobile Header */}
        <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-stone-200 dark:border-white/10">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400 truncate">
              {cover.keyword_name} · Live Cover Preview
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {cover.name}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cover preview"
            className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Left: Live Cover Preview */}
        <div className="lg:w-[48%] bg-stone-100 dark:bg-zinc-950 p-3.5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 lg:overflow-y-auto shrink-0 lg:shrink">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300">
                {styleKey.toUpperCase()}
              </span>
              {editionBadge && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-stone-200 dark:border-white/10">
                  {editionBadge}
                </span>
              )}
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {aspect.width} × {aspect.height} ({aspect.ratioText})
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center min-h-[220px] sm:min-h-[260px] py-2">
            <div className={aspect.orientation === 'landscape' ? 'w-full max-w-2xl' : isFullscreen ? 'w-full max-w-[420px] sm:max-w-[520px]' : 'w-full max-w-[240px] sm:max-w-[310px] lg:max-w-[360px]'}>
              <SvgCanvas svg={svg} aspect={aspect} />
            </div>
          </div>

          {cover.style_key !== 'custom' && (
            <div className="mt-3 pt-3 border-t border-stone-200 dark:border-white/10">
              <CoverLayoutPicker
                value={styleKey}
                keywordSlug={cover.keyword_slug}
                compact
                label="Compare Cover Layout & Edition"
                onChange={setStyleKey}
              />
            </div>
          )}
        </div>

        {/* Right: Color Picker, Text & Export Controls */}
        <div className="lg:w-[52%] p-4 sm:p-6 lg:overflow-y-auto flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="hidden lg:flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                  {cover.keyword_name} · Live Cover Preview
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {cover.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                  {cover.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  aria-label={isFullscreen ? 'Exit fullscreen preview' : 'Fullscreen preview'}
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cover preview"
                  className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="lg:hidden text-xs text-slate-600 dark:text-zinc-400">
              {cover.description}
            </p>

            {/* Live Typography Content */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" /> Test Your Title & Copy Live
                </span>
                {(topicText !== cover.default_cover_data.title ||
                  kickerText !== cover.default_cover_data.kicker ||
                  subtitleText !== cover.default_cover_data.subtitle) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTopicText(cover.default_cover_data.title);
                      setKickerText(cover.default_cover_data.kicker);
                      setSubtitleText(cover.default_cover_data.subtitle);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-pink-400 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset Copy
                  </button>
                )}
              </div>
              <input
                value={topicText}
                onChange={(e) => setTopicText(e.target.value)}
                placeholder="Cover headline / topic..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  value={kickerText}
                  onChange={(e) => setKickerText(e.target.value)}
                  placeholder="Kicker label..."
                  className="px-3 py-1.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white"
                />
                <input
                  value={subtitleText}
                  onChange={(e) => setSubtitleText(e.target.value)}
                  placeholder="Subtitle line..."
                  className="px-3 py-1.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Visual Theme & Background Switcher */}
            <ThemePicker
              themes={themes}
              value={themeKey}
              allowAuto
              autoResolvedTheme={resolvedTheme}
              recommendedKeys={
                KEYWORDS.find((k) => k.slug === cover.keyword_slug)?.recommendedThemes || []
              }
              title="Base Theme / Background"
              onChange={(nextKey) => {
                setThemeKey(nextKey);
                handleColorChange({});
              }}
            />

            {/* Live Palette & Font Customization */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={resolvedTheme.palette}
                overrides={colorOverrides}
                onChange={handleColorChange}
                mode="panel"
                title="Live Cover & Font Colors (Synced to Card & Studio)"
              />
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Aspect Ratio
              </label>
              <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            </div>

            {/* Direct Cover Export */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Export Cover Directly
              </label>
              <ExportMenu
                svgs={[svg]}
                payload={{ ...payload, slides: [] }}
                aspect={aspect}
                fileBaseName={`${cover.slug}-${aspect.key}`}
                allowedFormats={['png', 'jpg', 'svg', 'pdf', 'pptx']}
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
                {hasCustomColors ? 'Use Cover With Custom Colors' : 'Use Cover in Studio'}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
