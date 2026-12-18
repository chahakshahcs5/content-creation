'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles,
  X,
  Layers,
  EyeOff,
  Download,
  Type,
} from 'lucide-react';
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
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import { resolveTemplateCoverStyle } from '@/lib/studio/template-cover';
import { buildTopicPayload, BUILTIN_THEMES } from '@/lib/studio/catalog';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { renderDeckSvgs, renderInfographicSvg } from '@/lib/studio/svg';
import type {
  AspectSpec,
  BrandThemeRecord,
  CoverMode,
  CoverStyleKey,
  TemplateRecord,
} from '@/types/studio';

interface TemplatePreviewModalProps {
  template: TemplateRecord | null;
  themes?: BrandThemeRecord[];
  initialThemeKey?: string;
  initialAspect?: AspectSpec;
  initialColorOverrides?: PaletteColorOverrides;
  onColorsChange?: (templateSlug: string, next: PaletteColorOverrides) => void;
  onClose: () => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  themes = BUILTIN_THEMES,
  initialThemeKey,
  initialAspect,
  initialColorOverrides,
  onColorsChange,
  onClose,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideCount, setSlideCount] = useState(10);
  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [selectedThemeKey, setSelectedThemeKey] = useState<string>('warm-parchment');
  const [coverMode, setCoverMode] = useState<CoverMode>('dynamic');
  const [coverStyle, setCoverStyle] = useState<CoverStyleKey>('hero');
  const [brandingEnabled, setBrandingEnabled] = useState(true);
  const [topicText, setTopicText] = useState('');
  const [colorOverrides, setColorOverrides] = useState<PaletteColorOverrides>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  useModalBehavior(onClose, Boolean(template));

  useEffect(() => {
    if (template) {
      setSelectedThemeKey(
        initialThemeKey || template.recommended_themes?.[0] || 'warm-parchment'
      );
      if (initialAspect) setAspect(initialAspect);
      setSlideCount(Math.max(10, Math.min(20, template.default_slide_count || 10)));
      setCoverMode('dynamic');
      setCoverStyle(resolveTemplateCoverStyle(template));
      setBrandingEnabled(true);
      setTopicText('');
      setColorOverrides(initialColorOverrides ? { ...initialColorOverrides } : {});
      setSlideIdx(0);
    }
  }, [template, initialThemeKey, initialAspect, initialColorOverrides]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.brand_key === selectedThemeKey) || themes[0] || BUILTIN_THEMES[0],
    [themes, selectedThemeKey]
  );

  const { payload, svgs } = useMemo(() => {
    if (!template) return { payload: null, svgs: [] };
    const p = buildTopicPayload({
      keywordSlug: template.keyword_slug,
      topic: topicText.trim() || undefined,
      slideCount: template.kind === 'ppt' ? slideCount : 10,
      includeCover: coverMode !== 'none',
      variantKey: template.variant_key,
    });
    const tokens = resolveThemeTokens({
      theme: activeTheme,
      hasCustomBgImage: Boolean(activeTheme.slide_bg_url),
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
      brandHandle: activeTheme.handle || '@content.studio',
      brandName: activeTheme.brand_name || 'Content Studio',
      brandLogoUrl: activeTheme.logo_url || null,
      polarity: activeTheme.polarity,
      customBgColor: colorOverrides.canvasBg || null,
      accentOverride: colorOverrides.accent || null,
      secondaryOverride: colorOverrides.secondary || null,
      goldOverride: colorOverrides.gold || null,
      inkOverride: colorOverrides.ink || null,
    };
    const rendered =
      template.kind === 'infographic'
        ? [
            renderInfographicSvg({
              payload: p,
              aspect,
              tokens,
              variantKey: template.variant_key as 'broadsheet' | 'bento' | 'split',
              branding,
              bgDataUri: activeTheme.slide_bg_url || null,
            }),
          ]
        : renderDeckSvgs({
            payload: p,
            aspect,
            tokens,
            variantKey: template.variant_key,
            coverMode,
            coverStyle,
            branding,
            bgDataUri: activeTheme.slide_bg_url || null,
            coverBgDataUri: activeTheme.cover_bg_url || activeTheme.slide_bg_url || null,
          });
    return { payload: p, svgs: rendered };
  }, [template, topicText, slideCount, coverMode, coverStyle, activeTheme, aspect, brandingEnabled, colorOverrides]);

  if (!template || !payload) return null;
  const safeIdx = Math.min(slideIdx, Math.max(0, svgs.length - 1));
  const originalPptxUrl =
    template.kind === 'ppt' &&
    typeof template.schema_spec?.pptxPublicUrl === 'string' &&
    template.schema_spec.pptxPublicUrl.startsWith('http')
      ? template.schema_spec.pptxPublicUrl
      : null;

  const handleColorChange = (next: PaletteColorOverrides) => {
    setColorOverrides(next);
    onColorsChange?.(template.slug, next);
  };

  const studioHref = buildStudioUrl({
    kind: template.kind,
    keyword: template.keyword_slug,
    variant: template.variant_key,
    theme: activeTheme.brand_key,
    aspect,
    slideCount: template.kind === 'ppt' ? slideCount : undefined,
    coverMode: template.kind === 'ppt' ? coverMode : undefined,
    coverStyle: template.kind === 'ppt' && coverMode !== 'none' ? coverStyle : undefined,
    brandingEnabled,
    topic: topicText.trim() || undefined,
    slideIdx: safeIdx,
    colors: colorOverrides,
  });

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
        {/* Sticky Mobile Modal Top Bar */}
        <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-stone-200 dark:border-white/10">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400 truncate">
              {template.category_name} · {template.keyword_name}
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {template.name}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Left: Live Rendered Preview */}
        <div className="lg:w-[50%] bg-stone-100 dark:bg-zinc-950 p-3.5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 lg:overflow-y-auto shrink-0 lg:shrink">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300">
              {template.kind === 'ppt' ? `${svgs.length}-Slide PPT` : 'Single Infographic'}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {aspect.width} × {aspect.height} ({aspect.ratioText})
            </span>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[220px] sm:min-h-[260px]">
            <div className={aspect.orientation === 'landscape' ? 'w-full max-w-2xl' : isFullscreen ? 'w-full max-w-[420px] sm:max-w-[520px]' : 'w-full max-w-[240px] sm:max-w-[310px] lg:max-w-[360px]'}>
              {svgs[safeIdx] && <SvgCanvas svg={svgs[safeIdx]} aspect={aspect} />}
            </div>

            {svgs.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p > 0 ? p - 1 : svgs.length - 1))}
                  className="absolute left-1 sm:left-2 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p < svgs.length - 1 ? p + 1 : 0))}
                  className="absolute right-1 sm:right-2 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {svgs.length > 1 && (
            <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              {svgs.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 border transition-all ${
                    idx === safeIdx
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Controls & Multi-Format Template Export */}
        <div className="lg:w-[50%] p-4 sm:p-6 lg:overflow-y-auto space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="hidden lg:flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                  {template.category_name} · {template.keyword_name}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {template.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  {template.description}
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
                  className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="lg:hidden text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              {template.description}
            </p>

            {/* Optional Custom Topic Override */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5" /> Custom Topic / Title (Optional)
              </label>
              <input
                type="text"
                value={topicText}
                onChange={(e) => setTopicText(e.target.value)}
                placeholder={`Default sample: ${payload.topic}`}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Aspect Ratio Test */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Test Aspect Ratio (Flexible Layout)
              </label>
              <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            </div>

            {/* Slide Count & Optional Cover / Branding */}
            {template.kind === 'ppt' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-zinc-300">
                    <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Slide Count</span>
                    <span>{slideCount} / 20</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={20}
                    value={slideCount}
                    onChange={(e) => {
                      setSlideCount(Number(e.target.value));
                      setSlideIdx(0);
                    }}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-zinc-300">
                    <span>Optional Cover</span>
                    <button
                      type="button"
                      onClick={() => setCoverMode((m) => (m === 'none' ? 'dynamic' : 'none'))}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        coverMode !== 'none'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-stone-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {coverMode !== 'none' ? 'Included' : 'Skipped'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-zinc-300">
                    <span>Brand Chrome</span>
                    <button
                      type="button"
                      onClick={() => setBrandingEnabled((b) => !b)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        brandingEnabled
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-stone-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {brandingEnabled ? 'Visible' : 'Off'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Cover Style selector when PPT cover is included */}
            {template.kind === 'ppt' && coverMode !== 'none' && (
              <CoverLayoutPicker
                value={coverStyle}
                keywordSlug={template.keyword_slug}
                compact
                label="Cover Layout & Edition"
                onChange={(nextStyle) => {
                  setCoverStyle(nextStyle);
                  setSlideIdx(0);
                }}
              />
            )}

            {/* Theme / Background Switcher */}
            <ThemePicker
              themes={themes}
              value={activeTheme.brand_key}
              recommendedKeys={template.recommended_themes || []}
              title="Preview With Any Theme / Background"
              onChange={(nextKey) => {
                setSelectedThemeKey(nextKey);
                setColorOverrides({});
              }}
            />

            {/* Active Colors Used & Live Override Editor */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={activeTheme.palette}
                overrides={colorOverrides}
                onChange={handleColorChange}
                mode="panel"
                title="Colors Used & Font Color (Applies Across PPT / Infographic)"
              />
            </div>

            {/* Export Template */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
                Export Template Directly
              </label>
              <ExportMenu
                svgs={svgs}
                payload={payload}
                aspect={aspect}
                fileBaseName={template.slug}
                compact
              />
            </div>
          </div>

          {/* Primary Studio Action */}
          <div className="pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                Close Preview
              </button>
              {originalPptxUrl && (
                <a
                  href={originalPptxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-stone-200 dark:border-white/15 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Original .pptx</span>
                </a>
              )}
            </div>
            <Link
              href={studioHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Customize & Generate in Studio</span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
