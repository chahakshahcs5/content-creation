import type { BlockNode, BlockSlideDoc, BlockTemplateDoc, TemplateDataSlot } from '@/types/blocks';
import { getKeywordSpec } from '@/lib/studio/catalog';

export interface BindingInputData {
  topic?: string;
  eyebrow?: string;
  subtitle?: string;
  heroMetric?: { value: string; label: string; delta?: string };
  pillars?: Array<{ code?: string; title: string; body: string; tag?: string }>;
  steps?: Array<{ code?: string; title: string; body: string }>;
  bars?: Array<{ label: string; pct: number; display: string }>;
  leftColumn?: { heading: string; points: string[] };
  rightColumn?: { heading: string; points: string[] };
  sources?: string[];
  heroImage?: string;
  images?: string[];
  quote?: { quote: string; author: string; role?: string };
  takeaway?: string;
  cta?: string;
  handle?: string;
  tags?: string[];
}

export function buildSampleBindingData(keywordSlug?: string): BindingInputData {
  const kw = getKeywordSpec(keywordSlug || 'explainer');
  const s = kw.sampleData;
  return {
    topic: s.topic,
    eyebrow: kw.name.toUpperCase(),
    subtitle: s.cover.subtitle,
    heroMetric: { ...s.heroMetric, delta: kw.name.toUpperCase() },
    pillars: s.pillars.map((p) => ({ ...p })),
    steps: s.steps.map((st) => ({ ...st })),
    bars: s.bars.map((b) => ({ ...b })),
    leftColumn: { heading: s.leftColumn.heading, points: [...s.leftColumn.points] },
    rightColumn: { heading: s.rightColumn.heading, points: [...s.rightColumn.points] },
    sources: [...s.sources],
    quote: {
      quote: s.cover.subtitle,
      author: kw.categoryName,
      role: `${kw.name} Brief`,
    },
    takeaway: s.cover.subtitle,
    cta: `Save & share this ${kw.name} breakdown`,
    tags: [kw.name.toUpperCase(), kw.categoryName.toUpperCase(), 'DATA STORY'],
  };
}

export function applyBindingToBlock(block: BlockNode, input: BindingInputData): BlockNode {
  const slot = block.binding;
  if (!slot || slot === 'custom') return block;

  const nextData: Record<string, unknown> = { ...block.data };

  if ((slot === 'headline' || slot === 'topic') && block.type === 'headline') {
    if (input.topic) nextData.title = input.topic;
    if (input.eyebrow) nextData.eyebrow = input.eyebrow;
    if (input.subtitle) nextData.subtitle = input.subtitle;
  } else if (slot === 'subtitle') {
    if (input.subtitle) nextData.body = input.subtitle;
  } else if (slot === 'heroMetric' && input.heroMetric) {
    if (block.type === 'hero_stat') {
      nextData.value = input.heroMetric.value;
      nextData.label = input.heroMetric.label;
      if (input.heroMetric.delta) nextData.delta = input.heroMetric.delta;
    } else if (block.type === 'gauge_dial') {
      const m = String(input.heroMetric.value).match(/(\d+(?:\.\d+)?)/);
      if (m) nextData.value = Math.max(0, Math.min(100, parseFloat(m[1])));
      nextData.display = input.heroMetric.value;
      nextData.targetLabel = input.heroMetric.label;
    }
  } else if (slot === 'metrics' || slot === 'cover.metrics') {
    if (input.pillars?.length && block.type === 'kpi_strip') {
      nextData.items = input.pillars.slice(0, 4).map((p, i) => ({
        code: p.code || `0${i + 1}`,
        title: p.tag || p.title,
        body: p.title,
      }));
    }
  } else if (slot === 'bars' && input.bars?.length) {
    nextData.bars = input.bars.map((b) => ({ ...b }));
    if (block.type === 'metric_ticker') {
      nextData.items = input.bars.map((b) => ({ ...b }));
    }
  } else if (slot === 'pillars' && input.pillars?.length) {
    nextData.items = input.pillars.map((p, i) => ({
      code: p.code || `0${i + 1}`,
      title: p.title,
      body: p.body,
      tag: p.tag,
    }));
  } else if (slot === 'steps' && input.steps?.length) {
    nextData.items = input.steps.map((st, i) => ({
      code: st.code || `0${i + 1}`,
      title: st.title,
      body: st.body,
    }));
  } else if (slot === 'columns' && input.leftColumn && input.rightColumn) {
    nextData.leftColumn = { heading: input.leftColumn.heading, points: [...input.leftColumn.points] };
    nextData.rightColumn = { heading: input.rightColumn.heading, points: [...input.rightColumn.points] };
    if (block.type === 'myth_fact') {
      nextData.myth = input.leftColumn.points[0] || nextData.myth;
      nextData.fact = input.rightColumn.points[0] || nextData.fact;
    }
  } else if (slot === 'sources' && input.sources?.length) {
    nextData.sources = [...input.sources];
  } else if (slot === 'heroImage' && input.heroImage) {
    nextData.imageUrl = input.heroImage;
  } else if (slot === 'images' && input.images?.length) {
    nextData.images = [...input.images];
  } else if (slot === 'quote' && input.quote) {
    nextData.quote = input.quote.quote;
    nextData.author = input.quote.author;
    if (input.quote.role) nextData.role = input.quote.role;
  } else if (slot === 'takeaway' && input.takeaway) {
    if (block.type === 'pull_quote') nextData.quote = input.takeaway;
    else nextData.body = input.takeaway;
  } else if (slot === 'cta') {
    if (input.cta) nextData.title = input.cta;
    if (input.handle) nextData.handle = input.handle;
  } else if (slot === 'tags' && input.tags?.length) {
    nextData.tags = [...input.tags];
  }

  return { ...block, data: nextData };
}

export function bindDataToDoc(doc: BlockTemplateDoc, input: BindingInputData): BlockTemplateDoc {
  return {
    ...doc,
    slides: doc.slides.map((slide: BlockSlideDoc) => ({
      ...slide,
      rows: slide.rows.map((row) => ({
        ...row,
        blocks: row.blocks.map((block) => applyBindingToBlock(block, input)),
      })),
    })),
  };
}

export function extractDataSlots(doc: BlockTemplateDoc): TemplateDataSlot[] {
  const seen = new Set<string>();
  const slots: TemplateDataSlot[] = [];
  const typeMap: Record<string, TemplateDataSlot['type']> = {
    headline: 'text',
    topic: 'text',
    subtitle: 'text',
    takeaway: 'text',
    cta: 'text',
    heroMetric: 'metric',
    metrics: 'list',
    'cover.metrics': 'list',
    bars: 'bars',
    pillars: 'list',
    steps: 'list',
    columns: 'columns',
    sources: 'list',
    heroImage: 'image',
    images: 'image',
    quote: 'text',
    tags: 'list',
  };
  for (const sl of doc.slides) {
    for (const row of sl.rows) {
      for (const b of row.blocks) {
        if (b.binding && b.binding !== 'custom' && !seen.has(b.binding)) {
          seen.add(b.binding);
          slots.push({
            key: b.binding,
            label: b.binding.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
            type: typeMap[b.binding] || 'text',
          });
        }
      }
    }
  }
  return slots;
}
