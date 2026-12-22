'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  FolderOpen,
  Layers,
  Loader2,
  Palette,
  Pencil,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
} from 'lucide-react';
import {
  DECK_RECIPES,
  bindDataToDoc,
  buildSampleBindingData,
  renderBlockDeckSvgs,
} from '@/lib/studio/blocks';
import {
  BUILTIN_THEMES,
  KEYWORDS,
  buildTopicPayload,
  detectKeywordFromTopic,
} from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { analyzeImageColors, resolveThemeTokens } from '@/lib/studio/themes';
import { generateExportBlob } from '@/lib/studio/exporter';
import {
  deleteGeneratedProject,
  fetchBlockTemplate,
  fetchBlockTemplates,
  fetchGeneratedProject,
  fetchGeneratedProjects,
  fetchStudioThemes,
  saveGeneratedProject,
  sendStudioExportToPost,
  uploadStudioAsset,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { ExportMenu } from '@/components/studio/ExportMenu';
import { ThemePicker } from '@/components/studio/pickers/ThemePicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '@/components/studio/palette/PaletteSwatchEditor';
import type { BlockTemplateDoc, BlockTemplateRecord } from '@/types/blocks';
import type {
  AspectSpec,
  BrandThemeRecord,
  GeneratedProjectRecord,
  KeywordSlug,
  ThemePolarity,
} from '@/types/studio';

function StudioWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initTemplateId = searchParams.get('templateId');
  const initProjectId = searchParams.get('projectId');
  const initThemeParam = searchParams.get('theme');
  const initRecipe = searchParams.get('recipe');

  const [templates, setTemplates] = useState<BlockTemplateRecord[]>([]);
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [savedProjects, setSavedProjects] = useState<GeneratedProjectRecord[]>([]);

  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(initTemplateId);
  const [doc, setDoc] = useState<BlockTemplateDoc>(() => {
    const rec = initRecipe ? DECK_RECIPES.find((r) => r.id === initRecipe) : null;
    return (rec || DECK_RECIPES[0]).build();
  });

  const [keywordSlug, setKeywordSlug] = useState<KeywordSlug>('explainer');
  const [topicInput, setTopicInput] = useState('');
  const [subtitleInput, setSubtitleInput] = useState('');
  const [heroValueInput, setHeroValueInput] = useState('');
  const [heroLabelInput, setHeroLabelInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [sourcesInput, setSourcesInput] = useState('');

  const [themeKey, setThemeKey] = useState(initThemeParam || 'warm-parchment');
  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [brandingEnabled, setBrandingEnabled] = useState(true);
  const [backgroundEnabled, setBackgroundEnabled] = useState(true);
  const [brandHandle, setBrandHandle] = useState('@content.studio');
  const [brandName, setBrandName] = useState('Content Studio');
  const [brandLogoUrl, setBrandLogoUrl] = useState('');
  const [customBgUrl, setCustomBgUrl] = useState('');
  const [polarity, setPolarity] = useState<ThemePolarity>('auto');
  const [deckColors, setDeckColors] = useState<PaletteColorOverrides>({});

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [editorTab, setEditorTab] = useState<'data' | 'theme' | 'json' | 'saved'>('data');
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [savingDb, setSavingDb] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadWorkspace = useCallback(async () => {
    const [tplRes, thmRes, projRes] = await Promise.allSettled([
      fetchBlockTemplates(),
      fetchStudioThemes(),
      fetchGeneratedProjects({ limit: 25 }),
    ]);
    if (tplRes.status === 'fulfilled') setTemplates(tplRes.value);
    if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) setThemes(thmRes.value);
    if (projRes.status === 'fulfilled') setSavedProjects(projRes.value);
  }, []);

  useEffect(() => {
    loadWorkspace();
    if (initTemplateId) {
      fetchBlockTemplate(initTemplateId)
        .then((tpl) => {
          setActiveTemplateId(tpl.id || null);
          setDoc(tpl.block_schema);
          setKeywordSlug((tpl.keyword_slug as KeywordSlug) || 'explainer');
          setAspect(resolveAspectSpec(tpl.block_schema.defaultAspect || '4:5'));
          if (!initThemeParam && tpl.recommended_themes?.[0]) {
            setThemeKey(tpl.recommended_themes[0]);
          }
          setActiveSlideIdx(0);
        })
        .catch(() => {});
    }
    if (initProjectId) {
      fetchGeneratedProject(initProjectId)
        .then((proj) => handleLoadProject(proj))
        .catch(() => {});
    }
  }, [loadWorkspace, initTemplateId, initProjectId, initThemeParam]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.brand_key === themeKey) || themes[0] || BUILTIN_THEMES[0],
    [themes, themeKey]
  );

  const tokens = useMemo(
    () =>
      resolveThemeTokens({
        theme: activeTheme,
        polarityOverride: polarity,
        bgColorOverride: deckColors.canvasBg || null,
        hasCustomBgImage: Boolean(customBgUrl || activeTheme.slide_bg_url),
        accentOverride: deckColors.accent || null,
        secondaryOverride: deckColors.secondary || null,
        goldOverride: deckColors.gold || null,
        inkOverride: deckColors.ink || null,
        backgroundEnabled,
      }),
    [activeTheme, polarity, deckColors, customBgUrl, backgroundEnabled]
  );

  // Bind live form inputs into active block template's dynamic slots
  const boundDoc = useMemo(() => {
    const sample = buildSampleBindingData(keywordSlug);
    const lines = notesInput
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);
    const parsedPillars =
      lines.length > 0
        ? lines.slice(0, 6).map((line, i) => ({
            code: `0${i + 1}`,
            title: line.split(':')[0]?.slice(0, 44) || line,
            body: line.includes(':') ? line.split(':').slice(1).join(':').trim() : '',
          }))
        : undefined;
    const sources = sourcesInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const hasCustomInput = Boolean(
      topicInput.trim() ||
        subtitleInput.trim() ||
        heroValueInput.trim() ||
        parsedPillars ||
        heroImageUrl ||
        sources.length
    );
    if (!hasCustomInput) return doc;

    return bindDataToDoc(doc, {
      ...sample,
      topic: topicInput.trim() || doc.title || sample.topic,
      subtitle: subtitleInput.trim() || sample.subtitle,
      heroMetric: heroValueInput.trim()
        ? { value: heroValueInput.trim(), label: heroLabelInput.trim() || sample.heroMetric?.label || '' }
        : undefined,
      pillars: parsedPillars,
      steps: parsedPillars,
      heroImage: heroImageUrl || undefined,
      sources: sources.length > 0 ? sources : undefined,
      handle: brandHandle,
    });
  }, [doc, keywordSlug, topicInput, subtitleInput, heroValueInput, heroLabelInput, notesInput, heroImageUrl, sourcesInput, brandHandle]);

  const exportPayload = useMemo(
    () =>
      buildTopicPayload({
        keywordSlug,
        topic: topicInput.trim() || boundDoc.title || 'Studio Deck',
        slideCount: boundDoc.slides.length,
        includeCover: true,
      }),
    [keywordSlug, topicInput, boundDoc.title, boundDoc.slides.length]
  );

  const svgs = useMemo(
    () =>
      renderBlockDeckSvgs({
        doc: boundDoc,
        aspect,
        tokens,
        branding: {
          brandingEnabled,
          backgroundEnabled,
          brandHandle,
          brandName,
          brandLogoUrl: brandLogoUrl || activeTheme.logo_url || null,
          polarity,
        },
        sectionLabel: (boundDoc.title || 'STUDIO').toUpperCase().slice(0, 22),
        bgDataUri: customBgUrl || activeTheme.slide_bg_url || null,
        coverPayload: exportPayload,
      }),
    [boundDoc, aspect, tokens, brandingEnabled, backgroundEnabled, brandHandle, brandName, brandLogoUrl, activeTheme, polarity, customBgUrl, exportPayload]
  );

  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, svgs.length - 1));

  useEffect(() => {
    if (editorTab === 'json') {
      setJsonText(JSON.stringify(doc, null, 2));
      setJsonError(null);
    }
  }, [editorTab, doc]);

  const handleUpload = async (file: File | null, target: 'hero' | 'bg' | 'logo') => {
    if (!file) return;
    try {
      const up = await uploadStudioAsset(file, file.name, `studio/${target}`);
      if (target === 'hero') setHeroImageUrl(up.publicUrl);
      else if (target === 'logo') setBrandLogoUrl(up.publicUrl);
      else {
        setCustomBgUrl(up.publicUrl);
        setBackgroundEnabled(true);
        const analysis = await analyzeImageColors(file);
        setPolarity(analysis.polarity);
      }
      setBanner({ type: 'ok', msg: `Uploaded ${target} asset.` });
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Upload failed' });
    }
  };

  const handleSaveProject = async () => {
    try {
      setSavingDb(true);
      const saved = await saveGeneratedProject({
        title: topicInput.trim() || boundDoc.title || 'Untitled Project',
        topic: topicInput.trim() || boundDoc.title || 'Untitled Topic',
        kind: boundDoc.kind,
        keyword_slug: keywordSlug,
        template_id: activeTemplateId || null,
        variant_key: 'blocks-v2',
        theme_id: activeTheme.id || null,
        theme_key: activeTheme.brand_key,
        cover_mode: 'dynamic',
        aspect_ratio: aspect.key === 'custom' ? aspect.ratioText : aspect.key,
        canvas_width: aspect.width,
        canvas_height: aspect.height,
        slide_count: svgs.length,
        branding_enabled: brandingEnabled,
        background_enabled: backgroundEnabled,
        brand_config: {
          brandingEnabled,
          backgroundEnabled,
          brandHandle,
          brandName,
          brandLogoUrl: brandLogoUrl || null,
          customBgUrl: customBgUrl || null,
          customBgColor: deckColors.canvasBg || null,
          polarity,
          accentOverride: deckColors.accent || null,
          secondaryOverride: deckColors.secondary || null,
          goldOverride: deckColors.gold || null,
          inkOverride: deckColors.ink || null,
        },
        input_data: {
          ...exportPayload,
          blockDoc: boundDoc,
        } as unknown as GeneratedProjectRecord['input_data'],
      });
      setActiveProjectId(saved.id);
      await loadWorkspace();
      setBanner({ type: 'ok', msg: 'Saved project to Supabase!' });
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Failed saving project' });
    } finally {
      setSavingDb(false);
    }
  };

  const handleLoadProject = (proj: GeneratedProjectRecord) => {
    setActiveProjectId(proj.id);
    if (proj.theme_key) setThemeKey(proj.theme_key);
    setAspect(resolveAspectSpec(proj.aspect_ratio, proj.canvas_width, proj.canvas_height));
    setTopicInput(proj.topic || '');
    const maybeDoc = (proj.input_data as unknown as { blockDoc?: BlockTemplateDoc })?.blockDoc;
    if (maybeDoc?.schemaVersion === 2) {
      setDoc(maybeDoc);
    }
    setActiveSlideIdx(0);
    setBanner({ type: 'ok', msg: `Loaded "${proj.title}".` });
  };

  const handleSendToDrafts = async () => {
    try {
      setPublishing(true);
      const exportFormat = boundDoc.kind === 'ppt' ? 'pptx' : 'png';
      const { blob, fileName, mimeType } = await generateExportBlob({
        svgs,
        payload: exportPayload,
        aspect,
        format: exportFormat,
        fileBaseName: `${keywordSlug}_${(topicInput || boundDoc.title || 'deck').slice(0, 28)}`,
      });
      const uploaded = await uploadStudioAsset(blob, fileName, 'originals');
      const res = await sendStudioExportToPost({
        storagePath: uploaded.storagePath,
        fileName,
        mimeType,
        caption: `${topicInput || boundDoc.title || 'Studio Story'}\n\n${subtitleInput}`,
        hashtags: [brandHandle.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, ''), 'DataStory', 'Explainer'].filter(Boolean),
        sources: sourcesInput
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((title) => ({ title, url: null })),
        altText: topicInput || boundDoc.title || 'Studio visual',
        action: 'process',
        projectId: activeProjectId,
      });
      if (res.warning) {
        setBanner({ type: 'ok', msg: res.warning });
      } else {
        setBanner({ type: 'ok', msg: 'Created draft post! Redirecting to Posts...' });
        setTimeout(() => router.push('/posts'), 1000);
      }
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Failed sending to Drafts' });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Block Generator Studio · {svgs.length} {svgs.length === 1 ? 'Slide' : 'Slides'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {topicInput.trim() || boundDoc.title || 'Content Studio Deck'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={activeTemplateId ? `/studio/builder?id=${activeTemplateId}` : '/studio/builder'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 hover:bg-stone-50"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{activeTemplateId ? 'Edit Blocks' : 'Open Builder'}</span>
          </Link>
          <button
            type="button"
            disabled={savingDb}
            onClick={handleSaveProject}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900"
          >
            {savingDb ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Project</span>
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={handleSendToDrafts}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 shadow-sm disabled:opacity-50"
          >
            {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Send to Drafts</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            banner.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/10 dark:text-rose-300'
          }`}
        >
          {banner.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{banner.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10">
            {([
              { id: 'data', label: 'Template & Data', icon: Wand2 },
              { id: 'theme', label: 'Theme & Colors', icon: Palette },
              { id: 'json', label: 'Block JSON', icon: Code2 },
              { id: 'saved', label: `Saved (${savedProjects.length})`, icon: FolderOpen },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setEditorTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0 ${
                  editorTab === id
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {editorTab === 'data' && (
            <div className="glass-panel p-5 rounded-3xl space-y-4">
              {/* Template / Starter Picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Active Block Template
                  </label>
                  <Link href="/studio/builder" className="text-[11px] font-bold text-rose-600 inline-flex items-center gap-1">
                    <Plus className="w-3 h-3" /> New Template
                  </Link>
                </div>
                <select
                  value={activeTemplateId || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('recipe:')) {
                      const rec = DECK_RECIPES.find((r) => `recipe:${r.id}` === val);
                      if (rec) {
                        setActiveTemplateId(null);
                        setDoc(rec.build());
                        setAspect(resolveAspectSpec(rec.aspect));
                        setActiveSlideIdx(0);
                      }
                    } else {
                      const found = templates.find((t) => t.id === val);
                      if (found) {
                        setActiveTemplateId(found.id || null);
                        setDoc(found.block_schema);
                        setAspect(resolveAspectSpec(found.block_schema.defaultAspect || '4:5'));
                        setActiveSlideIdx(0);
                      }
                    }
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                >
                  {templates.length > 0 && (
                    <optgroup label="Your Saved Templates">
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.block_schema.slides.length} slides)
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Starter Recipes">
                    {DECK_RECIPES.map((r) => (
                      <option key={r.id} value={`recipe:${r.id}`}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Topic & Auto-bind inputs */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Dynamic Content Binding
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => {
                      setTopicInput(e.target.value);
                      if (e.target.value.length > 4) {
                        setKeywordSlug(detectKeywordFromTopic(e.target.value).slug);
                      }
                    }}
                    placeholder="Headline / Topic (binds to all Headline slots)"
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                </div>
                <textarea
                  rows={2}
                  value={subtitleInput}
                  onChange={(e) => setSubtitleInput(e.target.value)}
                  placeholder="Optional subtitle / summary line..."
                  className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={heroValueInput}
                    onChange={(e) => setHeroValueInput(e.target.value)}
                    placeholder="Hero Stat (e.g. ₹3.82L Cr)"
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <input
                    type="text"
                    value={heroLabelInput}
                    onChange={(e) => setHeroLabelInput(e.target.value)}
                    placeholder="Stat Caption"
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                </div>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Key points (one per line, 'Title: Detail')..."
                  className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
                <textarea
                  rows={2}
                  value={sourcesInput}
                  onChange={(e) => setSourcesInput(e.target.value)}
                  placeholder="Sources (one per line)..."
                  className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="Optional hero image URL..."
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-pink-600 cursor-pointer shrink-0">
                    <UploadCloud className="w-3.5 h-3.5" /> Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] || null, 'hero')} />
                  </label>
                </div>
              </div>

              <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            </div>
          )}

          {editorTab === 'theme' && (
            <div className="glass-panel p-5 rounded-3xl space-y-4">
              <ThemePicker
                themes={themes}
                value={themeKey}
                recommendedKeys={KEYWORDS.find((k) => k.slug === keywordSlug)?.recommendedThemes || []}
                onChange={(k) => {
                  setThemeKey(k);
                  setCustomBgUrl('');
                  setDeckColors({});
                }}
              />
              <PaletteSwatchEditor
                basePalette={activeTheme.palette}
                overrides={deckColors}
                onChange={setDeckColors}
                mode="panel"
                title="Override Deck Colors"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={brandHandle}
                  onChange={(e) => setBrandHandle(e.target.value)}
                  placeholder="@handle"
                  className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Brand Name"
                  className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 cursor-pointer">
                  <UploadCloud className="w-3.5 h-3.5" /> Custom BG Image
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] || null, 'bg')} />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 cursor-pointer">
                  <UploadCloud className="w-3.5 h-3.5" /> Brand Logo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] || null, 'logo')} />
                </label>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10">
                  <input type="checkbox" checked={brandingEnabled} onChange={(e) => setBrandingEnabled(e.target.checked)} className="accent-rose-600" />
                  <span>Show Chrome</span>
                </label>
              </div>
            </div>
          )}

          {editorTab === 'json' && (
            <div className="glass-panel p-5 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  BlockTemplateDoc JSON (v2)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const parsed = JSON.parse(jsonText);
                      if (parsed?.schemaVersion !== 2 || !Array.isArray(parsed.slides)) {
                        throw new Error('Expected schemaVersion: 2 and slides[]');
                      }
                      setDoc(parsed);
                      setJsonError(null);
                      setBanner({ type: 'ok', msg: 'Applied block JSON!' });
                    } catch (err) {
                      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white"
                >
                  Apply JSON
                </button>
              </div>
              {jsonError && <p className="text-xs text-rose-600">{jsonError}</p>}
              <textarea
                rows={16}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="w-full p-3 rounded-xl font-mono text-[11px] bg-slate-900 text-slate-100 leading-relaxed"
              />
            </div>
          )}

          {editorTab === 'saved' && (
            <div className="glass-panel p-5 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saved Projects ({savedProjects.length})
                </span>
                <button type="button" onClick={loadWorkspace} className="text-xs font-bold text-indigo-600">
                  Refresh
                </button>
              </div>
              {savedProjects.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No saved projects yet.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {savedProjects.map((proj) => (
                    <div key={proj.id} className="p-3 rounded-2xl border border-stone-200 dark:border-white/10 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{proj.title}</div>
                        <div className="text-[11px] text-slate-500">{proj.aspect_ratio} · {proj.slide_count} slides</div>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" onClick={() => handleLoadProject(proj)} className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-pink-600">
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteGeneratedProject(proj.id);
                            loadWorkspace();
                          }}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Live Preview */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          <div className="glass-panel p-5 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 dark:bg-zinc-800">
                Slide {safeSlideIdx + 1} / {svgs.length}
              </span>
              {svgs.length > 1 && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => setActiveSlideIdx((i) => (i > 0 ? i - 1 : svgs.length - 1))} className="p-1.5 rounded-lg border border-stone-200 dark:border-white/10">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setActiveSlideIdx((i) => (i < svgs.length - 1 ? i + 1 : 0))} className="p-1.5 rounded-lg border border-stone-200 dark:border-white/10">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <div className="p-4 rounded-2xl bg-stone-100 dark:bg-zinc-950 flex items-center justify-center">
              <div className={aspect.orientation === 'landscape' ? 'w-full' : 'w-full max-w-[390px]'}>
                {svgs[safeSlideIdx] && <SvgCanvas svg={svgs[safeSlideIdx]} aspect={aspect} />}
              </div>
            </div>
            {svgs.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {svgs.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      idx === safeSlideIdx
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                        : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-white/10'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="glass-panel p-5 rounded-3xl space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Export Deck / Visual
            </h2>
            <ExportMenu
              svgs={svgs}
              payload={exportPayload}
              aspect={aspect}
              fileBaseName={topicInput || boundDoc.title || 'studio_deck'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading Studio...</div>}>
      <StudioWorkspace />
    </Suspense>
  );
}
