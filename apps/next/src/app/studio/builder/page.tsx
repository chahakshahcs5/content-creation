'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useDraggable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  LayoutGrid,
  Loader2,
  Plus,
  Redo2,
  Save,
  Search,
  Send,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_REGISTRY,
  DECK_RECIPES,
  LOOK_VARIANTS,
  SLIDE_PRESETS,
  bindDataToDoc,
  buildSampleBindingData,
  createBlockNode,
  extractDataSlots,
  getBlockSpec,
  renderBlockDeckSvgs,
  renderBlockPreviewSvg,
  renderBlockSlideSvgWithLayout,
  shuffleSlideVariants,
} from '@/lib/studio/blocks';
import { BUILTIN_THEMES, KEYWORDS, buildTopicPayload } from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import { resolveThemeTokens } from '@/lib/studio/themes';
import {
  fetchBlockTemplate,
  fetchStudioThemes,
  saveBlockTemplate,
  sendStudioExportToPost,
  updateBlockTemplate,
  uploadStudioAsset,
} from '@/lib/studio/api';
import { generateExportBlob } from '@/lib/studio/exporter';
import { AspectRatioPicker } from '@/components/studio/pickers/AspectRatioPicker';
import { ThemePicker } from '@/components/studio/pickers/ThemePicker';
import { ExportMenu } from '@/components/studio/ExportMenu';
import { useConfirm } from '@/components/ui/ConfirmModal';
import { InteractiveSlideCanvas } from '@/components/studio/builder/InteractiveSlideCanvas';
import {
  BlockInspector,
  type InspectorTab,
} from '@/components/studio/builder/BlockInspector';
import type {
  BlockCategoryId,
  BlockNode,
  BlockSlideDoc,
  BlockTemplateDoc,
  BlockType,
  SlideRow,
} from '@/types/blocks';
import type { AspectSpec, BrandThemeRecord } from '@/types/studio';

const DRAFT_KEY = 'content-studio-builder-draft-v2';

function makeUid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

// Draggable palette block card
const PaletteBlockCard: React.FC<{
  type: BlockType;
  name: string;
  shortDesc: string;
  variantCount: number;
  previewSvg: string;
  onQuickAdd: () => void;
}> = ({ type, name, shortDesc, variantCount, previewSvg, onQuickAdd }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { kind: 'palette', blockType: type },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onDoubleClick={onQuickAdd}
      title={`${shortDesc} — Drag onto canvas or click + to add`}
      className={`group rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 overflow-hidden cursor-grab active:cursor-grabbing hover:border-rose-400 transition-all ${
        isDragging ? 'opacity-40 scale-95' : ''
      }`}
    >
      <div
        className="w-full h-16 bg-stone-50 dark:bg-zinc-900 [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
        dangerouslySetInnerHTML={{ __html: previewSvg }}
      />
      <div className="p-1.5 flex items-center justify-between gap-1">
        <div className="min-w-0">
          <div className="text-[10px] font-bold text-slate-800 dark:text-zinc-100 truncate">
            {name}
          </div>
          <div className="text-[9px] text-slate-400 font-semibold">
            {variantCount} variants
          </div>
        </div>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd();
          }}
          className="p-1 rounded-md bg-stone-100 dark:bg-zinc-800 hover:bg-rose-600 hover:text-white text-slate-600 dark:text-zinc-300 shrink-0"
          title="Add to slide"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

// Sortable slide thumbnail in bottom filmstrip
const SortableSlideThumb: React.FC<{
  slide: BlockSlideDoc;
  index: number;
  active: boolean;
  rhythmWarn: boolean;
  svg: string;
  aspect: AspectSpec;
  onSelect: () => void;
}> = ({ slide, index, active, rhythmWarn, svg, aspect, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: slide.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const isWide = aspect.orientation === 'landscape';
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onSelect}
      className={`relative shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
        isWide ? 'w-28' : 'w-16'
      } ${
        active
          ? 'border-rose-500 ring-2 ring-rose-500/25 scale-105'
          : 'border-stone-200 dark:border-white/15 hover:border-slate-400'
      } ${isDragging ? 'opacity-40' : ''}`}
    >
      <div
        style={{ aspectRatio: `${aspect.width} / ${aspect.height}` }}
        className="w-full [&>svg]:w-full [&>svg]:h-full [&>svg]:block bg-stone-100 dark:bg-zinc-900"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className="absolute bottom-0 inset-x-0 px-1.5 py-0.5 bg-black/70 text-white text-[9px] font-bold flex items-center justify-between">
        <span>{index + 1}</span>
        <span className="truncate opacity-80">{slide.role === 'cover' ? 'Cover' : slide.role === 'closing' ? 'End' : ''}</span>
      </div>
      {rhythmWarn && (
        <span
          title="3+ consecutive slides share similar backdrop — try an inverted quote or accent-flood stat slide!"
          className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white"
        />
      )}
    </div>
  );
};

function BlockBuilderWorkspace() {
  const router = useRouter();
  const confirmDialog = useConfirm();
  const searchParams = useSearchParams();
  const editIdParam = searchParams.get('id');
  const recipeParam = searchParams.get('recipe');

  const [doc, setDoc] = useState<BlockTemplateDoc>(() => {
    const rec = recipeParam ? DECK_RECIPES.find((r) => r.id === recipeParam) : null;
    return (rec || DECK_RECIPES[0]).build();
  });
  const [templateId, setTemplateId] = useState<string | null>(editIdParam);
  const [templateMeta, setTemplateMeta] = useState({
    name: 'Editorial Story Deck',
    description: 'Composable multi-block presentation with dynamic variants & theme-adaptive colors.',
    keywordSlug: 'explainer',
    tags: 'blocks, editorial, charts',
  });

  // History stacks (50 steps)
  const [past, setPast] = useState<BlockTemplateDoc[]>([]);
  const [future, setFuture] = useState<BlockTemplateDoc[]>([]);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'blocks' | 'starters'>('blocks');
  const [blockCat, setBlockCat] = useState<BlockCategoryId>('charts');
  const [blockSearch, setBlockSearch] = useState('');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('block');

  const [themes, setThemes] = useState<BrandThemeRecord[]>(BUILTIN_THEMES);
  const [themeKey, setThemeKey] = useState('warm-parchment');
  const [aspect, setAspect] = useState<AspectSpec>(() => resolveAspectSpec('4:5'));
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [showThemeDrawer, setShowThemeDrawer] = useState(false);
  const [showExportDrawer, setShowExportDrawer] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [draftAltText, setDraftAltText] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [testKeyword, setTestKeyword] = useState<string>('');
  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const loadedRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  // Load themes & existing template / localStorage draft
  useEffect(() => {
    fetchStudioThemes()
      .then((list) => {
        if (list.length > 0) setThemes(list);
      })
      .catch(() => {});

    if (editIdParam) {
      fetchBlockTemplate(editIdParam)
        .then((tpl) => {
          setTemplateId(tpl.id || null);
          setDoc(tpl.block_schema);
          setTemplateMeta({
            name: tpl.name,
            description: tpl.description || '',
            keywordSlug: tpl.keyword_slug || 'explainer',
            tags: (tpl.tags || []).join(', '),
          });
          setAspect(resolveAspectSpec(tpl.block_schema.defaultAspect || '4:5'));
          if (tpl.recommended_themes?.[0]) setThemeKey(tpl.recommended_themes[0]);
          setActiveSlideIdx(0);
          setBanner({ type: 'ok', msg: `Loaded "${tpl.name}" for editing.` });
        })
        .catch(() => {
          setBanner({ type: 'err', msg: 'Could not load template for editing.' });
        });
      loadedRef.current = true;
      return;
    }

    if (!loadedRef.current && !recipeParam) {
      try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.doc?.schemaVersion === 2 && parsed.doc.slides?.length) {
            setDoc(parsed.doc);
            if (parsed.meta) setTemplateMeta(parsed.meta);
          }
        }
      } catch {
        // ignore bad draft
      }
    }
    loadedRef.current = true;
  }, [editIdParam, recipeParam]);

  // Autosave draft locally
  useEffect(() => {
    if (!loadedRef.current || templateId) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ doc, meta: templateMeta }));
    } catch {
      // ignore quota errors
    }
  }, [doc, templateMeta, templateId]);

  const commitDoc = useCallback((updater: (prev: BlockTemplateDoc) => BlockTemplateDoc) => {
    setDoc((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-49), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const prev = p[p.length - 1];
      setFuture((f) => [doc, ...f.slice(0, 49)]);
      setDoc(prev);
      return p.slice(0, -1);
    });
  }, [doc]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-49), doc]);
      setDoc(next);
      return f.slice(1);
    });
  }, [doc]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.brand_key === themeKey) || themes[0] || BUILTIN_THEMES[0],
    [themes, themeKey]
  );

  const tokens = useMemo(
    () =>
      resolveThemeTokens({
        theme: activeTheme,
        hasCustomBgImage: Boolean(activeTheme.slide_bg_url),
        backgroundEnabled: true,
      }),
    [activeTheme]
  );

  // Optional live test data binding
  const previewDoc = useMemo(() => {
    if (!testKeyword) return doc;
    return bindDataToDoc(doc, buildSampleBindingData(testKeyword));
  }, [doc, testKeyword]);

  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, previewDoc.slides.length - 1));
  const activeSlide = previewDoc.slides[safeSlideIdx] || previewDoc.slides[0];
  const rawActiveSlide = doc.slides[safeSlideIdx] || doc.slides[0];

  const branding = useMemo(
    () => ({
      brandingEnabled: true,
      backgroundEnabled: true,
      brandHandle: activeTheme.handle || '@an.indian.lens',
      brandName: activeTheme.brand_name || 'Content Studio',
      brandLogoUrl: activeTheme.logo_url || null,
      polarity: activeTheme.polarity,
    }),
    [activeTheme]
  );

  const coverPayload = useMemo(
    () =>
      buildTopicPayload({
        keywordSlug: templateMeta.keywordSlug,
        topic: templateMeta.name || 'Template Preview',
        slideCount: doc.slides.length,
        includeCover: true,
      }),
    [templateMeta.keywordSlug, templateMeta.name, doc.slides.length]
  );

  const { svg: activeSvg, layout: activeLayout, slideTokens: activeSlideTokens } = useMemo(
    () =>
      renderBlockSlideSvgWithLayout({
        slide: activeSlide,
        aspect,
        tokens,
        branding,
        slideNum: safeSlideIdx + 1,
        totalSlides: previewDoc.slides.length,
        sectionLabel: (templateMeta.name || 'STUDIO').toUpperCase().slice(0, 34),
        bgDataUri: activeTheme.slide_bg_url || null,
        coverPayload,
        showSafeZone,
      }),
    [activeSlide, aspect, tokens, branding, safeSlideIdx, previewDoc.slides.length, templateMeta.name, activeTheme.slide_bg_url, coverPayload, showSafeZone]
  );

  const thumbSvgs = useMemo(
    () =>
      renderBlockDeckSvgs({
        doc: previewDoc,
        aspect,
        tokens,
        branding,
        sectionLabel: (templateMeta.name || 'STUDIO').toUpperCase().slice(0, 34),
        bgDataUri: activeTheme.slide_bg_url || null,
        coverPayload,
      }),
    [previewDoc, aspect, tokens, branding, templateMeta.name, activeTheme.slide_bg_url, coverPayload]
  );

  const selectedBlock = useMemo(() => {
    if (!selectedBlockId || !rawActiveSlide) return null;
    for (const r of rawActiveSlide.rows) {
      const hit = r.blocks.find((b) => b.id === selectedBlockId);
      if (hit) return hit;
    }
    return null;
  }, [rawActiveSlide, selectedBlockId]);

  const updateActiveSlide = useCallback(
    (updater: (s: BlockSlideDoc) => BlockSlideDoc) => {
      commitDoc((prev) => ({
        ...prev,
        slides: prev.slides.map((s, i) => (i === safeSlideIdx ? updater(s) : s)),
      }));
    },
    [commitDoc, safeSlideIdx]
  );

  const updateBlock = useCallback(
    (blockId: string, updater: (b: BlockNode) => BlockNode) => {
      updateActiveSlide((s) => ({
        ...s,
        rows: s.rows.map((r) => ({
          ...r,
          blocks: r.blocks.map((b) => (b.id === blockId ? updater(b) : b)),
        })),
      }));
    },
    [updateActiveSlide]
  );

  const deleteBlock = useCallback(
    (blockId: string) => {
      updateActiveSlide((s) => ({
        ...s,
        rows: s.rows
          .map((r) => ({ ...r, blocks: r.blocks.filter((b) => b.id !== blockId) }))
          .filter((r) => r.blocks.length > 0),
      }));
      if (selectedBlockId === blockId) setSelectedBlockId(null);
    },
    [updateActiveSlide, selectedBlockId]
  );

  const duplicateBlock = useCallback(
    (blockId: string) => {
      const newId = makeUid('b');
      updateActiveSlide((s) => {
        const rows: SlideRow[] = [];
        for (const r of s.rows) {
          rows.push(r);
          const found = r.blocks.find((b) => b.id === blockId);
          if (found) {
            rows.push({
              id: makeUid('r'),
              heightWeight: r.heightWeight,
              blocks: [{ ...JSON.parse(JSON.stringify(found)), id: newId, span: 12 }],
            });
          }
        }
        return { ...s, rows };
      });
      setSelectedBlockId(newId);
    },
    [updateActiveSlide]
  );

  const cycleVariant = useCallback(
    (blockId: string) => {
      updateBlock(blockId, (b) => {
        const spec = getBlockSpec(b.type);
        const idx = spec.variants.findIndex((v) => v.key === b.variant);
        const next = spec.variants[(idx + 1) % spec.variants.length];
        return { ...b, variant: next.key };
      });
    },
    [updateBlock]
  );

  const cycleLook = useCallback(
    (blockId: string) => {
      updateBlock(blockId, (b) => {
        const idx = LOOK_VARIANTS.findIndex((l) => l.key === b.lookVariant);
        const next = LOOK_VARIANTS[(idx + 1) % LOOK_VARIANTS.length];
        return { ...b, lookVariant: next.key };
      });
    },
    [updateBlock]
  );

  const moveBlockRow = useCallback(
    (blockId: string, dir: -1 | 1) => {
      updateActiveSlide((s) => {
        const rIdx = s.rows.findIndex((r) => r.blocks.some((b) => b.id === blockId));
        if (rIdx < 0) return s;
        const targetIdx = rIdx + dir;
        if (targetIdx < 0 || targetIdx >= s.rows.length) return s;
        const rows = [...s.rows];
        const tmp = rows[rIdx];
        rows[rIdx] = rows[targetIdx];
        rows[targetIdx] = tmp;
        return { ...s, rows };
      });
    },
    [updateActiveSlide]
  );

  const quickAddBlock = useCallback(
    (type: BlockType) => {
      const spec = getBlockSpec(type);
      const node = createBlockNode(type, { span: 12 });
      updateActiveSlide((s) => ({
        ...s,
        coverStyleOverride: s.role === 'cover' ? 'blocks' : s.coverStyleOverride,
        rows: [
          ...s.rows,
          { id: makeUid('r'), heightWeight: spec.defaultHeightWeight, blocks: [node] },
        ],
      }));
      setSelectedBlockId(node.id);
      setInspectorTab('block');
    },
    [updateActiveSlide]
  );

  const handleResizeSplit = useCallback(
    (rowId: string, leftId: string, rightId: string, nextLeftSpan: number) => {
      setDoc((prev) => ({
        ...prev,
        slides: prev.slides.map((s, si) => {
          if (si !== safeSlideIdx) return s;
          return {
            ...s,
            rows: s.rows.map((r) => {
              if (r.id !== rowId) return r;
              const lB = r.blocks.find((b) => b.id === leftId);
              const rB = r.blocks.find((b) => b.id === rightId);
              if (!lB || !rB) return r;
              const total = lB.span + rB.span;
              const clamped = Math.max(2, Math.min(total - 2, nextLeftSpan));
              return {
                ...r,
                blocks: r.blocks.map((b) =>
                  b.id === leftId
                    ? { ...b, span: clamped }
                    : b.id === rightId
                    ? { ...b, span: total - clamped }
                    : b
                ),
              };
            }),
          };
        }),
      }));
    },
    [safeSlideIdx]
  );

  const handleResizeRowWeights = useCallback(
    (topRowId: string, botRowId: string, delta: number) => {
      setDoc((prev) => ({
        ...prev,
        slides: prev.slides.map((s, si) => {
          if (si !== safeSlideIdx) return s;
          return {
            ...s,
            rows: s.rows.map((r) => {
              if (r.id === topRowId) {
                return { ...r, heightWeight: Math.max(0.35, Math.min(8, Number((r.heightWeight + delta).toFixed(2)))) };
              }
              if (r.id === botRowId) {
                return { ...r, heightWeight: Math.max(0.35, Math.min(8, Number((r.heightWeight - delta).toFixed(2)))) };
              }
              return r;
            }),
          };
        }),
      }));
    },
    [safeSlideIdx]
  );

  // Unified DnD handler for block palette & canvas reordering + slide sorting
  const handleDragStart = (ev: DragStartEvent) => {
    const data = ev.active.data.current;
    if (data?.kind === 'palette') {
      setActiveDragLabel(getBlockSpec(data.blockType).name);
    } else if (data?.kind === 'canvas-block') {
      const b = rawActiveSlide.rows.flatMap((r) => r.blocks).find((x) => x.id === data.blockId);
      setActiveDragLabel(b ? getBlockSpec(b.type).name : 'Block');
    }
  };

  const handleDragEnd = (ev: DragEndEvent) => {
    setActiveDragLabel(null);
    const { active, over } = ev;
    if (!over) return;

    const aData = active.data.current;
    const oData = over.data.current;

    // Slide filmstrip reorder
    if (!aData?.kind && active.id !== over.id) {
      const oldIdx = doc.slides.findIndex((s) => s.id === active.id);
      const newIdx = doc.slides.findIndex((s) => s.id === over.id);
      if (oldIdx >= 0 && newIdx >= 0) {
        commitDoc((prev) => ({
          ...prev,
          slides: arrayMove(prev.slides, oldIdx, newIdx),
        }));
        setActiveSlideIdx(newIdx);
      }
      return;
    }

    if (!oData?.target) return;

    let movingBlock: BlockNode | null = null;
    if (aData?.kind === 'palette') {
      movingBlock = createBlockNode(aData.blockType as BlockType, { span: 12 });
    } else if (aData?.kind === 'canvas-block') {
      for (const r of rawActiveSlide.rows) {
        const hit = r.blocks.find((b) => b.id === aData.blockId);
        if (hit) {
          movingBlock = hit;
          break;
        }
      }
    }
    if (!movingBlock) return;
    if (oData.blockId && oData.blockId === movingBlock.id) return;

    const placed = movingBlock;
    updateActiveSlide((s) => {
      // Remove source block if dragged from canvas
      let rows = s.rows
        .map((r) => ({ ...r, blocks: r.blocks.filter((b) => b.id !== placed.id) }))
        .filter((r) => r.blocks.length > 0);

      const spec = getBlockSpec(placed.type);
      if (oData.target === 'empty') {
        rows = [{ id: makeUid('r'), heightWeight: spec.defaultHeightWeight, blocks: [{ ...placed, span: 12 }] }];
      } else if (oData.target === 'row-before' || oData.target === 'row-after') {
        const idx = rows.findIndex((r) => r.id === oData.rowId);
        const newRow: SlideRow = {
          id: makeUid('r'),
          heightWeight: spec.defaultHeightWeight,
          blocks: [{ ...placed, span: 12 }],
        };
        if (idx < 0) rows.push(newRow);
        else rows.splice(oData.target === 'row-before' ? idx : idx + 1, 0, newRow);
      } else if (oData.target === 'block-left' || oData.target === 'block-right') {
        rows = rows.map((r) => {
          if (r.id !== oData.rowId) return r;
          const bi = r.blocks.findIndex((b) => b.id === oData.blockId);
          if (bi < 0) return r;
          const nextBlocks = [...r.blocks];
          const insertIdx = oData.target === 'block-left' ? bi : bi + 1;
          nextBlocks.splice(insertIdx, 0, { ...placed, span: 6 });
          const even = Math.max(2, Math.floor(12 / nextBlocks.length));
          return {
            ...r,
            blocks: nextBlocks.map((b, i) => ({
              ...b,
              span: i === nextBlocks.length - 1 ? Math.max(2, 12 - even * (nextBlocks.length - 1)) : even,
            })),
          };
        });
      }
      return { ...s, rows };
    });
    setSelectedBlockId(placed.id);
    setInspectorTab('block');
  };

  const handleSaveTemplate = async () => {
    try {
      setSaving(true);
      setBanner(null);
      const kw = KEYWORDS.find((k) => k.slug === templateMeta.keywordSlug) || KEYWORDS[0];
      const finalDoc: BlockTemplateDoc = {
        ...doc,
        title: templateMeta.name.trim() || 'Untitled Block Template',
        description: templateMeta.description.trim(),
        defaultAspect: aspect.key === 'custom' ? aspect.ratioText : aspect.key,
        recommendedThemes: Array.from(new Set([themeKey, ...(doc.recommendedThemes || [])])).slice(0, 4),
        dataSlots: extractDataSlots(doc),
      };
      const tags = templateMeta.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      if (templateId) {
        await updateBlockTemplate(templateId, {
          name: finalDoc.title,
          description: finalDoc.description,
          keyword_slug: kw.slug,
          keyword_name: kw.name,
          category_slug: kw.categorySlug,
          category_name: kw.categoryName,
          tags,
          recommended_themes: finalDoc.recommendedThemes,
          block_schema: finalDoc,
        });
        setBanner({ type: 'ok', msg: `Updated "${finalDoc.title}" in Supabase!` });
      } else {
        const saved = await saveBlockTemplate({
          name: finalDoc.title,
          description: finalDoc.description,
          keyword_slug: kw.slug,
          keyword_name: kw.name,
          category_slug: kw.categorySlug,
          category_name: kw.categoryName,
          kind: finalDoc.kind,
          tags,
          recommended_themes: finalDoc.recommendedThemes,
          block_schema: finalDoc,
        });
        setTemplateId(saved.id || null);
        window.localStorage.removeItem(DRAFT_KEY);
        setBanner({ type: 'ok', msg: `Saved "${finalDoc.title}" to your Template Library!` });
      }
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleDraftPost = async (action: 'draft' | 'process') => {
    try {
      setDrafting(true);
      setBanner(null);
      const exportFormat = doc.kind === 'ppt' ? 'pptx' : 'png';
      const titleBase = templateMeta.name.trim() || doc.title || 'Studio Draft';
      const { blob, fileName, mimeType } = await generateExportBlob({
        svgs: thumbSvgs,
        payload: coverPayload,
        aspect,
        format: exportFormat,
        fileBaseName: `${templateMeta.keywordSlug}_${titleBase.slice(0, 28)}`,
      });
      const uploaded = await uploadStudioAsset(blob, fileName, 'originals');
      const tags = draftHashtags
        .split(/[\s,]+/)
        .map((t) => t.replace(/^#+/, '').trim())
        .filter(Boolean);
      const res = await sendStudioExportToPost({
        storagePath: uploaded.storagePath,
        fileName,
        mimeType,
        caption: draftCaption.trim() || titleBase,
        hashtags: tags,
        sources: [],
        altText: draftAltText.trim() || titleBase,
        action,
      });
      setShowDraftModal(false);
      if (res.warning) {
        setBanner({ type: 'ok', msg: `${res.warning} (no template saved)` });
      } else {
        setBanner({
          type: 'ok',
          msg: action === 'draft'
            ? 'Post drafted directly in /posts (no template saved)!'
            : 'Post created & slides extracted in /posts (no template saved)!',
        });
        setTimeout(() => router.push('/posts'), 1000);
      }
    } catch (err) {
      setBanner({ type: 'err', msg: err instanceof Error ? err.message : 'Failed creating draft post' });
    } finally {
      setDrafting(false);
    }
  };

  const filteredBlocks = useMemo(() => {
    const q = blockSearch.trim().toLowerCase();
    return BLOCK_REGISTRY.filter((spec) => {
      if (q) {
        return (
          spec.name.toLowerCase().includes(q) ||
          spec.shortDesc.toLowerCase().includes(q) ||
          spec.tags.some((t) => t.includes(q))
        );
      }
      return spec.category === blockCat;
    });
  }, [blockCat, blockSearch]);

  // Rhythm check: flag 3+ consecutive slides with same backdrop mode
  const rhythmWarnIdx = useMemo(() => {
    const set = new Set<number>();
    for (let i = 2; i < doc.slides.length; i++) {
      const m0 = doc.slides[i - 2].backdrop?.mode || 'inherit';
      const m1 = doc.slides[i - 1].backdrop?.mode || 'inherit';
      const m2 = doc.slides[i].backdrop?.mode || 'inherit';
      if (m0 === m1 && m1 === m2) set.add(i);
    }
    return set;
  }, [doc.slides]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col -mx-4 sm:-mx-6 lg:-mx-8 -mt-6 min-h-[calc(100dvh-4rem)] bg-stone-100 dark:bg-zinc-950">
        {/* Top Builder Toolbar */}
        <div className="h-14 px-3 sm:px-5 border-b border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/templates"
              className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300"
              title="Back to Templates"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <input
              type="text"
              value={templateMeta.name}
              onChange={(e) => setTemplateMeta((m) => ({ ...m, name: e.target.value }))}
              className="w-40 sm:w-56 px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
            />
            <span className="hidden md:inline px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300 uppercase">
              {doc.kind} · {doc.slides.length} {doc.slides.length === 1 ? 'slide' : 'slides'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button type="button" disabled={past.length === 0} onClick={handleUndo} title="Undo (Ctrl+Z)" className="p-2 rounded-lg border border-stone-200 dark:border-white/10 disabled:opacity-35">
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" disabled={future.length === 0} onClick={handleRedo} title="Redo (Ctrl+Y)" className="p-2 rounded-lg border border-stone-200 dark:border-white/10 disabled:opacity-35">
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateActiveSlide(shuffleSlideVariants)}
              title="Shuffle presentation & color variants on this slide"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 hover:bg-stone-50"
            >
              <Shuffle className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>
            <button
              type="button"
              onClick={() => setShowThemeDrawer((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
                showThemeDrawer ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Theme / Ratio</span>
            </button>
            <select
              value={testKeyword}
              onChange={(e) => setTestKeyword(e.target.value)}
              title="Preview dynamic data bindings with sample topic data"
              className="px-2 py-1.5 rounded-lg text-[11px] font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950"
            >
              <option value="">Specimen Data</option>
              {KEYWORDS.slice(0, 12).map((k) => (
                <option key={k.slug} value={k.slug}>
                  Test: {k.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              title="Toggle Instagram watermark safe zone"
              className={`p-2 rounded-lg border ${
                showSafeZone ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-pink-500/15 dark:text-pink-300' : 'border-stone-200 dark:border-white/10'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowExportDrawer((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftCaption((c) => c || templateMeta.name || '');
                setShowDraftModal(true);
              }}
              title="Draft a post directly in /posts without saving a template"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Draft Post</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{templateId ? 'Update' : 'Save Template'}</span>
            </button>
          </div>
        </div>

        {/* Optional pop-down Theme / Ratio / Export bars */}
        {showThemeDrawer && (
          <div className="p-4 border-b border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 grid grid-cols-1 lg:grid-cols-2 gap-4 shrink-0">
            <AspectRatioPicker value={aspect} onChange={setAspect} compact />
            <ThemePicker themes={themes} value={themeKey} onChange={setThemeKey} title="Test Live Theme Atmosphere" compactQuickCount={6} />
          </div>
        )}
        {showExportDrawer && (
          <div className="p-3 border-b border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 max-w-md ml-auto mr-4 rounded-b-2xl shadow-lg shrink-0">
            <ExportMenu svgs={thumbSvgs} payload={coverPayload} aspect={aspect} fileBaseName={templateMeta.name || 'block_template'} compact />
          </div>
        )}
        {banner && (
          <div
            className={`px-4 py-2 text-xs font-bold flex items-center gap-2 border-b ${
              banner.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/10 dark:text-rose-300'
            }`}
          >
            {banner.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{banner.msg}</span>
            <button type="button" onClick={() => setBanner(null)} className="ml-auto opacity-70 hover:opacity-100">×</button>
          </div>
        )}

        {/* Main 3-Pane Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[272px_1fr_308px] min-h-0">
          {/* LEFT RAIL: Block Library & Starter Presets */}
          <aside className="flex flex-col border-r border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900/90 max-h-[calc(100dvh-7.5rem)] overflow-hidden">
            <div className="grid grid-cols-2 gap-1 p-2 border-b border-stone-200 dark:border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setLeftTab('blocks')}
                className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                  leftTab === 'blocks' ? 'bg-slate-900 text-white dark:bg-pink-600' : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Blocks ({BLOCK_REGISTRY.length})
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('starters')}
                className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                  leftTab === 'starters' ? 'bg-slate-900 text-white dark:bg-pink-600' : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Starters
              </button>
            </div>

            {leftTab === 'blocks' ? (
              <>
                <div className="p-2 space-y-2 border-b border-stone-200/80 dark:border-white/5 shrink-0">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={blockSearch}
                      onChange={(e) => setBlockSearch(e.target.value)}
                      placeholder={`Search ${BLOCK_REGISTRY.length} blocks...`}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-lg text-[11px] bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                    />
                  </div>
                  {!blockSearch && (
                    <div className="flex flex-wrap gap-1">
                      {BLOCK_CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setBlockCat(c.id)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            blockCat === c.id
                              ? 'bg-rose-600 text-white border-rose-600 dark:bg-pink-600'
                              : 'bg-white dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-stone-200 dark:border-white/10'
                          }`}
                        >
                          {c.shortLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-2 grid grid-cols-2 gap-2 content-start">
                  {filteredBlocks.map((spec) => {
                    const thumb = renderBlockPreviewSvg(spec.type, tokens, { width: 220, height: 126 });
                    return (
                      <PaletteBlockCard
                        key={spec.type}
                        type={spec.type}
                        name={spec.name}
                        shortDesc={spec.shortDesc}
                        variantCount={spec.variants.length}
                        previewSvg={thumb}
                        onQuickAdd={() => quickAddBlock(spec.type)}
                      />
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Load Deck Recipe (Replaces Deck)
                  </span>
                  {DECK_RECIPES.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={async () => {
                        const ok = await confirmDialog({
                          title: 'Replace current slides?',
                          message: `Load "${rec.name}" and replace the slides currently on your canvas?`,
                          confirmLabel: 'Replace Slides',
                          tone: 'warning',
                        });
                        if (!ok) return;
                        const nextDoc = rec.build();
                        commitDoc(() => nextDoc);
                        setTemplateMeta((m) => ({ ...m, name: rec.name.replace(/\s*\(.*\)/, ''), description: rec.description }));
                        setAspect(resolveAspectSpec(rec.aspect));
                        setActiveSlideIdx(0);
                        setSelectedBlockId(null);
                      }}
                      className="w-full p-2.5 rounded-xl text-left border border-stone-200 dark:border-white/10 hover:border-rose-400 bg-stone-50/70 dark:bg-zinc-950/60 space-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{rec.name}</span>
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">{rec.badge}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-snug">{rec.description}</p>
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Insert Starter Slide
                  </span>
                  {SLIDE_PRESETS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      disabled={doc.slides.length >= 20}
                      onClick={() => {
                        const newSlide = sp.build();
                        commitDoc((prev) => ({
                          ...prev,
                          slides: [...prev.slides, newSlide],
                        }));
                        setActiveSlideIdx(doc.slides.length);
                        setSelectedBlockId(null);
                      }}
                      className="w-full px-2.5 py-2 rounded-xl text-left border border-stone-200 dark:border-white/10 hover:border-indigo-400 bg-white dark:bg-zinc-950 flex items-center justify-between gap-2 disabled:opacity-40"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-slate-800 dark:text-zinc-100 truncate">{sp.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{sp.description}</div>
                      </div>
                      <Plus className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* CENTER STAGE: Interactive Canvas + Bottom Slide Filmstrip */}
          <main className="flex flex-col min-w-0 max-h-[calc(100dvh-7.5rem)] overflow-hidden">
            <div className="flex-1 overflow-auto p-6 sm:p-8 flex items-center justify-center">
              <div
                className={
                  aspect.orientation === 'landscape'
                    ? 'w-full max-w-3xl'
                    : aspect.key === '9:16'
                    ? 'w-full max-w-[330px]'
                    : 'w-full max-w-[440px]'
                }
              >
                <InteractiveSlideCanvas
                  slide={activeSlide}
                  svg={activeSvg}
                  layout={activeLayout}
                  aspect={aspect}
                  selectedBlockId={selectedBlockId}
                  onSelectBlock={(id) => {
                    setSelectedBlockId(id);
                    if (id) setInspectorTab('block');
                  }}
                  onCycleVariant={cycleVariant}
                  onCycleLook={cycleLook}
                  onDuplicateBlock={duplicateBlock}
                  onDeleteBlock={deleteBlock}
                  onMoveBlockRow={moveBlockRow}
                  onResizeSplit={handleResizeSplit}
                  onResizeRowWeights={handleResizeRowWeights}
                />
              </div>
            </div>

            {/* Bottom Sortable Slide Filmstrip */}
            <div className="border-t border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 px-3 py-2.5 flex items-center gap-3 overflow-x-auto shrink-0">
              <SortableContext
                items={doc.slides.map((s) => s.id)}
                strategy={horizontalListSortingStrategy}
              >
                <div className="flex items-center gap-2">
                  {doc.slides.map((sl, idx) => (
                    <SortableSlideThumb
                      key={sl.id}
                      slide={sl}
                      index={idx}
                      active={idx === safeSlideIdx}
                      rhythmWarn={rhythmWarnIdx.has(idx)}
                      svg={thumbSvgs[idx] || ''}
                      aspect={aspect}
                      onSelect={() => {
                        setActiveSlideIdx(idx);
                        setSelectedBlockId(null);
                      }}
                    />
                  ))}
                </div>
              </SortableContext>

              <div className="flex flex-col gap-1 shrink-0 pl-2 border-l border-stone-200 dark:border-white/10">
                <button
                  type="button"
                  disabled={doc.slides.length >= 20}
                  onClick={() => {
                    const nextSlide = SLIDE_PRESETS.find((p) => p.id === 'blank-slide')!.build();
                    commitDoc((prev) => ({ ...prev, slides: [...prev.slides, nextSlide] }));
                    setActiveSlideIdx(doc.slides.length);
                    setSelectedBlockId(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-900 text-white dark:bg-pink-600 disabled:opacity-40"
                >
                  <Plus className="w-3 h-3" /> Slide
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={doc.slides.length >= 20}
                    onClick={() => {
                      const copy: BlockSlideDoc = JSON.parse(JSON.stringify(rawActiveSlide));
                      copy.id = makeUid('sl');
                      copy.rows.forEach((r) => {
                        r.id = makeUid('r');
                        r.blocks.forEach((b) => {
                          b.id = makeUid('b');
                        });
                      });
                      commitDoc((prev) => {
                        const slides = [...prev.slides];
                        slides.splice(safeSlideIdx + 1, 0, copy);
                        return { ...prev, slides };
                      });
                      setActiveSlideIdx(safeSlideIdx + 1);
                    }}
                    title="Duplicate slide"
                    className="p-1 rounded-md border border-stone-200 dark:border-white/10 hover:bg-stone-100"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={doc.slides.length <= 1}
                    onClick={() => {
                      commitDoc((prev) => ({
                        ...prev,
                        slides: prev.slides.filter((_, i) => i !== safeSlideIdx),
                      }));
                      setActiveSlideIdx((i) => Math.max(0, i - 1));
                      setSelectedBlockId(null);
                    }}
                    title="Delete slide"
                    className="p-1 rounded-md border border-stone-200 dark:border-white/10 text-rose-600 hover:bg-rose-50 disabled:opacity-35"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </main>

          {/* RIGHT INSPECTOR */}
          <aside className="max-h-[calc(100dvh-7.5rem)] overflow-hidden">
            <BlockInspector
              doc={doc}
              slide={rawActiveSlide}
              selectedBlock={selectedBlock}
              slideTokens={activeSlideTokens}
              activeTab={inspectorTab}
              onTabChange={setInspectorTab}
              templateMeta={templateMeta}
              onTemplateMetaChange={setTemplateMeta}
              onUpdateBlock={updateBlock}
              onDeleteBlock={deleteBlock}
              onUpdateSlide={updateActiveSlide}
              onUpdateDoc={commitDoc}
              onSave={handleSaveTemplate}
              saving={saving}
              isExisting={Boolean(templateId)}
            />
          </aside>
        </div>
      </div>

      {showDraftModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !drafting && setShowDraftModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-4"
          >
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Draft Post Directly
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Exports these {doc.slides.length} {doc.slides.length === 1 ? 'slide' : 'slides'} straight to your Posts queue — no need to save a template first.
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Caption
                </label>
                <textarea
                  rows={4}
                  value={draftCaption}
                  onChange={(e) => setDraftCaption(e.target.value)}
                  placeholder="Write your Instagram caption..."
                  className="mt-1 w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Hashtags (space or comma separated)
                </label>
                <input
                  type="text"
                  value={draftHashtags}
                  onChange={(e) => setDraftHashtags(e.target.value)}
                  placeholder="#DataStory #Explainer #Insights"
                  className="mt-1 w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Alt Text (optional)
                </label>
                <input
                  type="text"
                  value={draftAltText}
                  onChange={(e) => setDraftAltText(e.target.value)}
                  placeholder="Brief accessible description of the slides"
                  className="mt-1 w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-white/10"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-white/10">
              <button
                type="button"
                disabled={drafting}
                onClick={() => setShowDraftModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border border-stone-200 dark:border-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={drafting}
                onClick={() => handleDraftPost('draft')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200 disabled:opacity-50"
              >
                {drafting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Draft Only
              </button>
              <button
                type="button"
                disabled={drafting}
                onClick={() => handleDraftPost('process')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-emerald-700 dark:bg-emerald-600 disabled:opacity-50"
              >
                {drafting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Draft &amp; Extract Slides
              </button>
            </div>
          </div>
        </div>
      )}

      <DragOverlay>
        {activeDragLabel && (
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold shadow-2xl border border-white/20">
            + {activeDragLabel}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export default function BlockBuilderPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading Block Builder...</div>}>
      <BlockBuilderWorkspace />
    </Suspense>
  );
}
