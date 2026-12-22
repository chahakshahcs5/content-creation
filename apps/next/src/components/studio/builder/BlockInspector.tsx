'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Palette,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  BlockColorConfig,
  BlockNode,
  BlockSlideDoc,
  BlockTemplateDoc,
  LookVariantKey,
  SlideBackdropMode,
} from '@/types/blocks';
import type { CoverStyleKey } from '@/types/studio';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';
import {
  LOOK_VARIANTS,
  getBlockSpec,
  previewChipsForLook,
  renderBlockPreviewSvg,
  resolveBlockPalette,
} from '@/lib/studio/blocks';
import { COVER_STYLES, KEYWORDS } from '@/lib/studio/catalog';
import { uploadStudioAsset } from '@/lib/studio/api';
import { BlockDataEditor } from './BlockDataEditor';

export type InspectorTab = 'block' | 'look' | 'slide' | 'template';

interface BlockInspectorProps {
  doc: BlockTemplateDoc;
  slide: BlockSlideDoc;
  selectedBlock: BlockNode | null;
  slideTokens: ResolvedThemeTokens;
  activeTab: InspectorTab;
  onTabChange: (t: InspectorTab) => void;
  templateMeta: {
    name: string;
    description: string;
    keywordSlug: string;
    tags: string;
  };
  onTemplateMetaChange: (next: {
    name: string;
    description: string;
    keywordSlug: string;
    tags: string;
  }) => void;
  onUpdateBlock: (blockId: string, updater: (b: BlockNode) => BlockNode) => void;
  onDeleteBlock: (blockId: string) => void;
  onUpdateSlide: (updater: (s: BlockSlideDoc) => BlockSlideDoc) => void;
  onUpdateDoc: (updater: (d: BlockTemplateDoc) => BlockTemplateDoc) => void;
  onSave: () => void;
  saving: boolean;
  isExisting: boolean;
}

const BINDING_OPTIONS = [
  { value: '', label: 'None (Static / Custom)' },
  { value: 'headline', label: 'Headline (topic / eyebrow / subtitle)' },
  { value: 'subtitle', label: 'Subtitle / Lead' },
  { value: 'heroMetric', label: 'Hero Metric' },
  { value: 'metrics', label: 'Metric Strip' },
  { value: 'bars', label: 'Data Bars / Series' },
  { value: 'pillars', label: 'Pillars / Key Points' },
  { value: 'steps', label: 'Steps / Milestones' },
  { value: 'columns', label: 'Two-Column Contrast' },
  { value: 'quote', label: 'Pull Quote' },
  { value: 'takeaway', label: 'Key Takeaway' },
  { value: 'sources', label: 'Verified Sources' },
  { value: 'heroImage', label: 'Hero Image' },
  { value: 'images', label: 'Collage Images' },
  { value: 'cta', label: 'CTA / Handle' },
  { value: 'tags', label: 'Topic Tags' },
];

export const BlockInspector: React.FC<BlockInspectorProps> = ({
  doc,
  slide,
  selectedBlock,
  slideTokens,
  activeTab,
  onTabChange,
  templateMeta,
  onTemplateMetaChange,
  onUpdateBlock,
  onDeleteBlock,
  onUpdateSlide,
  onUpdateDoc,
  onSave,
  saving,
  isExisting,
}) => {
  const [uploadingBg, setUploadingBg] = useState(false);

  const spec = useMemo(
    () => (selectedBlock ? getBlockSpec(selectedBlock.type) : null),
    [selectedBlock?.type]
  );

  const resolvedPalette = useMemo(
    () =>
      selectedBlock
        ? resolveBlockPalette(selectedBlock.lookVariant, slideTokens, selectedBlock.style)
        : null,
    [selectedBlock, slideTokens]
  );

  const patchStyle = (patch: Partial<BlockColorConfig>) => {
    if (!selectedBlock) return;
    onUpdateBlock(selectedBlock.id, (b) => ({
      ...b,
      style: { ...(b.style || {}), ...patch },
    }));
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900/90 border-l border-stone-200 dark:border-white/10">
      {/* Inspector Tab Strip */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-stone-200 dark:border-white/10 shrink-0">
        {([
          { id: 'block', label: 'Block', icon: Sparkles },
          { id: 'look', label: 'Color', icon: Palette },
          { id: 'slide', label: 'Slide', icon: Layers },
          { id: 'template', label: 'Save', icon: Save },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center gap-0.5 py-2 rounded-xl text-[10px] font-bold transition-all ${
              activeTab === id
                ? 'bg-slate-900 text-white dark:bg-pink-600'
                : 'text-slate-500 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-white/5'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* === TAB 1: BLOCK VARIANT + CONTENT === */}
        {activeTab === 'block' && (
          selectedBlock && spec ? (
            <>
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-stone-200/80 dark:border-white/10">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                    {spec.category} · {selectedBlock.span}/12 Cols
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                    {spec.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteBlock(selectedBlock.id)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  title="Delete block"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Presentation Variants */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Presentation Variant ({spec.variants.length})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {spec.variants.map((v) => {
                    const active = selectedBlock.variant === v.key;
                    const thumb = renderBlockPreviewSvg(selectedBlock, slideTokens, {
                      variant: v.key,
                      width: 220,
                      height: 120,
                    });
                    return (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, (b) => ({
                            ...b,
                            variant: v.key,
                          }))
                        }
                        title={v.description}
                        className={`rounded-xl overflow-hidden border text-left transition-all ${
                          active
                            ? 'border-rose-500 ring-2 ring-rose-500/25 bg-rose-50/40 dark:bg-pink-500/10'
                            : 'border-stone-200 dark:border-white/10 hover:border-slate-300 bg-white dark:bg-zinc-950'
                        }`}
                      >
                        <div
                          className="w-full h-14 [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
                          dangerouslySetInnerHTML={{ __html: thumb }}
                        />
                        <div className="px-1.5 py-1 text-[10px] font-bold truncate text-slate-800 dark:text-zinc-200">
                          {v.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column Span & Binding */}
              <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                    <span className="flex items-center gap-1">
                      <Sliders className="w-3 h-3" /> Column Width
                    </span>
                    <span className="font-mono text-rose-600 dark:text-pink-400">
                      {selectedBlock.span} / 12
                    </span>
                  </div>
                  <input
                    type="range"
                    min={spec.minSpan}
                    max={12}
                    value={selectedBlock.span}
                    onChange={(e) =>
                      onUpdateBlock(selectedBlock.id, (b) => ({
                        ...b,
                        span: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-rose-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                    Dynamic Data Binding Slot
                  </label>
                  <select
                    value={selectedBlock.binding || ''}
                    onChange={(e) =>
                      onUpdateBlock(selectedBlock.id, (b) => ({
                        ...b,
                        binding: e.target.value || null,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg text-[11px] bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                  >
                    {BINDING_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Typed Content Editor */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Content &amp; Data
                </span>
                <BlockDataEditor
                  block={selectedBlock}
                  fields={spec.fields}
                  onChange={(nextData) =>
                    onUpdateBlock(selectedBlock.id, (b) => ({ ...b, data: nextData }))
                  }
                />
              </div>
            </>
          ) : (
            <div className="py-12 text-center space-y-2 text-xs text-slate-500 dark:text-zinc-400">
              <Sparkles className="w-7 h-7 mx-auto opacity-40" />
              <p className="font-bold text-slate-700 dark:text-zinc-200">Select a block on the slide</p>
              <p>Click any block to switch variants, colors, bindings, or edit content.</p>
            </div>
          )
        )}

        {/* === TAB 2: LOOK VARIANT & COLORS === */}
        {activeTab === 'look' && (
          selectedBlock && resolvedPalette ? (
            <div className="space-y-4">
              {/* Contrast Status */}
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-[11px] ${
                  resolvedPalette.contrastRatio >= 4.5
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300'
                    : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300'
                }`}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {resolvedPalette.contrastRatio >= 4.5 ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  Contrast {resolvedPalette.contrastRatio}:1{' '}
                  {resolvedPalette.contrastRatio >= 7
                    ? 'AAA'
                    : resolvedPalette.contrastRatio >= 4.5
                    ? 'AA'
                    : 'Low'}
                </span>
                {resolvedPalette.contrastRatio < 4.5 && (
                  <button
                    type="button"
                    onClick={() => patchStyle({ fgOverride: null, autoContrast: true })}
                    className="px-2 py-0.5 rounded-md bg-amber-600 text-white font-bold text-[10px]"
                  >
                    Auto-Fix
                  </button>
                )}
              </div>

              {/* 12 Look Variants */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Surface &amp; Color Look (12 Presets)
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {LOOK_VARIANTS.map((lv) => {
                    const chip = previewChipsForLook(lv.key, slideTokens);
                    const active = selectedBlock.lookVariant === lv.key;
                    return (
                      <button
                        key={lv.key}
                        type="button"
                        title={lv.description}
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, (b) => ({
                            ...b,
                            lookVariant: lv.key as LookVariantKey,
                          }))
                        }
                        className={`p-2 rounded-xl border text-center transition-all ${
                          active
                            ? 'border-rose-500 ring-2 ring-rose-500/25'
                            : 'border-stone-200 dark:border-white/10 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="h-7 rounded-lg mb-1 flex items-center justify-center text-[10px] font-black border"
                          style={{
                            backgroundColor: chip.bg,
                            color: chip.fg,
                            borderColor: chip.border,
                          }}
                        >
                          Aa
                        </div>
                        <span className="text-[10px] font-bold text-slate-700 dark:text-zinc-200 block truncate">
                          {lv.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Hex Overrides */}
              <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
                    Custom Color Overrides
                  </span>
                  {selectedBlock.style && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(selectedBlock.id, (b) => ({ ...b, style: undefined }))
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600"
                    >
                      <RotateCcw className="w-2.5 h-2.5" /> Reset
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { k: 'bgOverride', label: 'Fill BG', fallback: resolvedPalette.bg || slideTokens.palette.surfaceBg },
                    { k: 'fgOverride', label: 'Text Ink', fallback: resolvedPalette.fg },
                    { k: 'accentOverride', label: 'Accent', fallback: resolvedPalette.accent },
                    { k: 'secondaryOverride', label: 'Second', fallback: resolvedPalette.secondary },
                  ] as const).map(({ k, label, fallback }) => (
                    <label
                      key={k}
                      className="flex items-center gap-2 p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10 cursor-pointer"
                    >
                      <input
                        type="color"
                        value={selectedBlock.style?.[k] || fallback}
                        onChange={(e) => patchStyle({ [k]: e.target.value })}
                        className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent p-0"
                      />
                      <span className="text-[10px] font-bold text-slate-700 dark:text-zinc-200">
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Shape / Accent Bar / Padding */}
              <div className="space-y-2.5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Corner Radius
                  </span>
                  <div className="grid grid-cols-5 gap-1">
                    {(['none', 'sm', 'md', 'lg', 'xl'] as const).map((rad) => (
                      <button
                        key={rad}
                        type="button"
                        onClick={() => patchStyle({ radius: rad })}
                        className={`py-1 rounded-lg text-[10px] font-bold border uppercase ${
                          (selectedBlock.style?.radius || 'lg') === rad
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                            : 'bg-white dark:bg-zinc-950 border-stone-200 dark:border-white/10'
                        }`}
                      >
                        {rad}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Accent Bar
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {(['none', 'top', 'left', 'bottom'] as const).map((bar) => (
                      <button
                        key={bar}
                        type="button"
                        onClick={() => patchStyle({ accentBar: bar })}
                        className={`py-1 rounded-lg text-[10px] font-bold border capitalize ${
                          (selectedBlock.style?.accentBar || 'none') === bar
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                            : 'bg-white dark:bg-zinc-950 border-stone-200 dark:border-white/10'
                        }`}
                      >
                        {bar}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              Select a block to customize its look variant &amp; colors.
            </div>
          )
        )}

        {/* === TAB 3: SLIDE SETTINGS === */}
        {activeTab === 'slide' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Slide Name
              </label>
              <input
                type="text"
                value={slide.name || ''}
                onChange={(e) => onUpdateSlide((s) => ({ ...s, name: e.target.value }))}
                placeholder="e.g. Anchor Number"
                className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Slide Role
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['cover', 'content', 'section-break', 'closing'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onUpdateSlide((s) => ({ ...s, role: r }))}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border capitalize ${
                      slide.role === r
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                        : 'bg-white dark:bg-zinc-950 border-stone-200 dark:border-white/10'
                    }`}
                  >
                    {r.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {slide.role === 'cover' && (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                  Cover Mode (Blocks or Curated Art)
                </label>
                <select
                  value={slide.coverStyleOverride || 'blocks'}
                  onChange={(e) =>
                    onUpdateSlide((s) => ({
                      ...s,
                      coverStyleOverride: e.target.value as CoverStyleKey | 'blocks',
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  <option value="blocks">Compose Cover With Blocks</option>
                  {COVER_STYLES.map((cs) => (
                    <option key={cs.key} value={cs.key}>
                      Cover Art · {cs.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Slide Backdrop Mode (Visual Rhythm!)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { id: 'inherit', label: 'Theme Default' },
                  { id: 'inverted', label: 'Invert Dark/Light' },
                  { id: 'accent-flood', label: 'Accent Flood' },
                  { id: 'secondary-flood', label: 'Secondary Flood' },
                  { id: 'custom-color', label: 'Custom Color' },
                  { id: 'custom-image', label: 'Photo Backdrop' },
                ] as Array<{ id: SlideBackdropMode; label: string }>).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onUpdateSlide((s) => ({
                        ...s,
                        backdrop: { ...(s.backdrop || {}), mode: m.id },
                      }))
                    }
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border ${
                      (slide.backdrop?.mode || 'inherit') === m.id
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                        : 'bg-white dark:bg-zinc-950 border-stone-200 dark:border-white/10'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {slide.backdrop?.mode === 'custom-color' && (
                <label className="flex items-center gap-2 p-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 cursor-pointer">
                  <input
                    type="color"
                    value={slide.backdrop?.color || slideTokens.palette.canvasBg}
                    onChange={(e) =>
                      onUpdateSlide((s) => ({
                        ...s,
                        backdrop: { ...(s.backdrop || { mode: 'custom-color' }), color: e.target.value },
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {slide.backdrop?.color || slideTokens.palette.canvasBg}
                  </span>
                </label>
              )}
              {slide.backdrop?.mode === 'custom-image' && (
                <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-stone-300 dark:border-white/20 cursor-pointer text-xs font-bold">
                  <UploadCloud className="w-4 h-4" />
                  <span>{uploadingBg ? 'Uploading...' : 'Upload Slide Background'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingBg(true);
                      try {
                        const up = await uploadStudioAsset(f, f.name, 'studio/slide-bg');
                        onUpdateSlide((s) => ({
                          ...s,
                          backdrop: { ...(s.backdrop || { mode: 'custom-image' }), mode: 'custom-image', imageUrl: up.publicUrl },
                        }));
                      } finally {
                        setUploadingBg(false);
                      }
                    }}
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Padding</span>
                <select
                  value={slide.padding || 'normal'}
                  onChange={(e) =>
                    onUpdateSlide((s) => ({
                      ...s,
                      padding: e.target.value as BlockSlideDoc['padding'],
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  <option value="tight">Tight</option>
                  <option value="normal">Normal</option>
                  <option value="spacious">Spacious</option>
                  <option value="bleed">Full Bleed</option>
                </select>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Row Gap</span>
                <select
                  value={slide.rowGap || 'normal'}
                  onChange={(e) =>
                    onUpdateSlide((s) => ({
                      ...s,
                      rowGap: e.target.value as BlockSlideDoc['rowGap'],
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  <option value="tight">Tight</option>
                  <option value="normal">Normal</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                Hide Header &amp; Footer Chrome
              </span>
              <input
                type="checkbox"
                checked={Boolean(slide.hideChrome)}
                onChange={(e) => onUpdateSlide((s) => ({ ...s, hideChrome: e.target.checked }))}
                className="w-4 h-4 accent-rose-600"
              />
            </label>
          </div>
        )}

        {/* === TAB 4: TEMPLATE META & SAVE === */}
        {activeTab === 'template' && (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Template Name
              </label>
              <input
                type="text"
                value={templateMeta.name}
                onChange={(e) => onTemplateMetaChange({ ...templateMeta, name: e.target.value })}
                placeholder="e.g. Bold Data Story Deck"
                className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Description
              </label>
              <textarea
                rows={3}
                value={templateMeta.description}
                onChange={(e) => onTemplateMetaChange({ ...templateMeta, description: e.target.value })}
                placeholder="Describe when to use this template..."
                className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                  Output Type
                </label>
                <select
                  value={doc.kind}
                  onChange={(e) =>
                    onUpdateDoc((d) => ({ ...d, kind: e.target.value as 'ppt' | 'infographic' }))
                  }
                  className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  <option value="ppt">PPT Deck</option>
                  <option value="infographic">Infographic</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                  Tag / Topic
                </label>
                <select
                  value={templateMeta.keywordSlug}
                  onChange={(e) => onTemplateMetaChange({ ...templateMeta, keywordSlug: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  {KEYWORDS.map((k) => (
                    <option key={k.slug} value={k.slug}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 block">
                Extra Tags (comma separated)
              </label>
              <input
                type="text"
                value={templateMeta.tags}
                onChange={(e) => onTemplateMetaChange({ ...templateMeta, tags: e.target.value })}
                placeholder="magazine, dark-break, charts"
                className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>

            {doc.kind === 'ppt' && doc.slides.length < 10 && (
              <p className="text-[11px] p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300">
                Tip: Instagram carousels perform best with 10–20 slides (currently {doc.slides.length}). Saving any count 1–20 is supported.
              </p>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : isExisting ? 'Update Template' : 'Save Template to Library'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
