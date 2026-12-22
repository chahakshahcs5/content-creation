'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import { useModalBehavior } from '@/lib/use-modal-behavior';
import { SvgCanvas } from '../SvgCanvas';
import { AspectRatioPicker } from '../pickers/AspectRatioPicker';
import { ExportMenu } from '../ExportMenu';
import { ThemePicker } from '../pickers/ThemePicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '../palette/PaletteSwatchEditor';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { BUILTIN_THEMES, buildTopicPayload } from '@/lib/studio/catalog';
import { resolveThemeTokens } from '@/lib/studio/themes';
import {
  bindDataToDoc,
  buildSampleBindingData,
  renderBlockDeckSvgs,
} from '@/lib/studio/blocks';
import type { BlockTemplateRecord } from '@/types/blocks';
import type { AspectSpec, BrandThemeRecord } from '@/types/studio';

interface TemplatePreviewModalProps {
  template: BlockTemplateRecord | null;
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
  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [selectedThemeKey, setSelectedThemeKey] = useState<string>('warm-parchment');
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
      setAspect(
        initialAspect || resolveAspectSpec(template.block_schema?.defaultAspect || '4:5')
      );
      setBrandingEnabled(true);
      setTopicText('');
      setColorOverrides(initialColorOverrides ? { ...initialColorOverrides } : {});
      setSlideIdx(0);
    }
  }, [template, initialThemeKey, initialAspect]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.brand_key === selectedThemeKey) || themes[0] || BUILTIN_THEMES[0],
    [themes, selectedThemeKey]
  );

  const { payload, svgs } = useMemo(() => {
    if (!template?.block_schema) return { payload: null, svgs: [] };
    const baseDoc = template.block_schema;
    const boundDoc = topicText.trim()
      ? bindDataToDoc(baseDoc, {
          ...buildSampleBindingData(template.keyword_slug),
          topic: topicText.trim(),
        })
      : baseDoc;
    const p = buildTopicPayload({
      keywordSlug: template.keyword_slug,
      topic: topicText.trim() || template.name,
      slideCount: boundDoc.slides.length,
      includeCover: true,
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
    };
    const rendered = renderBlockDeckSvgs({
      doc: boundDoc,
      aspect,
      tokens,
      branding,
      sectionLabel: (template.name || 'STUDIO').toUpperCase().slice(0, 22),
      bgDataUri: activeTheme.slide_bg_url || null,
      coverPayload: p,
    });
    return { payload: p, svgs: rendered };
  }, [template, topicText, activeTheme, aspect, brandingEnabled, colorOverrides]);

  if (!template || !payload) return null;
  const safeIdx = Math.min(slideIdx, Math.max(0, svgs.length - 1));

  const handleColorChange = (next: PaletteColorOverrides) => {
    setColorOverrides(next);
    onColorsChange?.(template.slug, next);
  };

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
            ? 'w-[calc(100vw-1rem)] max-w-none h-[calc(100dvh-1rem)]'
            : 'w-full max-w-6xl max-h-[92dvh]'
        } bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 shadow-2xl overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row`}
      >
        {/* Left: Live Rendered Preview */}
        <div className="lg:w-[52%] bg-stone-100 dark:bg-zinc-950 p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300">
              Blocks · {svgs.length} {svgs.length === 1 ? 'Slide' : 'Slides'}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {aspect.width} × {aspect.height} ({aspect.ratioText})
            </span>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[240px]">
            <div className={aspect.orientation === 'landscape' ? 'w-full max-w-2xl' : 'w-full max-w-[340px]'}>
              {svgs[safeIdx] && <SvgCanvas svg={svgs[safeIdx]} aspect={aspect} />}
            </div>
            {svgs.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p > 0 ? p - 1 : svgs.length - 1))}
                  className="absolute left-1 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p < svgs.length - 1 ? p + 1 : 0))}
                  className="absolute right-1 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-white/10 shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {svgs.length > 1 && (
            <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              {svgs.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 border ${
                    idx === safeIdx
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Controls & Export */}
        <div className="lg:w-[48%] p-5 sm:p-6 lg:overflow-y-auto space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                  {template.kind === 'ppt' ? 'Block Deck Template' : 'Block Infographic'} · {template.keyword_name}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {template.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                  {template.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button type="button" onClick={onClose} className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Test Custom Topic Binding
              </label>
              <input
                type="text"
                value={topicText}
                onChange={(e) => setTopicText(e.target.value)}
                placeholder="Type any headline to preview dynamic binding..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-xs"
              />
            </div>

            <AspectRatioPicker value={aspect} onChange={setAspect} compact />

            <ThemePicker
              themes={themes}
              value={activeTheme.brand_key}
              recommendedKeys={template.recommended_themes || []}
              title="Preview With Any Theme"
              onChange={(nextKey) => {
                setSelectedThemeKey(nextKey);
                setColorOverrides({});
              }}
            />

            <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
              <PaletteSwatchEditor
                basePalette={activeTheme.palette}
                overrides={colorOverrides}
                onChange={handleColorChange}
                mode="panel"
                title="Override Palette Colors"
              />
            </div>

            <label className="flex items-center justify-between text-xs font-bold p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
              <span>Show Brand Chrome</span>
              <input
                type="checkbox"
                checked={brandingEnabled}
                onChange={(e) => setBrandingEnabled(e.target.checked)}
                className="w-4 h-4 accent-rose-600"
              />
            </label>

            <ExportMenu
              svgs={svgs}
              payload={payload}
              aspect={aspect}
              fileBaseName={template.slug}
              compact
            />
          </div>

          <div className="pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-end gap-2.5">
            {template.id && (
              <Link
                href={`/studio/builder?id=${template.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/15 bg-white dark:bg-zinc-900"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Blocks</span>
              </Link>
            )}
            <Link
              href={`/studio?${template.id ? `templateId=${template.id}` : ''}&theme=${activeTheme.brand_key}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Use in Studio</span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
