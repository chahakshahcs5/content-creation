'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Layers,
  Image as ImageIcon,
  Palette,
  Wand2,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Save,
  Send,
  FolderOpen,
  Code2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  BUILTIN_THEMES,
  COVER_STYLES,
  INFOGRAPHIC_VARIANTS,
  KEYWORDS,
  PPT_VARIANTS,
  buildTopicPayload,
  detectKeywordFromTopic,
  getKeywordCoverEdition,
} from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { analyzeImageColors, resolveThemeTokens } from '@/lib/studio/themes';
import {
  renderCoverSvg,
  renderDeckSvgs,
  renderInfographicSvg,
} from '@/lib/studio/svg-builder';
import { generateExportBlob } from '@/lib/studio/exporter';
import {
  deleteGeneratedProject,
  fetchGeneratedProject,
  fetchGeneratedProjects,
  fetchStudioThemes,
  saveGeneratedProject,
  sendStudioExportToPost,
  uploadStudioAsset,
} from '@/lib/studio/api';
import { SvgCanvas } from '@/components/studio/SvgCanvas';
import { AspectRatioPicker } from '@/components/studio/AspectRatioPicker';
import { ExportMenu } from '@/components/studio/ExportMenu';
import { ThemePicker } from '@/components/studio/ThemePicker';
import {
  PaletteSwatchEditor,
  type PaletteColorOverrides,
} from '@/components/studio/PaletteSwatchEditor';
import type {
  AspectSpec,
  BrandThemeRecord,
  CoverMode,
  CoverStyleKey,
  GeneratedProjectRecord,
  KeywordSlug,
  ProjectKind,
  SlideData,
  SlideLayoutType,
  StudioPayload,
  ThemePolarity,
} from '@/types/studio';

const SLIDE_LAYOUT_OPTIONS: Array<{ value: SlideLayoutType; label: string }> = [
  { value: 'editorial_split', label: 'Editorial Split' },
  { value: 'hero_stat', label: 'Hero Stat Spotlight' },
  { value: 'kpi_grid', label: 'KPI 2×2 Grid' },
  { value: 'process_flow', label: 'Process Flow' },
  { value: 'comparison_table', label: 'Comparison Columns' },
  { value: 'before_after', label: 'Before / After' },
  { value: 'myth_fact', label: 'Myth vs Fact' },
  { value: 'winners_losers', label: 'Winners & Losers' },
  { value: 'bar_compare', label: 'Ranked Bars' },
  { value: 'donut_share', label: 'Share / Allocation Bars' },
  { value: 'timeline', label: 'Timeline Track' },
  { value: 'checklist', label: 'Checklist Rows' },
  { value: 'map_callouts', label: 'Geographic Breakdown' },
  { value: 'quote_pull', label: 'Quote Spotlight' },
  { value: 'paradox_clash', label: 'Paradox Clash' },
  { value: 'quiz_question', label: 'Quiz Questions' },
  { value: 'quiz_answer', label: 'Quiz Answer Reveal' },
  { value: 'big_index', label: 'Big Number Index' },
];

interface ParsedStudioParams {
  projectId: string;
  kind: ProjectKind;
  keywordSlug: KeywordSlug;
  variantKey: string;
  themeKey: string;
  aspect: AspectSpec;
  slideCount: number;
  coverMode: CoverMode;
  coverStyle: CoverStyleKey;
  customCoverUrl: string;
  brandingEnabled: boolean;
  topicInput: string;
  slideIdx: number;
  colors: PaletteColorOverrides;
  payload: StudioPayload;
}

function parseStudioQueryParams(sp: { get: (k: string) => string | null }): ParsedStudioParams {
  const qProjectId = sp.get('projectId') || '';
  const rawKind = sp.get('kind') as ProjectKind | null;
  const kind: ProjectKind =
    rawKind && ['ppt', 'infographic', 'cover'].includes(rawKind) ? rawKind : 'ppt';

  const rawKw = sp.get('keyword') as KeywordSlug | null;
  const keywordSlug: KeywordSlug =
    rawKw && KEYWORDS.some((k) => k.slug === rawKw) ? rawKw : 'explainer';

  const qVariant = sp.get('variant');
  const variantKey =
    qVariant || (kind === 'infographic' ? 'broadsheet' : 'editorial-signature');

  const themeKey =
    sp.get('theme') ||
    KEYWORDS.find((k) => k.slug === keywordSlug)?.recommendedThemes?.[0] ||
    'warm-parchment';

  const qAspect = sp.get('aspect') || '4:5';
  const qAspectW = Number(sp.get('aspectW')) || null;
  const qAspectH = Number(sp.get('aspectH')) || null;
  const aspect = resolveAspectSpec(
    qAspect,
    qAspect === 'custom' && qAspectW ? qAspectW : null,
    qAspect === 'custom' && qAspectH ? qAspectH : null
  );

  const rawSlides = Number(sp.get('slides'));
  const slideCount =
    Number.isFinite(rawSlides) && rawSlides >= 10 && rawSlides <= 20
      ? Math.round(rawSlides)
      : 10;

  const customCoverUrl = sp.get('customCover') || '';
  const rawCoverStyle = sp.get('coverStyle') as CoverStyleKey | null;
  const coverStyle: CoverStyleKey =
    rawCoverStyle &&
    ['hero', 'split', 'spotlight', 'masthead', 'monograph', 'blueprint'].includes(rawCoverStyle)
      ? rawCoverStyle
      : 'hero';

  const rawCoverMode = sp.get('coverMode');
  const coverMode: CoverMode =
    rawCoverMode === 'none'
      ? 'none'
      : customCoverUrl || rawCoverMode === 'custom'
      ? 'custom'
      : 'dynamic';

  const brandingEnabled = sp.get('branding') !== '0';
  const topicInput = sp.get('topic') || '';
  const qKicker = sp.get('kicker') || '';
  const qSubtitle = sp.get('subtitle') || '';

  const qBgColor = sp.get('bgColor') || '';
  const qAccent = sp.get('accent') || '';
  const qSecondary = sp.get('secondary') || '';
  const qGold = sp.get('gold') || '';
  const qFontColor = sp.get('fontColor') || '';
  const colors: PaletteColorOverrides = {
    ...(qBgColor ? { canvasBg: qBgColor } : {}),
    ...(qAccent ? { accent: qAccent } : {}),
    ...(qSecondary ? { secondary: qSecondary } : {}),
    ...(qGold ? { gold: qGold } : {}),
    ...(qFontColor ? { ink: qFontColor } : {}),
  };

  const payload = buildTopicPayload({
    keywordSlug,
    topic: topicInput.trim() || undefined,
    slideCount,
    includeCover: coverMode !== 'none',
    variantKey,
  });
  if (payload.cover) {
    payload.cover = {
      ...payload.cover,
      style: coverStyle,
      ...(qKicker.trim() ? { kicker: qKicker.trim() } : {}),
      ...(qSubtitle.trim() ? { subtitle: qSubtitle.trim() } : {}),
    };
  }
  if (qSubtitle.trim()) {
    payload.infographic = {
      ...payload.infographic,
      subtitle: qSubtitle.trim(),
    };
  }

  const expectedMaxIdx =
    kind === 'ppt' ? (coverMode !== 'none' ? 1 : 0) + payload.slides.length : 0;
  const rawSlideIdx = parseInt(sp.get('slide') || '0', 10);
  const slideIdx = Number.isFinite(rawSlideIdx)
    ? Math.max(0, Math.min(rawSlideIdx, expectedMaxIdx))
    : 0;

  return {
    projectId: qProjectId,
    kind,
    keywordSlug,
    variantKey,
    themeKey,
    aspect,
    slideCount,
    coverMode,
    coverStyle,
    customCoverUrl,
    brandingEnabled,
    topicInput,
    slideIdx,
    colors,
    payload,
  };
}

function StudioWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialParsed = parseStudioQueryParams(searchParams);
  const initProjectId = initialParsed.projectId;
  const initThemeParam = searchParams.get('theme');

  const [kind, setKind] = useState<ProjectKind>(initialParsed.kind);
  const [keywordSlug, setKeywordSlug] = useState<KeywordSlug>(initialParsed.keywordSlug);
  const [variantKey, setVariantKey] = useState<string>(initialParsed.variantKey);
  const [topicInput, setTopicInput] = useState<string>(initialParsed.topicInput);
  const [notesInput, setNotesInput] = useState<string>('');
  const [slideCount, setSlideCount] = useState<number>(initialParsed.slideCount);
  const [aspect, setAspect] = useState<AspectSpec>(() => initialParsed.aspect);

  // Cover options (optional)
  const [coverMode, setCoverMode] = useState<CoverMode>(initialParsed.coverMode);
  const [coverStyle, setCoverStyle] = useState<CoverStyleKey>(initialParsed.coverStyle);
  const [customCoverUrl, setCustomCoverUrl] = useState<string>(initialParsed.customCoverUrl);
  const [customCoverOverlay, setCustomCoverOverlay] = useState<boolean>(true);
  const [separateCoverColors, setSeparateCoverColors] = useState<boolean>(false);
  const [coverColors, setCoverColors] = useState<PaletteColorOverrides>({});

  // Branding & Theme/Background options (optional)
  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [themeKey, setThemeKey] = useState<string>(initialParsed.themeKey);
  const [backgroundEnabled, setBackgroundEnabled] = useState<boolean>(true);
  const [brandingEnabled, setBrandingEnabled] = useState<boolean>(initialParsed.brandingEnabled);
  const [brandHandle, setBrandHandle] = useState<string>('@content.studio');
  const [brandName, setBrandName] = useState<string>('Content Studio');
  const [brandLogoUrl, setBrandLogoUrl] = useState<string>('');
  const [customBgUrl, setCustomBgUrl] = useState<string>('');
  const [polarity, setPolarity] = useState<ThemePolarity>('auto');
  const [deckColors, setDeckColors] = useState<PaletteColorOverrides>(() => initialParsed.colors);
  const [scrimOpacity, setScrimOpacity] = useState<number>(0.22);

  // Payload & Editor state
  const [payload, setPayload] = useState<StudioPayload>(() => initialParsed.payload);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(initialParsed.slideIdx);
  const [editorTab, setEditorTab] = useState<'topic' | 'slides' | 'brand' | 'json' | 'saved'>('topic');
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [jsonText, setJsonText] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  // DB & Publish integration state
  const [savedProjects, setSavedProjects] = useState<GeneratedProjectRecord[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [savingDb, setSavingDb] = useState<boolean>(false);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const syncedQueryRef = useRef<string>(searchParams.toString());

  // Keep workspace synchronized when navigated via static shell or client Link query params
  useEffect(() => {
    const qs = searchParams.toString();
    if (!qs || syncedQueryRef.current === qs) return;
    syncedQueryRef.current = qs;

    const pId = searchParams.get('projectId') || '';
    if (pId) return;

    const parsed = parseStudioQueryParams(searchParams);
    setKind(parsed.kind);
    setKeywordSlug(parsed.keywordSlug);
    setVariantKey(parsed.variantKey);
    setThemeKey(parsed.themeKey);
    setAspect(parsed.aspect);
    setSlideCount(parsed.slideCount);
    setCoverMode(parsed.coverMode);
    setCoverStyle(parsed.coverStyle);
    setCustomCoverUrl(parsed.customCoverUrl);
    setBrandingEnabled(parsed.brandingEnabled);
    setTopicInput(parsed.topicInput);
    setDeckColors(parsed.colors);
    setPayload(parsed.payload);
    setActiveSlideIdx(parsed.slideIdx);
  }, [searchParams]);

  const loadWorkspaceData = useCallback(async () => {
    const [thmRes, projRes] = await Promise.allSettled([
      fetchStudioThemes(),
      fetchGeneratedProjects({ limit: 25 }),
    ]);
    if (thmRes.status === 'fulfilled' && thmRes.value.length > 0) {
      setThemes(thmRes.value);
    }
    if (projRes.status === 'fulfilled') {
      setSavedProjects(projRes.value);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceData();
    if (initProjectId) {
      fetchGeneratedProject(initProjectId)
        .then((proj) => handleLoadSavedProject(proj))
        .catch(() => {});
    }
  }, [loadWorkspaceData, initProjectId]);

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
        scrimOverride: scrimOpacity,
      }),
    [activeTheme, polarity, customBgUrl, deckColors, backgroundEnabled, scrimOpacity]
  );

  const coverTokens = useMemo(() => {
    const hasCustomCoverPalette =
      separateCoverColors && Object.values(coverColors).some((v) => Boolean(v));
    if (!hasCustomCoverPalette) return tokens;
    return resolveThemeTokens({
      theme: activeTheme,
      polarityOverride: polarity,
      bgColorOverride: coverColors.canvasBg || deckColors.canvasBg || null,
      hasCustomBgImage: Boolean(
        customBgUrl || activeTheme.cover_bg_url || activeTheme.slide_bg_url
      ),
      accentOverride: coverColors.accent || deckColors.accent || null,
      secondaryOverride: coverColors.secondary || deckColors.secondary || null,
      goldOverride: coverColors.gold || deckColors.gold || null,
      inkOverride: coverColors.ink || deckColors.ink || null,
      backgroundEnabled,
      scrimOverride: scrimOpacity,
    });
  }, [
    separateCoverColors,
    coverColors,
    tokens,
    activeTheme,
    polarity,
    customBgUrl,
    deckColors,
    backgroundEnabled,
    scrimOpacity,
  ]);

  const svgs = useMemo(() => {
    const branding = {
      brandingEnabled,
      backgroundEnabled,
      brandHandle,
      brandName,
      brandLogoUrl: brandLogoUrl || activeTheme.logo_url || null,
      customBgColor: deckColors.canvasBg || null,
      polarity,
      accentOverride: deckColors.accent || null,
      secondaryOverride: deckColors.secondary || null,
      goldOverride: deckColors.gold || null,
      inkOverride: deckColors.ink || null,
      coverColors: separateCoverColors ? coverColors : undefined,
      scrimOpacity,
    };
    const effectiveBg = customBgUrl || activeTheme.slide_bg_url || null;
    const effectiveCoverBg = customBgUrl || activeTheme.cover_bg_url || activeTheme.slide_bg_url || null;

    if (kind === 'infographic') {
      return [
        renderInfographicSvg({
          payload,
          aspect,
          tokens,
          variantKey,
          branding,
          bgDataUri: effectiveBg,
        }),
      ];
    }
    if (kind === 'cover') {
      return [
        renderCoverSvg({
          payload,
          aspect,
          tokens,
          coverTokens,
          coverStyle,
          branding,
          bgDataUri: effectiveCoverBg,
          customCoverUri: coverMode === 'custom' ? customCoverUrl : null,
          customCoverOverlay,
          slideNum: 1,
          totalSlides: 1,
        }),
      ];
    }
    return renderDeckSvgs({
      payload,
      aspect,
      tokens,
      coverTokens,
      variantKey,
      coverMode,
      coverStyle,
      branding,
      bgDataUri: effectiveBg,
      coverBgDataUri: effectiveCoverBg,
      customCoverUri: coverMode === 'custom' ? customCoverUrl : null,
      customCoverOverlay,
    });
  }, [
    kind,
    payload,
    aspect,
    tokens,
    coverTokens,
    variantKey,
    coverMode,
    coverStyle,
    brandingEnabled,
    backgroundEnabled,
    brandHandle,
    brandName,
    brandLogoUrl,
    activeTheme,
    polarity,
    deckColors,
    separateCoverColors,
    coverColors,
    scrimOpacity,
    customBgUrl,
    customCoverUrl,
    customCoverOverlay,
  ]);

  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, svgs.length - 1));

  // Sync JSON view whenever user opens JSON tab
  useEffect(() => {
    if (editorTab === 'json') {
      setJsonText(JSON.stringify(payload, null, 2));
      setJsonError(null);
    }
  }, [editorTab, payload]);

  const handleRebuildFromTopic = (
    nextKeyword = keywordSlug,
    nextSlideCount = slideCount,
    nextCoverMode = coverMode,
    nextVariant = variantKey
  ) => {
    const built = buildTopicPayload({
      keywordSlug: nextKeyword,
      topic: topicInput.trim() || undefined,
      userNotes: notesInput,
      slideCount: nextSlideCount,
      includeCover: nextCoverMode !== 'none',
      variantKey: nextVariant,
    });
    setPayload(built);
    setActiveSlideIdx(0);
    setBanner({
      type: 'ok',
      msg: `Generated ${kind === 'ppt' ? `${nextSlideCount}-slide` : 'single'} ${built.keywordName} layout for "${built.topic}".`,
    });
  };

  const handleAutoDetectKeyword = () => {
    if (!topicInput.trim()) return;
    const detected = detectKeywordFromTopic(topicInput);
    setKeywordSlug(detected.slug);
    const matchedRec = detected.recommendedThemes?.[0];
    if (!initThemeParam && matchedRec && !customBgUrl) {
      setThemeKey(matchedRec);
    }
    handleRebuildFromTopic(detected.slug, slideCount, coverMode, variantKey);
  };

  const handleCoverModeChange = (nextMode: CoverMode) => {
    setCoverMode(nextMode);
    if (kind === 'ppt') {
      const rebuilt = buildTopicPayload({
        keywordSlug,
        topic: payload.topic,
        slideCount,
        includeCover: nextMode !== 'none',
        variantKey,
        existingPayload: {
          ...payload,
          slides: undefined, // re-balance inner slides cleanly to keep 10..20 total
        },
      });
      setPayload(rebuilt);
      setActiveSlideIdx(0);
    }
  };

  const handleSlideCountChange = (nextCount: number) => {
    const clamped = Math.max(10, Math.min(20, nextCount));
    setSlideCount(clamped);
    const rebuilt = buildTopicPayload({
      keywordSlug,
      topic: payload.topic,
      slideCount: clamped,
      includeCover: coverMode !== 'none',
      variantKey,
      existingPayload: { ...payload, slides: undefined },
    });
    setPayload(rebuilt);
    setActiveSlideIdx((idx) => Math.min(idx, clamped - 1));
  };

  const handleAddSlide = () => {
    const currentTotal = (coverMode !== 'none' ? 1 : 0) + payload.slides.length + 1;
    if (currentTotal >= 20) return;
    const newSlide: SlideData = {
      id: `s-custom-${Date.now()}`,
      layout: 'editorial_split',
      eyebrow: `SLIDE ${payload.slides.length + 2}`,
      title: 'New Key Point',
      subtitle: 'Summarize the core insight cleanly.',
      items: [
        { code: '01', title: 'Primary Point', body: 'Add concise explanation here.' },
        { code: '02', title: 'Supporting Evidence', body: 'Add verified metric or example.' },
      ],
    };
    const nextSlides = [...payload.slides, newSlide];
    setSlideCount(currentTotal + 1);
    setPayload({ ...payload, slides: nextSlides, slideCount: currentTotal + 1 });
  };

  const handleRemoveSlide = (index: number) => {
    const currentTotal = (coverMode !== 'none' ? 1 : 0) + payload.slides.length + 1;
    if (currentTotal <= 10 || payload.slides.length <= 1) return;
    const nextSlides = payload.slides.filter((_, i) => i !== index);
    setSlideCount(currentTotal - 1);
    setPayload({ ...payload, slides: nextSlides, slideCount: currentTotal - 1 });
    setActiveSlideIdx(0);
  };

  const handleInlineUpload = async (
    file: File | null,
    target: 'bg' | 'logo' | 'cover'
  ) => {
    if (!file) return;
    try {
      setBanner(null);
      const uploaded = await uploadStudioAsset(file, file.name, `studio/${target}`);
      if (target === 'bg') {
        setCustomBgUrl(uploaded.publicUrl);
        setBackgroundEnabled(true);
        const analysis = await analyzeImageColors(file);
        setPolarity(analysis.polarity);
        setBanner({ type: 'ok', msg: `Uploaded background image (detected ${analysis.polarity} tone).` });
      } else if (target === 'logo') {
        setBrandLogoUrl(uploaded.publicUrl);
        setBrandingEnabled(true);
        setBanner({ type: 'ok', msg: 'Uploaded brand logo onto template chrome.' });
      } else {
        setCustomCoverUrl(uploaded.publicUrl);
        setCoverMode('custom');
        setBanner({ type: 'ok', msg: 'Uploaded custom cover image.' });
      }
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Upload failed' });
    }
  };

  const handleSaveProjectToDb = async () => {
    try {
      setSavingDb(true);
      setBanner(null);
      const saved = await saveGeneratedProject({
        title: payload.topic,
        topic: payload.topic,
        kind,
        keyword_slug: keywordSlug,
        template_slug: `${keywordSlug}--${kind === 'cover' ? 'ppt' : kind}--${variantKey}`,
        variant_key: variantKey,
        theme_id: activeTheme.id || null,
        theme_key: activeTheme.brand_key,
        cover_mode: coverMode,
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
          coverColors: separateCoverColors ? coverColors : undefined,
          scrimOpacity,
        },
        input_data: payload,
      });
      setActiveProjectId(saved.id);
      await loadWorkspaceData();
      setBanner({ type: 'ok', msg: 'Saved project to Supabase library!' });
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Failed saving project' });
    } finally {
      setSavingDb(false);
    }
  };

  const handleSendToInstagramPipeline = async (action: 'process' | 'publish') => {
    try {
      setPublishing(true);
      setBanner(null);
      const exportFormat = kind === 'ppt' ? 'pptx' : 'png';
      const { blob, fileName, mimeType } = await generateExportBlob({
        svgs,
        payload,
        aspect,
        format: exportFormat,
        fileBaseName: `${keywordSlug}_${payload.topic.slice(0, 28)}`,
      });
      const uploaded = await uploadStudioAsset(blob, fileName, 'originals');
      const tags = [
        brandHandle.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, ''),
        payload.keywordName.replace(/[^a-zA-Z0-9]/g, ''),
        'Explainer',
        'VisualGuide',
        'DataStory',
      ].filter(Boolean);

      const res = await sendStudioExportToPost({
        storagePath: uploaded.storagePath,
        fileName,
        mimeType,
        caption: `${payload.topic}\n\n${payload.closing.takeaway}`,
        hashtags: tags,
        sources: payload.closing.sources.map((s) => ({ title: s, url: null })),
        altText: `${payload.keywordName}: ${payload.topic}`,
        action,
        projectId: activeProjectId,
      });

      if (res.warning) {
        setBanner({ type: 'ok', msg: res.warning });
      } else if (action === 'publish' && res.instagramUrl) {
        setBanner({ type: 'ok', msg: 'Published directly to Instagram!' });
      } else {
        setBanner({ type: 'ok', msg: 'Created draft post in Drafts & Posts! Redirecting...' });
        setTimeout(() => router.push('/posts'), 1200);
      }
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Pipeline error' });
    } finally {
      setPublishing(false);
    }
  };

  const handleLoadSavedProject = (proj: GeneratedProjectRecord) => {
    setActiveProjectId(proj.id);
    setKind(proj.kind);
    setKeywordSlug(proj.keyword_slug);
    setVariantKey(proj.variant_key);
    setCoverMode(proj.cover_mode);
    setAspect(resolveAspectSpec(proj.aspect_ratio, proj.canvas_width, proj.canvas_height));
    setSlideCount(Math.max(10, Math.min(20, proj.slide_count)));
    setBrandingEnabled(proj.branding_enabled);
    setBackgroundEnabled(proj.background_enabled);
    if (proj.theme_key) setThemeKey(proj.theme_key);
    if (proj.brand_config) {
      setBrandHandle(proj.brand_config.brandHandle || '@content.studio');
      setBrandName(proj.brand_config.brandName || 'Content Studio');
      setBrandLogoUrl(proj.brand_config.brandLogoUrl || '');
      setCustomBgUrl(proj.brand_config.customBgUrl || '');
      setPolarity(proj.brand_config.polarity || 'auto');
      setDeckColors({
        ...(proj.brand_config.customBgColor ? { canvasBg: proj.brand_config.customBgColor } : {}),
        ...(proj.brand_config.accentOverride ? { accent: proj.brand_config.accentOverride } : {}),
        ...(proj.brand_config.secondaryOverride
          ? { secondary: proj.brand_config.secondaryOverride }
          : {}),
        ...(proj.brand_config.goldOverride ? { gold: proj.brand_config.goldOverride } : {}),
        ...(proj.brand_config.inkOverride ? { ink: proj.brand_config.inkOverride } : {}),
      });
      if (proj.brand_config.coverColors) {
        const cc = proj.brand_config.coverColors;
        const hasCc = Boolean(cc.canvasBg || cc.accent || cc.secondary || cc.gold || cc.ink);
        setSeparateCoverColors(hasCc);
        setCoverColors({
          ...(cc.canvasBg ? { canvasBg: cc.canvasBg } : {}),
          ...(cc.accent ? { accent: cc.accent } : {}),
          ...(cc.secondary ? { secondary: cc.secondary } : {}),
          ...(cc.gold ? { gold: cc.gold } : {}),
          ...(cc.ink ? { ink: cc.ink } : {}),
        });
      }
      if (proj.brand_config.scrimOpacity !== undefined) setScrimOpacity(proj.brand_config.scrimOpacity);
    }
    if (proj.input_data) {
      setPayload(proj.input_data);
      setTopicInput(proj.input_data.topic || proj.topic);
    }
    setActiveSlideIdx(0);
    setBanner({ type: 'ok', msg: `Loaded "${proj.title}" from Supabase.` });
  };

  const innerSlideIndex =
    coverMode !== 'none' && kind === 'ppt' ? safeSlideIdx - 1 : safeSlideIdx;
  const activeInnerSlide: SlideData | null =
    kind === 'ppt' && innerSlideIndex >= 0 && innerSlideIndex < payload.slides.length
      ? payload.slides[innerSlideIndex]
      : null;

  return (
    <div className="space-y-5">
      {/* Studio Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Template Studio · PPT (10–20) / Infographic / Cover</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            {payload.topic}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={savingDb}
            onClick={handleSaveProjectToDb}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 hover:bg-stone-50 disabled:opacity-50"
          >
            {savingDb ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Project</span>
          </button>

          <button
            type="button"
            disabled={publishing}
            onClick={() => handleSendToInstagramPipeline('process')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm disabled:opacity-50"
          >
            {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Send to Drafts &amp; Posts</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            banner.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/10 dark:border-rose-500/25 dark:text-rose-300'
          }`}
        >
          {banner.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{banner.msg}</span>
        </div>
      )}

      {/* Mobile Tab Switch */}
      <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-stone-200/70 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setMobileView('editor')}
          className={`py-2 rounded-lg text-xs font-bold ${
            mobileView === 'editor' ? 'bg-white dark:bg-zinc-800 shadow-sm' : 'text-slate-600 dark:text-zinc-400'
          }`}
        >
          Configure &amp; Edit Data
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`py-2 rounded-lg text-xs font-bold ${
            mobileView === 'preview' ? 'bg-white dark:bg-zinc-800 shadow-sm' : 'text-slate-600 dark:text-zinc-400'
          }`}
        >
          Live Preview ({svgs.length}) &amp; Export
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls & Data Editor */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            mobileView === 'editor' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Editor Sub-Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-2xl bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-white/10">
            {([
              { id: 'topic', label: 'Topic & Layout', icon: Wand2 },
              { id: 'slides', label: kind === 'ppt' ? `Slides (${svgs.length})` : 'Content', icon: Layers },
              { id: 'brand', label: 'Theme & Cover', icon: Palette },
              { id: 'json', label: 'JSON Data', icon: Code2 },
              { id: 'saved', label: `Saved (${savedProjects.length})`, icon: FolderOpen },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setEditorTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  editorTab === id
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: Topic, Keyword, Format, Aspect Ratio */}
          {editorTab === 'topic' && (
            <div className="glass-panel p-5 rounded-3xl space-y-5">
              {/* Format Switch */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  1. Output Type
                </label>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {([
                    { v: 'ppt', l: 'PPT (10–20)', icon: Layers },
                    { v: 'infographic', l: 'Infographic', icon: ImageIcon },
                    { v: 'cover', l: 'Cover Only', icon: Sparkles },
                  ] as const).map(({ v, l, icon: Icon }) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setKind(v);
                        setActiveSlideIdx(0);
                        if (v === 'infographic' && !INFOGRAPHIC_VARIANTS.some((iv) => iv.key === variantKey)) {
                          setVariantKey('broadsheet');
                        } else if (v === 'ppt' && !PPT_VARIANTS.some((pv) => pv.key === variantKey)) {
                          setVariantKey('editorial-signature');
                        }
                      }}
                      className={`py-2.5 px-1.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold border flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
                        kind === v
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500'
                          : 'bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-stone-200 dark:border-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{l}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic & Auto-Matcher */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  2. Topic &amp; Input Notes (Auto-Generates Slides)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder="Enter any topic (e.g. 'Myth vs Fact on Solar Rooftops')"
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <button
                    type="button"
                    onClick={handleAutoDetectKeyword}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shrink-0"
                  >
                    Auto-Match
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Optional: Paste bullet points (one per line, 'Title: Detail') to auto-populate slides..."
                  className="w-full p-3 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 leading-relaxed"
                />
              </div>

              {/* Keyword & Template Variant */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                    Keyword (37 Modes)
                  </label>
                  <select
                    value={keywordSlug}
                    onChange={(e) => {
                      const next = e.target.value as KeywordSlug;
                      setKeywordSlug(next);
                      const matchedRec = KEYWORDS.find((k) => k.slug === next)?.recommendedThemes?.[0];
                      if (!initThemeParam && matchedRec && !customBgUrl) {
                        setThemeKey(matchedRec);
                      }
                      handleRebuildFromTopic(next, slideCount, coverMode, variantKey);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  >
                    {KEYWORDS.map((k) => (
                      <option key={k.slug} value={k.slug}>
                        {String(k.num).padStart(2, '0')}. {k.name} — {k.categoryName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                    Template Variant
                  </label>
                  <select
                    value={variantKey}
                    onChange={(e) => {
                      setVariantKey(e.target.value);
                      setPayload((p) => ({ ...p, variantKey: e.target.value }));
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  >
                    {(kind === 'infographic' ? INFOGRAPHIC_VARIANTS : PPT_VARIANTS).map((v) => (
                      <option key={v.key} value={v.key}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Slide Count (10-20 enforced for PPT) */}
              {kind === 'ppt' && (
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Presentation Slide Count (Min 10 · Max 20)</span>
                    <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 dark:bg-pink-500/20 dark:text-pink-300">
                      {slideCount} Slides
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={20}
                    value={slideCount}
                    onChange={(e) => handleSlideCountChange(Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </div>
              )}

              {/* Aspect Ratio Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  3. Aspect Ratio &amp; Dimensions
                </label>
                <AspectRatioPicker value={aspect} onChange={setAspect} />
              </div>

              {/* Quick Theme, Cover & Color Presets (Matches Theme & Cover tab) */}
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    4. Theme, Cover &amp; Color Presets
                    {Object.values(deckColors).some(Boolean) && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-pink-500/20 dark:text-pink-300 text-[10px]">
                        Custom Active
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditorTab('brand')}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    Full Brand &amp; Uploads →
                  </button>
                </div>

                <ThemePicker
                  themes={themes}
                  value={themeKey}
                  recommendedKeys={
                    KEYWORDS.find((k) => k.slug === keywordSlug)?.recommendedThemes || []
                  }
                  title="Theme Presets (60 Looks)"
                  compactQuickCount={5}
                  onChange={(nextKey) => {
                    setThemeKey(nextKey);
                    setCustomBgUrl('');
                    setDeckColors({});
                  }}
                />

                {kind !== 'infographic' && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                      Cover Edition Presets
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {COVER_STYLES.map((cs) => {
                        const edName = getKeywordCoverEdition(keywordSlug, cs.key)?.name || cs.name;
                        const isSelected = coverMode !== 'none' && coverStyle === cs.key;
                        return (
                          <button
                            key={cs.key}
                            type="button"
                            onClick={() => {
                              if (coverMode === 'none') handleCoverModeChange('dynamic');
                              setCoverStyle(cs.key);
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500'
                                : 'bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-stone-200 dark:border-white/10 hover:bg-stone-100'
                            }`}
                          >
                            {edName}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => handleCoverModeChange(coverMode === 'none' ? 'dynamic' : 'none')}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                          coverMode === 'none'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10 hover:bg-stone-100'
                        }`}
                      >
                        {coverMode === 'none' ? 'Cover Skipped' : 'Skip Cover'}
                      </button>
                    </div>
                  </div>
                )}

                <PaletteSwatchEditor
                  basePalette={activeTheme.palette}
                  overrides={deckColors}
                  onChange={setDeckColors}
                  mode="compact"
                  showPresets
                />
              </div>

              <button
                type="button"
                onClick={() => handleRebuildFromTopic()}
                className="w-full py-3 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 dark:bg-pink-600 dark:hover:bg-pink-500 flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Generate / Refresh From Topic &amp; Notes</span>
              </button>
            </div>
          )}

          {/* TAB 2: Visual Slides / Infographic Content Editor */}
          {editorTab === 'slides' && (
            <div className="glass-panel p-5 rounded-3xl space-y-4">
              {kind === 'ppt' ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Editing Slide {safeSlideIdx + 1} of {svgs.length}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={svgs.length >= 20}
                        onClick={handleAddSlide}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Slide
                      </button>
                      {activeInnerSlide && (
                        <button
                          type="button"
                          disabled={svgs.length <= 10}
                          onClick={() => handleRemoveSlide(innerSlideIndex)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Cover Editor if on slide 0 & cover included */}
                  {coverMode !== 'none' && safeSlideIdx === 0 && payload.cover ? (
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        Dynamic Cover Page Fields
                      </div>
                      <input
                        type="text"
                        value={payload.cover.kicker}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            cover: p.cover ? { ...p.cover, kicker: e.target.value } : null,
                          }))
                        }
                        placeholder="Cover kicker"
                        className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                      <input
                        type="text"
                        value={payload.cover.title}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            topic: e.target.value,
                            cover: p.cover ? { ...p.cover, title: e.target.value } : null,
                          }))
                        }
                        placeholder="Cover headline"
                        className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                      <textarea
                        rows={2}
                        value={payload.cover.subtitle}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            cover: p.cover ? { ...p.cover, subtitle: e.target.value } : null,
                          }))
                        }
                        placeholder="Cover subtitle (what this presentation is about)"
                        className="w-full p-3 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                    </div>
                  ) : safeSlideIdx === svgs.length - 1 ? (
                    /* Closing slide editor */
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Closing Takeaway &amp; Verified Sources
                      </div>
                      <input
                        type="text"
                        value={payload.closing.title}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            closing: { ...p.closing, title: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                      <textarea
                        rows={3}
                        value={payload.closing.takeaway}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            closing: { ...p.closing, takeaway: e.target.value },
                          }))
                        }
                        className="w-full p-3 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                      <textarea
                        rows={3}
                        value={payload.closing.sources.join('\n')}
                        onChange={(e) =>
                          setPayload((p) => ({
                            ...p,
                            closing: {
                              ...p.closing,
                              sources: e.target.value.split('\n').filter(Boolean),
                            },
                          }))
                        }
                        placeholder="One source per line..."
                        className="w-full p-3 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                      />
                    </div>
                  ) : (
                    activeInnerSlide && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[11px] font-bold text-slate-500 block mb-1">
                              Slide Layout
                            </label>
                            <select
                              value={activeInnerSlide.layout}
                              onChange={(e) =>
                                setPayload((p) => {
                                  const next = [...p.slides];
                                  next[innerSlideIndex] = {
                                    ...next[innerSlideIndex],
                                    layout: e.target.value as SlideLayoutType,
                                  };
                                  return { ...p, slides: next };
                                })
                              }
                              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                            >
                              {SLIDE_LAYOUT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-500 block mb-1">
                              Eyebrow Tag
                            </label>
                            <input
                              type="text"
                              value={activeInnerSlide.eyebrow}
                              onChange={(e) =>
                                setPayload((p) => {
                                  const next = [...p.slides];
                                  next[innerSlideIndex] = {
                                    ...next[innerSlideIndex],
                                    eyebrow: e.target.value,
                                  };
                                  return { ...p, slides: next };
                                })
                              }
                              className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          value={activeInnerSlide.title}
                          onChange={(e) =>
                            setPayload((p) => {
                              const next = [...p.slides];
                              next[innerSlideIndex] = {
                                ...next[innerSlideIndex],
                                title: e.target.value,
                              };
                              return { ...p, slides: next };
                            })
                          }
                          placeholder="Slide headline"
                          className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                        />

                        <textarea
                          rows={2}
                          value={activeInnerSlide.subtitle || ''}
                          onChange={(e) =>
                            setPayload((p) => {
                              const next = [...p.slides];
                              next[innerSlideIndex] = {
                                ...next[innerSlideIndex],
                                subtitle: e.target.value,
                              };
                              return { ...p, slides: next };
                            })
                          }
                          placeholder="Slide subtitle"
                          className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                        />

                        {activeInnerSlide.items && activeInnerSlide.items.length > 0 && (
                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {activeInnerSlide.items.map((it, ii) => (
                              <div
                                key={ii}
                                className="p-2.5 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 space-y-1.5"
                              >
                                <input
                                  type="text"
                                  value={it.title}
                                  onChange={(e) =>
                                    setPayload((p) => {
                                      const next = [...p.slides];
                                      const items = [...(next[innerSlideIndex].items || [])];
                                      items[ii] = { ...items[ii], title: e.target.value };
                                      next[innerSlideIndex] = { ...next[innerSlideIndex], items };
                                      return { ...p, slides: next };
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                                />
                                <input
                                  type="text"
                                  value={it.body}
                                  onChange={(e) =>
                                    setPayload((p) => {
                                      const next = [...p.slides];
                                      const items = [...(next[innerSlideIndex].items || [])];
                                      items[ii] = { ...items[ii], body: e.target.value };
                                      next[innerSlideIndex] = { ...next[innerSlideIndex], items };
                                      return { ...p, slides: next };
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  )}
                </>
              ) : (
                /* Infographic / Cover single-sheet editor */
                <div className="space-y-3">
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Single-Sheet {kind === 'infographic' ? 'Infographic' : 'Cover'} Data
                  </div>
                  <input
                    type="text"
                    value={payload.infographic.title}
                    onChange={(e) =>
                      setPayload((p) => ({
                        ...p,
                        topic: e.target.value,
                        infographic: { ...p.infographic, title: e.target.value },
                        cover: p.cover ? { ...p.cover, title: e.target.value } : null,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <textarea
                    rows={2}
                    value={payload.infographic.subtitle}
                    onChange={(e) =>
                      setPayload((p) => ({
                        ...p,
                        infographic: { ...p.infographic, subtitle: e.target.value },
                        cover: p.cover ? { ...p.cover, subtitle: e.target.value } : null,
                      }))
                    }
                    className="w-full p-2.5 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={payload.infographic.heroMetric.value}
                      onChange={(e) =>
                        setPayload((p) => ({
                          ...p,
                          infographic: {
                            ...p.infographic,
                            heroMetric: { ...p.infographic.heroMetric, value: e.target.value },
                          },
                        }))
                      }
                      placeholder="Hero Metric Value"
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                    />
                    <input
                      type="text"
                      value={payload.infographic.heroMetric.label}
                      onChange={(e) =>
                        setPayload((p) => ({
                          ...p,
                          infographic: {
                            ...p.infographic,
                            heroMetric: { ...p.infographic.heroMetric, label: e.target.value },
                          },
                        }))
                      }
                      placeholder="Hero Metric Label"
                      className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                    />
                  </div>
                  <div className="space-y-2 max-h-52 overflow-y-auto">
                    {payload.infographic.pillars.map((pil, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={pil.title}
                          onChange={(e) =>
                            setPayload((p) => {
                              const next = [...p.infographic.pillars];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...p, infographic: { ...p.infographic, pillars: next } };
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                        />
                        <input
                          type="text"
                          value={pil.body}
                          onChange={(e) =>
                            setPayload((p) => {
                              const next = [...p.infographic.pillars];
                              next[idx] = { ...next[idx], body: e.target.value };
                              return { ...p, infographic: { ...p.infographic, pillars: next } };
                            })
                          }
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Optional Theme, Background, Branding & Cover Layering */}
          {editorTab === 'brand' && (
            <div className="glass-panel p-5 rounded-3xl space-y-5">
              {/* Optional Cover Controls */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Cover Page Configuration (Optional)
                  </label>
                  <Link href="/covers" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Explore Covers →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {([
                    { v: 'dynamic', l: 'Dynamic Cover' },
                    { v: 'custom', l: 'Custom Upload' },
                    { v: 'none', l: 'No Cover (Skip)' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => handleCoverModeChange(opt.v)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border ${
                        coverMode === opt.v
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600'
                          : 'bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-stone-200 dark:border-white/10'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>

                {coverMode === 'dynamic' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COVER_STYLES.map((cs) => {
                      const edName = getKeywordCoverEdition(keywordSlug, cs.key)?.name || cs.name;
                      return (
                        <button
                          key={cs.key}
                          type="button"
                          onClick={() => setCoverStyle(cs.key)}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border truncate ${
                            coverStyle === cs.key
                              ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300'
                              : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950'
                          }`}
                          title={getKeywordCoverEdition(keywordSlug, cs.key)?.description || cs.description}
                        >
                          {edName}
                        </button>
                      );
                    })}
                  </div>
                )}

                {coverMode === 'custom' && (
                  <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10 cursor-pointer">
                      <UploadCloud className="w-4 h-4 text-rose-600" />
                      <span>Upload Custom Cover</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleInlineUpload(e.target.files?.[0] || null, 'cover')}
                      />
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={customCoverOverlay}
                        onChange={(e) => setCustomCoverOverlay(e.target.checked)}
                        className="accent-rose-600"
                      />
                      <span>Overlay dynamic topic text</span>
                    </label>
                  </div>
                )}

                {coverMode !== 'none' && (
                  <div className="pt-1.5 space-y-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={separateCoverColors}
                        onChange={(e) => setSeparateCoverColors(e.target.checked)}
                        className="accent-rose-600 rounded"
                      />
                      <span>Customize cover colors &amp; font independently from slides</span>
                    </label>
                    {separateCoverColors && (
                      <PaletteSwatchEditor
                        basePalette={coverTokens.palette}
                        overrides={coverColors}
                        onChange={setCoverColors}
                        mode="panel"
                        title="Cover Colors & Font Only"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Optional Background & Theme Layer */}
              <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Background Theme Layer (Optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <Link href="/themes" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                      Explore Themes →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setBackgroundEnabled((b) => !b)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        backgroundEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-slate-600'
                      }`}
                    >
                      {backgroundEnabled ? 'BG ON' : 'BG OFF'}
                    </button>
                  </div>
                </div>

                <ThemePicker
                  themes={themes}
                  value={themeKey}
                  recommendedKeys={
                    KEYWORDS.find((k) => k.slug === keywordSlug)?.recommendedThemes || []
                  }
                  title="Theme Presets (60 Looks)"
                  compactQuickCount={5}
                  onChange={(nextKey) => {
                    setThemeKey(nextKey);
                    setCustomBgUrl('');
                    setDeckColors({});
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-stone-300 dark:border-white/15 cursor-pointer bg-stone-50 dark:bg-zinc-950/60 text-xs font-bold">
                    <UploadCloud className="w-4 h-4 text-rose-600" />
                    <span>{customBgUrl ? 'Replace Custom BG Image' : 'Upload Custom BG Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleInlineUpload(e.target.files?.[0] || null, 'bg')}
                    />
                  </label>

                  <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-stone-300 dark:border-white/15 cursor-pointer bg-stone-50 dark:bg-zinc-950/60 text-xs font-bold">
                    <UploadCloud className="w-4 h-4 text-indigo-600" />
                    <span>{brandLogoUrl ? 'Replace Brand Logo' : 'Upload Brand Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleInlineUpload(e.target.files?.[0] || null, 'logo')}
                    />
                  </label>
                </div>

                {(customBgUrl || activeTheme.slide_bg_url) && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Readability Scrim Over Background Image</span>
                      <span>{Math.round(scrimOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.75}
                      step={0.05}
                      value={scrimOpacity}
                      onChange={(e) => setScrimOpacity(Number(e.target.value))}
                      className="w-full accent-rose-600"
                    />
                  </div>
                )}
              </div>

              {/* Optional Brand Chrome */}
              <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Branding Chrome &amp; Colors (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setBrandingEnabled((b) => !b)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      brandingEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-slate-600'
                    }`}
                  >
                    {brandingEnabled ? 'Branding ON' : 'Branding OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={brandHandle}
                    onChange={(e) => setBrandHandle(e.target.value)}
                    placeholder="@handle"
                    className="sm:col-span-2 px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  />
                  <select
                    value={polarity}
                    onChange={(e) => setPolarity(e.target.value as ThemePolarity)}
                    className="px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                  >
                    <option value="auto">Auto Mode</option>
                    <option value="light">Force Light</option>
                    <option value="dark">Force Dark</option>
                  </select>
                </div>

                <PaletteSwatchEditor
                  basePalette={activeTheme.palette}
                  overrides={deckColors}
                  onChange={setDeckColors}
                  mode="panel"
                  showPresets
                  title="All Palette Colors & Presets (Applies to Whole PPT, Cover & Infographic)"
                />
              </div>
            </div>
          )}

          {/* TAB 4: JSON Import/Export */}
          {editorTab === 'json' && (
            <div className="glass-panel p-5 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Structured Input JSON (Compatible with Python CLI --data)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const parsed = JSON.parse(jsonText) as StudioPayload;
                      setPayload(parsed);
                      if (parsed.slides?.length) {
                        const total = (coverMode !== 'none' ? 1 : 0) + parsed.slides.length + 1;
                        setSlideCount(Math.max(10, Math.min(20, total)));
                      }
                      setJsonError(null);
                      setBanner({ type: 'ok', msg: 'Applied custom JSON payload to template.' });
                    } catch (err) {
                      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white"
                >
                  Apply JSON
                </button>
              </div>
              {jsonError && <p className="text-xs text-rose-600 font-medium">{jsonError}</p>}
              <textarea
                rows={16}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="w-full p-3 rounded-xl font-mono text-[11px] bg-slate-900 text-slate-100 border border-white/10 leading-relaxed"
              />
            </div>
          )}

          {/* TAB 5: Saved DB Projects */}
          {editorTab === 'saved' && (
            <div className="glass-panel p-5 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saved Projects in Supabase ({savedProjects.length})
                </span>
                <button
                  type="button"
                  onClick={loadWorkspaceData}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Refresh
                </button>
              </div>
              {savedProjects.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No saved projects yet. Click &ldquo;Save Project&rdquo; above to persist your deck or infographic to Supabase.
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {savedProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-3 rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950/60 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {proj.title}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span className="uppercase font-bold text-rose-600 dark:text-pink-400">
                            {proj.kind}
                          </span>
                          <span>{proj.keyword_slug}</span>
                          <span>{proj.aspect_ratio}</span>
                          <span>{proj.slide_count} slides</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedProject(proj)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-pink-600"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteGeneratedProject(proj.id);
                            loadWorkspaceData();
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

        {/* RIGHT COLUMN: Live Interactive Preview & Multi-Format Export */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            mobileView === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200">
                  {kind === 'ppt' ? `Slide ${safeSlideIdx + 1} / ${svgs.length}` : kind.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {aspect.width}×{aspect.height} ({aspect.ratioText})
                </span>
              </div>

              {svgs.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveSlideIdx((i) => (i > 0 ? i - 1 : svgs.length - 1))}
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlideIdx((i) => (i < svgs.length - 1 ? i + 1 : 0))}
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Canvas Stage */}
            <div className="p-3 sm:p-4 rounded-2xl bg-stone-100 dark:bg-zinc-950 flex items-center justify-center">
              <div
                className={
                  aspect.orientation === 'landscape'
                    ? 'w-full'
                    : aspect.key === '9:16'
                    ? 'w-full max-w-[300px]'
                    : 'w-full max-w-[400px]'
                }
              >
                {svgs[safeSlideIdx] && <SvgCanvas svg={svgs[safeSlideIdx]} aspect={aspect} />}
              </div>
            </div>

            {/* Slide Strip */}
            {svgs.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {svgs.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0 border transition-all ${
                      idx === safeSlideIdx
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500'
                        : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10'
                    }`}
                  >
                    {idx === 0 && coverMode !== 'none'
                      ? 'Cover'
                      : idx === svgs.length - 1
                      ? 'End'
                      : idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Multi-Format Export Card */}
          <div className="glass-panel p-4 sm:p-5 rounded-3xl space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                Export Generated {kind === 'ppt' ? 'Presentation' : kind === 'infographic' ? 'Infographic' : 'Cover'}
              </h2>
              <span className="text-[11px] text-slate-500">PPTX · PDF · PNG · JPG · SVG · HTML · JSON · ZIP</span>
            </div>
            <ExportMenu
              svgs={svgs}
              payload={payload}
              aspect={aspect}
              fileBaseName={`${keywordSlug}_${payload.topic.slice(0, 30)}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-slate-500">Loading Template Studio...</div>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
