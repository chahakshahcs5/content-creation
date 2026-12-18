'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  Layers,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { useModalBehavior } from '@/lib/use-modal-behavior';
import { SvgCanvas } from '../SvgCanvas';
import { AspectRatioPicker } from '../pickers/AspectRatioPicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '../palette/PaletteSwatchEditor';
import { renderThemeSpecimenSvg } from '@/lib/studio/theme-specimen';
import { buildStudioUrl } from '@/lib/studio/studio-url';
import type { AspectSpec, BrandThemeRecord } from '@/types/studio';

interface ThemePreviewModalProps {
  theme: BrandThemeRecord | null;
  initialAspect: AspectSpec;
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
  initialColorOverrides,
  onColorsChange,
  onSaveCustomColors,
  savingCustomColors = false,
  onClose,
}) => {
  const [aspect, setAspect] = useState<AspectSpec>(initialAspect);
  const [colorOverrides, setColorOverrides] = useState<PaletteColorOverrides>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  useModalBehavior(onClose, Boolean(theme));

  useEffect(() => {
    if (!theme) return;
    setAspect(initialAspect);
    setColorOverrides(initialColorOverrides ? { ...initialColorOverrides } : {});
  }, [theme, initialAspect, initialColorOverrides]);

  const specimenSvg = useMemo(() => {
    if (!theme) return '';
    return renderThemeSpecimenSvg({ theme, aspect, overrides: colorOverrides });
  }, [theme, aspect, colorOverrides]);

  if (!theme) return null;

  const handleColorChange = (next: PaletteColorOverrides) => {
    setColorOverrides(next);
    onColorsChange?.(theme.brand_key, next);
  };

  const hasCustomColors = Object.values(colorOverrides).some(Boolean);
  const primaryKeyword = (theme.recommended_keywords?.[0] as string) || 'explainer';
  const studioHref = buildStudioUrl({
    kind: 'ppt',
    theme: theme.brand_key,
    keyword: primaryKeyword,
    aspect,
    colors: colorOverrides,
  });

  const configRows: Array<[string, string]> = [
    ['Style family', theme.style_family || 'editorial'],
    ['Polarity', theme.polarity],
    ['Pattern', theme.theme_config?.pattern || 'none'],
    ['Chrome', theme.theme_config?.chromeStyle || 'classic'],
    ['Card', theme.theme_config?.cardStyle || 'rounded'],
    ['Type', theme.theme_config?.fontStyle || 'modern-sans'],
    ['Scrim', String(theme.theme_config?.scrimOpacity ?? 0.2)],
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

        {/* Left: Theme Specimen */}
        <div className="lg:w-[50%] bg-stone-100 dark:bg-zinc-950 p-3.5 sm:p-6 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 lg:overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300">
              Theme Specimen
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {aspect.width} × {aspect.height} ({aspect.ratioText})
            </span>
          </div>

          <div className="flex items-center justify-center">
              <div className={aspect.orientation === 'landscape' ? 'w-full max-w-2xl' : isFullscreen ? 'w-full max-w-[420px] sm:max-w-[520px]' : 'w-full max-w-[240px] sm:max-w-[310px] lg:max-w-[360px]'}>
              <SvgCanvas svg={specimenSvg} aspect={aspect} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 block">
              Specimen Aspect Ratio
            </label>
            <AspectRatioPicker value={aspect} onChange={setAspect} compact />
          </div>
        </div>

        {/* Right: Config, Palette & Studio Handoff */}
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
                  {theme.is_custom && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                      Custom Upload
                    </span>
                  )}
                  {theme.is_default && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                      Active Default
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
                  aria-label="Close theme preview"
                  className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Theme config */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                <Layers className="w-3.5 h-3.5" /> Theme Configuration
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {configRows.map(([label, value]) => (
                  <div
                    key={label}
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                  >
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      {label}
                    </div>
                    <div className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 truncate">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended keywords */}
            {theme.recommended_keywords?.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" /> Best For Keywords
                </div>
                <div className="flex flex-wrap gap-1">
                  {theme.recommended_keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Live palette overrides */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2.5">
              <PaletteSwatchEditor
                basePalette={theme.palette}
                overrides={colorOverrides}
                onChange={handleColorChange}
                mode="panel"
                title="Live Theme Colors (Optional Override)"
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
              <span>{hasCustomColors ? 'Use Theme With Custom Colors' : 'Use This Theme'}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
