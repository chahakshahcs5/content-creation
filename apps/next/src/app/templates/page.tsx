'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Copy,
  Eye,
  LayoutGrid,
  Layers,
  Loader2,
  Palette,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BUILTIN_THEMES, KEYWORDS, buildTopicPayload } from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import { BLOCK_REGISTRY, DECK_RECIPES, renderBlockSlideSvg } from '@/lib/studio/blocks';
import {
  deleteBlockTemplate,
  fetchBlockTemplates,
  fetchStudioThemes,
  saveBlockTemplate,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { ThemePicker } from '@/components/studio/pickers/ThemePicker';
import { TemplatePreviewModal } from '@/components/studio/previews/TemplatePreviewModal';
import { useConfirm } from '@/components/ui/ConfirmModal';
import type { BlockTemplateRecord } from '@/types/blocks';
import type { AspectSpec, BrandThemeRecord } from '@/types/studio';

export default function TemplatesPage() {
  const confirmDialog = useConfirm();
  const [templates, setTemplates] = useState<BlockTemplateRecord[]>([]);
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<'all' | 'ppt' | 'infographic'>('all');
  const [search, setSearch] = useState('');
  const [previewAspect, setPreviewAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [previewThemeKey, setPreviewThemeKey] = useState<string>('auto');
  const [activeModal, setActiveModal] = useState<BlockTemplateRecord | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [tplRes, thmRes] = await Promise.allSettled([
      fetchBlockTemplates(),
      fetchStudioThemes(),
    ]);
    if (tplRes.status === 'fulfilled') setTemplates(tplRes.value);
    if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) setThemes(thmRes.value);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.keyword_name || '').toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [templates, kindFilter, search]);

  const resolveTheme = (recommended?: string[]) => {
    if (previewThemeKey !== 'auto') {
      return themes.find((t) => t.brand_key === previewThemeKey) || themes[0] || BUILTIN_THEMES[0];
    }
    const rec = recommended?.[0];
    return themes.find((t) => t.brand_key === rec) || themes[0] || BUILTIN_THEMES[0];
  };

  const handleDuplicate = async (tpl: BlockTemplateRecord) => {
    await saveBlockTemplate({
      name: `${tpl.name} (Copy)`,
      description: tpl.description,
      keyword_slug: tpl.keyword_slug,
      keyword_name: tpl.keyword_name,
      category_slug: tpl.category_slug,
      category_name: tpl.category_name,
      kind: tpl.kind,
      recommended_themes: tpl.recommended_themes,
      tags: tpl.tags,
      block_schema: tpl.block_schema,
    });
    await loadAll();
  };

  const handleDelete = async (tpl: BlockTemplateRecord) => {
    if (!tpl.id) return;
    const ok = await confirmDialog({
      title: 'Delete template permanently?',
      message: `Delete "${tpl.name}" from your Block Template Library? This cannot be undone.`,
      confirmLabel: 'Delete Template',
      tone: 'danger',
    });
    if (!ok) return;
    await deleteBlockTemplate(tpl.id);
    await loadAll();
  };

  return (
    <>
      <div className="space-y-6">
        {/* Hero */}
        <section className="rounded-3xl border border-stone-200/90 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-pink-500/10 dark:text-pink-300 dark:border-pink-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{BLOCK_REGISTRY.length} Blocks · Presentation × Color Variants · Drag &amp; Drop</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Block Template Library
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Compose custom multi-slide presentations and single-page infographics by dragging and dropping visual, chart, media, and editorial blocks — with dynamic theme-adaptive color looks.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/themes"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900"
              >
                <Palette className="w-4 h-4 text-rose-600" />
                <span>Themes</span>
              </Link>
              <Link
                href="/covers"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-zinc-900"
              >
                <LayoutGrid className="w-4 h-4 text-indigo-600" />
                <span>Covers</span>
              </Link>
              <Link
                href="/studio/builder"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create Template</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="glass-panel p-4 sm:p-5 rounded-3xl space-y-3">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your block templates..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
              />
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10 shrink-0">
              {([
                { v: 'all', l: `All (${templates.length})` },
                { v: 'ppt', l: 'PPT Decks' },
                { v: 'infographic', l: 'Infographics' },
              ] as const).map((t) => (
                <button
                  key={t.v}
                  type="button"
                  onClick={() => setKindFilter(t.v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    kindFilter === t.v
                      ? 'bg-white dark:bg-zinc-800 shadow-sm text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {t.l}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-stone-200/80 dark:border-white/10">
            <AspectRatioPicker value={previewAspect} onChange={setPreviewAspect} compact />
            <ThemePicker themes={themes} value={previewThemeKey} allowAuto onChange={setPreviewThemeKey} title="Preview Theme" compactQuickCount={5} />
          </div>
        </section>

        {/* Saved Templates Grid or Fresh Start Starters */}
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading templates...
          </div>
        ) : filtered.length === 0 ? (
          <section className="space-y-4">
            <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-pink-500/15 text-rose-600 dark:text-pink-400 flex items-center justify-center mx-auto">
                <Layers className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Clean slate — build your first block template
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-lg mx-auto">
                All legacy templates have been cleared. Start from scratch in the drag-and-drop builder or launch one of the fresh starter recipes below to customize &amp; save to your library.
              </p>
              <Link
                href="/studio/builder"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 dark:bg-pink-600"
              >
                <Plus className="w-4 h-4" />
                <span>Open Blank Builder</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DECK_RECIPES.map((rec) => {
                const doc = rec.build();
                const theme = resolveTheme(doc.recommendedThemes);
                const tokens = resolveThemeTokens({ theme, backgroundEnabled: true });
                const asp = resolveAspectSpec(rec.aspect);
                const svg = renderBlockSlideSvg({
                  slide: doc.slides[Math.min(1, doc.slides.length - 1)],
                  aspect: asp,
                  tokens,
                  branding: {
                    brandingEnabled: true,
                    backgroundEnabled: true,
                    brandHandle: theme.handle || '@content.studio',
                    brandName: theme.brand_name || 'Content Studio',
                    polarity: theme.polarity,
                  },
                  slideNum: 1,
                  totalSlides: doc.slides.length,
                  sectionLabel: rec.badge,
                });
                return (
                  <Link
                    key={rec.id}
                    href={`/studio/builder?recipe=${rec.id}`}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
                  >
                    <div className="p-3 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-center">
                      <div className={asp.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[200px]'}>
                        <SvgCanvas svg={svg} aspect={asp} />
                      </div>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-pink-400">
                        Starter Recipe · {rec.badge}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {rec.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2">
                        {rec.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((tpl) => {
              const doc = tpl.block_schema;
              const theme = resolveTheme(tpl.recommended_themes);
              const tokens = resolveThemeTokens({
                theme,
                hasCustomBgImage: Boolean(theme.slide_bg_url),
                backgroundEnabled: true,
              });
              const payload = buildTopicPayload({
                keywordSlug: tpl.keyword_slug,
                topic: tpl.name,
                slideCount: doc.slides.length,
                includeCover: true,
              });
              const thumbSvg = renderBlockSlideSvg({
                slide: doc.slides[0],
                aspect: previewAspect,
                tokens,
                branding: {
                  brandingEnabled: true,
                  backgroundEnabled: true,
                  brandHandle: theme.handle || '@content.studio',
                  brandName: theme.brand_name || 'Content Studio',
                  polarity: theme.polarity,
                },
                slideNum: 1,
                totalSlides: doc.slides.length,
                sectionLabel: (tpl.name || 'STUDIO').toUpperCase().slice(0, 18),
                bgDataUri: theme.slide_bg_url || null,
                coverPayload: payload,
              });

              return (
                <div key={tpl.id || tpl.slug} className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between">
                  <div className="px-3.5 pt-3 pb-1 bg-stone-100/80 dark:bg-zinc-950/80 flex items-center justify-between text-[10px] font-bold">
                    <span className={`px-2 py-0.5 rounded-md text-white uppercase ${tpl.kind === 'ppt' ? 'bg-slate-900 dark:bg-pink-600' : 'bg-emerald-600'}`}>
                      {tpl.kind === 'ppt' ? `PPT · ${doc.slides.length} Slides` : 'Infographic'}
                    </span>
                    <span className="text-slate-500">{theme.name}</span>
                  </div>
                  <div
                    onClick={() => setActiveModal(tpl)}
                    className="px-3 pb-3 pt-1.5 bg-stone-100/80 dark:bg-zinc-950/80 cursor-pointer flex items-center justify-center"
                  >
                    <div className={previewAspect.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[260px]'}>
                      <SvgCanvas svg={thumbSvg} aspect={previewAspect} />
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
                        {tpl.keyword_name || KEYWORDS[0].name}
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {tpl.description}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-stone-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setActiveModal(tpl)} className="p-1.5 rounded-lg bg-stone-100 dark:bg-zinc-800" title="Preview & Export">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {tpl.id && (
                          <Link href={`/studio/builder?id=${tpl.id}`} className="p-1.5 rounded-lg bg-stone-100 dark:bg-zinc-800" title="Edit in Builder">
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button type="button" onClick={() => handleDuplicate(tpl)} className="p-1.5 rounded-lg bg-stone-100 dark:bg-zinc-800" title="Duplicate">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDelete(tpl)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/10" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <Link
                        href={`/studio?templateId=${tpl.id}&theme=${theme.brand_key}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-pink-600"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Use</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>

      <TemplatePreviewModal
        template={activeModal}
        themes={themes}
        initialAspect={previewAspect}
        onClose={() => setActiveModal(null)}
      />
    </>
  );
}
