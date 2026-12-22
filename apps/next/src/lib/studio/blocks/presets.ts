import type { BlockSlideDoc, BlockTemplateDoc } from '@/types/blocks';
import { createBlockNode } from './registry';

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface SlidePresetSpec {
  id: string;
  name: string;
  category: string;
  description: string;
  build: () => BlockSlideDoc;
}

export const SLIDE_PRESETS: SlidePresetSpec[] = [
  {
    id: 'cover-editorial',
    name: 'Cover · Showcase',
    category: 'Covers',
    description: 'Uses your active Cover style from Covers library.',
    build: () => ({
      id: uid('sl'),
      role: 'cover',
      name: 'Cover Slide',
      coverStyleOverride: 'hero',
      rows: [
        { id: uid('r'), heightWeight: 1.5, blocks: [createBlockNode('headline', { span: 12, variant: 'centered-poster', binding: 'headline' })] },
        { id: uid('r'), heightWeight: 1.1, blocks: [createBlockNode('kpi_strip', { span: 12, variant: 'accent-blocks', lookVariant: 'editorial-open', binding: 'metrics' })] },
      ],
    }),
  },
  {
    id: 'cover-blocks-bold',
    name: 'Cover · Block Poster',
    category: 'Covers',
    description: 'Pure block-composed bold poster cover on inverted backdrop.',
    build: () => ({
      id: uid('sl'),
      role: 'cover',
      name: 'Block Poster Cover',
      coverStyleOverride: 'blocks',
      backdrop: { mode: 'inverted' },
      hideChrome: true,
      padding: 'spacious',
      rows: [
        { id: uid('r'), heightWeight: 0.6, blocks: [createBlockNode('badge_row', { span: 12, variant: 'solid-pills', binding: 'tags' })] },
        { id: uid('r'), heightWeight: 2.2, blocks: [createBlockNode('headline', { span: 12, variant: 'badge-kicker', lookVariant: 'editorial-open', binding: 'headline' })] },
        { id: uid('r'), heightWeight: 1.4, blocks: [createBlockNode('hero_stat', { span: 7, variant: 'editorial-side', lookVariant: 'accent-punch', binding: 'heroMetric' }), createBlockNode('motif_art', { span: 5, variant: 'floating-accent', lookVariant: 'editorial-open' })] },
      ],
    }),
  },
  {
    id: 'hook-stat-donut',
    name: 'Hero Stat + Donut',
    category: 'Data',
    description: 'Punchy stat card beside a real SVG donut chart + bullets.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Anchor Number',
      rows: [
        { id: uid('r'), heightWeight: 1.0, blocks: [createBlockNode('headline', { span: 12, variant: 'editorial-left', binding: 'headline' })] },
        {
          id: uid('r'),
          heightWeight: 2.2,
          stackOnPortrait: false,
          blocks: [
            createBlockNode('hero_stat', { span: 5, variant: 'center-monument', lookVariant: 'accent-punch', binding: 'heroMetric' }),
            createBlockNode('donut_chart', { span: 7, variant: 'classic-ring', lookVariant: 'theme-default', binding: 'bars' }),
          ],
        },
        { id: uid('r'), heightWeight: 1.0, blocks: [createBlockNode('callout_banner', { span: 12, variant: 'left-stripe', lookVariant: 'soft-tint', binding: 'takeaway' })] },
      ],
    }),
  },
  {
    id: 'waffle-story',
    name: 'Waffle 10×10 Story',
    category: 'Data',
    description: 'Iconic Economist-style 10×10 unit grid with big kicker.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Out of 100',
      rows: [
        { id: uid('r'), heightWeight: 1.0, blocks: [createBlockNode('headline', { span: 12, variant: 'split-rule', data: { eyebrow: 'BY THE NUMBERS', title: 'Out of Every 100 Units, Most Shift Digital', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 2.8, blocks: [createBlockNode('waffle_grid', { span: 12, variant: 'rounded-tiles-10x10', lookVariant: 'theme-default', binding: 'bars' })] },
        { id: uid('r'), heightWeight: 0.9, blocks: [createBlockNode('kpi_strip', { span: 12, variant: 'open-ruled', lookVariant: 'editorial-open', binding: 'metrics' })] },
      ],
    }),
  },
  {
    id: 'dark-quote-break',
    name: 'Dark Quote Interlude',
    category: 'Pacing',
    description: 'Inverted high-contrast breathing slide to reset reader attention.',
    build: () => ({
      id: uid('sl'),
      role: 'section-break',
      name: 'Quote Break',
      backdrop: { mode: 'inverted' },
      hideChrome: true,
      padding: 'spacious',
      rows: [
        { id: uid('r'), heightWeight: 0.8, blocks: [createBlockNode('big_numeral', { span: 12, variant: 'outline-stroke', lookVariant: 'editorial-open', data: { number: '02', label: 'CORE THESIS' } })] },
        { id: uid('r'), heightWeight: 2.6, blocks: [createBlockNode('pull_quote', { span: 12, variant: 'oversized-mark', lookVariant: 'editorial-open', binding: 'quote' })] },
        { id: uid('r'), heightWeight: 0.4, blocks: [createBlockNode('divider_rule', { span: 12, variant: 'gradient-fade' })] },
      ],
    }),
  },
  {
    id: 'trend-area-kpi',
    name: 'Trend Line + Metrics',
    category: 'Data',
    description: 'Smooth area trajectory paired with ticker deltas.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Growth Curve',
      rows: [
        { id: uid('r'), heightWeight: 1.0, blocks: [createBlockNode('headline', { span: 12, variant: 'badge-kicker', data: { eyebrow: 'TRAJECTORY', title: 'Momentum Over the Last 6 Years', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 2.7, blocks: [createBlockNode('trend_line', { span: 12, variant: 'smooth-area', lookVariant: 'theme-default', binding: 'bars' })] },
        { id: uid('r'), heightWeight: 0.85, blocks: [createBlockNode('metric_ticker', { span: 12, variant: 'inline-delta-band', lookVariant: 'dark-invert', binding: 'bars' })] },
      ],
    }),
  },
  {
    id: 'myth-vs-fact-slide',
    name: 'Myth vs Fact',
    category: 'Compare',
    description: 'High-impact misconception debunker with verdict badges.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Myth vs Fact',
      rows: [
        { id: uid('r'), heightWeight: 0.9, blocks: [createBlockNode('headline', { span: 12, variant: 'highlight-marker', data: { eyebrow: 'REALITY CHECK', title: 'What People Get Wrong', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 3.1, blocks: [createBlockNode('myth_fact', { span: 12, variant: 'strike-vs-check', lookVariant: 'editorial-open', binding: 'columns' })] },
      ],
    }),
  },
  {
    id: 'process-cycle',
    name: 'Process Flow + Loop',
    category: 'Systems',
    description: 'Chevron pipeline plus supporting insight callout.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'How It Works',
      rows: [
        { id: uid('r'), heightWeight: 0.95, blocks: [createBlockNode('headline', { span: 12, variant: 'editorial-left', data: { eyebrow: 'MECHANISM', title: 'Four Steps From Signal to Settlement', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 2.0, blocks: [createBlockNode('process_flow', { span: 12, variant: 'chevron-ribbon', lookVariant: 'editorial-open', binding: 'steps' })] },
        { id: uid('r'), heightWeight: 1.9, blocks: [createBlockNode('layer_stack', { span: 12, variant: 'iceberg-split', lookVariant: 'soft-tint', binding: 'pillars' })] },
      ],
    }),
  },
  {
    id: 'timeline-milestones',
    name: 'Timeline Chronicle',
    category: 'Time',
    description: 'Alternating editorial milestone spine.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Timeline',
      rows: [
        { id: uid('r'), heightWeight: 0.9, blocks: [createBlockNode('headline', { span: 12, variant: 'split-rule', data: { eyebrow: 'CHRONOLOGY', title: 'How We Got Here', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 3.4, blocks: [createBlockNode('timeline_track', { span: 12, variant: 'zigzag-alternating', lookVariant: 'editorial-open', binding: 'steps' })] },
      ],
    }),
  },
  {
    id: 'winners-seesaw',
    name: 'Winners vs Losers',
    category: 'Compare',
    description: 'Tilted seesaw balance beam + sharp contrast rows.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Who Gains',
      rows: [
        { id: uid('r'), heightWeight: 0.9, blocks: [createBlockNode('headline', { span: 12, variant: 'editorial-left', data: { eyebrow: 'PAYOFF MAP', title: 'Who Gains & Who Feels Pressure', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 3.2, blocks: [createBlockNode('winners_losers', { span: 12, variant: 'tilted-seesaw', lookVariant: 'theme-default', binding: 'columns' })] },
      ],
    }),
  },
  {
    id: 'photo-editorial',
    name: 'Photo Collage + Story',
    category: 'Media',
    description: 'Bento photo mosaic paired with tight editorial bullets.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Visual Story',
      rows: [
        { id: uid('r'), heightWeight: 0.85, blocks: [createBlockNode('headline', { span: 12, variant: 'editorial-left', data: { eyebrow: 'FIELD REPORT', title: 'Inside the Story in Pictures', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 2.4, blocks: [createBlockNode('image_collage', { span: 12, variant: 'bento-trio', lookVariant: 'editorial-open', binding: 'images' })] },
        { id: uid('r'), heightWeight: 1.5, blocks: [createBlockNode('rich_bullets', { span: 12, variant: 'left-bar-rows', lookVariant: 'editorial-open', binding: 'pillars' })] },
      ],
    }),
  },
  {
    id: 'accent-stat-takeover',
    name: 'Accent Flood Stat',
    category: 'Pacing',
    description: 'Full-bleed colored takeover slide with gauge dial.',
    build: () => ({
      id: uid('sl'),
      role: 'section-break',
      name: 'Stat Takeover',
      backdrop: { mode: 'accent-flood' },
      rows: [
        { id: uid('r'), heightWeight: 2.0, blocks: [createBlockNode('hero_stat', { span: 12, variant: 'oversized-watermark', lookVariant: 'editorial-open', binding: 'heroMetric' })] },
        { id: uid('r'), heightWeight: 1.8, blocks: [createBlockNode('gauge_dial', { span: 12, variant: 'semicircle-arc', lookVariant: 'editorial-open', binding: 'heroMetric' })] },
      ],
    }),
  },
  {
    id: 'quiz-reveal',
    name: 'Interactive Quiz',
    category: 'Social',
    description: '2×2 quiz challenge card built for comments & saves.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Quick Quiz',
      rows: [
        { id: uid('r'), heightWeight: 0.8, blocks: [createBlockNode('headline', { span: 12, variant: 'badge-kicker', data: { eyebrow: 'TEST YOURSELF', title: 'Pause Before Swiping', subtitle: '' } })] },
        { id: uid('r'), heightWeight: 3.1, blocks: [createBlockNode('quiz_card', { span: 12, variant: 'option-grid', lookVariant: 'theme-default' })] },
      ],
    }),
  },
  {
    id: 'closing-cta-sources',
    name: 'Closing CTA + Sources',
    category: 'Closing',
    description: 'Summary quote, save/share hook & verified source strip.',
    build: () => ({
      id: uid('sl'),
      role: 'closing',
      name: 'Closing',
      rows: [
        { id: uid('r'), heightWeight: 1.8, blocks: [createBlockNode('pull_quote', { span: 12, variant: 'editorial-ruled', lookVariant: 'editorial-open', binding: 'quote' })] },
        { id: uid('r'), heightWeight: 1.35, blocks: [createBlockNode('social_cta_card', { span: 12, variant: 'bookmark-banner', lookVariant: 'accent-punch', binding: 'cta' })] },
        { id: uid('r'), heightWeight: 0.6, blocks: [createBlockNode('source_strip', { span: 12, variant: 'pill-citations', binding: 'sources' })] },
      ],
    }),
  },
  {
    id: 'blank-slide',
    name: 'Blank Canvas',
    category: 'Basic',
    description: 'Clean empty slide ready for custom drag-and-drop blocks.',
    build: () => ({
      id: uid('sl'),
      role: 'content',
      name: 'Blank Slide',
      rows: [],
    }),
  },
];

export interface DeckRecipeSpec {
  id: string;
  name: string;
  kind: 'ppt' | 'infographic';
  description: string;
  badge: string;
  aspect: string;
  build: () => BlockTemplateDoc;
}

export const DECK_RECIPES: DeckRecipeSpec[] = [
  {
    id: 'editorial-story-deck',
    name: 'Editorial Story Deck (6 Slides)',
    kind: 'ppt',
    badge: 'MAGAZINE',
    aspect: '4:5',
    description: 'Balanced rhythm: Cover → Stat+Donut → Dark Quote → Process+Iceberg → Myth vs Fact → CTA.',
    build: () => ({
      schemaVersion: 2,
      kind: 'ppt',
      title: 'Editorial Story Deck',
      description: 'High-contrast magazine carousel alternating data, quotes, flows, and myths.',
      defaultAspect: '4:5',
      recommendedThemes: ['warm-parchment', 'salmon-ft-editorial', 'cobalt-civic'],
      dataSlots: [],
      slides: [
        SLIDE_PRESETS.find((p) => p.id === 'cover-blocks-bold')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'hook-stat-donut')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'dark-quote-break')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'process-cycle')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'myth-vs-fact-slide')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'closing-cta-sources')!.build(),
      ],
    }),
  },
  {
    id: 'data-journalism-deck',
    name: 'Data Journalism Deck (6 Slides)',
    kind: 'ppt',
    badge: 'CHARTS',
    aspect: '4:5',
    description: 'Waffle 10×10, Trend Area, Accent Gauge takeover, Seesaw & Scorecard.',
    build: () => ({
      schemaVersion: 2,
      kind: 'ppt',
      title: 'Data Journalism Deck',
      description: 'Visual data story built around real SVG charts with dramatic pacing breaks.',
      defaultAspect: '4:5',
      recommendedThemes: ['cobalt-civic', 'midnight-obsidian', 'warm-parchment'],
      dataSlots: [],
      slides: [
        SLIDE_PRESETS.find((p) => p.id === 'cover-editorial')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'waffle-story')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'trend-area-kpi')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'accent-stat-takeover')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'winners-seesaw')!.build(),
        SLIDE_PRESETS.find((p) => p.id === 'closing-cta-sources')!.build(),
      ],
    }),
  },
  {
    id: 'bento-infographic',
    name: 'Modular Bento One-Pager',
    kind: 'infographic',
    badge: '1-PAGE',
    aspect: '4:5',
    description: 'Hero stat, donut, waffle, bullets, and citations in one crisp sheet.',
    build: () => ({
      schemaVersion: 2,
      kind: 'infographic',
      title: 'Modular Bento Infographic',
      description: 'Single-sheet visual combining KPI punch, real donut chart, bar chart, and sources.',
      defaultAspect: '4:5',
      recommendedThemes: ['warm-parchment', 'matcha-editorial', 'electric-cobalt-poster'],
      dataSlots: [],
      slides: [
        {
          id: uid('sl'),
          role: 'content',
          name: 'Infographic Sheet',
          rows: [
            { id: uid('r'), heightWeight: 0.95, blocks: [createBlockNode('headline', { span: 12, variant: 'highlight-marker', binding: 'headline' })] },
            {
              id: uid('r'),
              heightWeight: 1.85,
              blocks: [
                createBlockNode('hero_stat', { span: 5, variant: 'sparkline-card', lookVariant: 'accent-punch', binding: 'heroMetric' }),
                createBlockNode('donut_chart', { span: 7, variant: 'classic-ring', lookVariant: 'theme-default', binding: 'bars' }),
              ],
            },
            { id: uid('r'), heightWeight: 1.9, blocks: [createBlockNode('bar_chart', { span: 12, variant: 'lollipop-stems', lookVariant: 'soft-tint', binding: 'bars' })] },
            { id: uid('r'), heightWeight: 0.55, blocks: [createBlockNode('source_strip', { span: 12, variant: 'pill-citations', binding: 'sources' })] },
          ],
        },
      ],
    }),
  },
  {
    id: 'widescreen-pitch',
    name: 'Widescreen Pitch Deck (16:9)',
    kind: 'ppt',
    badge: '16:9',
    aspect: '16:9',
    description: 'Boardroom-ready 16:9 deck with split KPIs, 2×2 quadrant, roadmap & CTA.',
    build: () => ({
      schemaVersion: 2,
      kind: 'ppt',
      title: 'Widescreen Pitch Deck',
      description: 'Landscape 16:9 presentation using wide multi-column compositions.',
      defaultAspect: '16:9',
      recommendedThemes: ['midnight-obsidian', 'minimal-studio-white', 'cobalt-civic'],
      dataSlots: [],
      slides: [
        SLIDE_PRESETS.find((p) => p.id === 'cover-blocks-bold')!.build(),
        {
          id: uid('sl'),
          role: 'content',
          name: 'Market & Metrics',
          rows: [
            { id: uid('r'), heightWeight: 0.8, blocks: [createBlockNode('headline', { span: 12, variant: 'editorial-left', binding: 'headline' })] },
            {
              id: uid('r'),
              heightWeight: 2.6,
              blocks: [
                createBlockNode('trend_line', { span: 7, variant: 'smooth-area', lookVariant: 'theme-default', binding: 'bars' }),
                createBlockNode('quadrant_2x2', { span: 5, variant: 'tinted-quadrants', lookVariant: 'editorial-open', binding: 'pillars' }),
              ],
            },
          ],
        },
        {
          id: uid('sl'),
          role: 'content',
          name: 'Rollout Roadmap',
          rows: [
            { id: uid('r'), heightWeight: 0.8, blocks: [createBlockNode('headline', { span: 12, variant: 'split-rule', data: { eyebrow: 'EXECUTION', title: 'Phased Rollout Plan', subtitle: '' } })] },
            { id: uid('r'), heightWeight: 2.6, blocks: [createBlockNode('roadmap_gantt', { span: 12, variant: 'milestone-gates', lookVariant: 'theme-default', binding: 'bars' })] },
          ],
        },
        SLIDE_PRESETS.find((p) => p.id === 'closing-cta-sources')!.build(),
      ],
    }),
  },
];

export function shuffleSlideVariants(slide: BlockSlideDoc): BlockSlideDoc {
  return {
    ...slide,
    rows: slide.rows.map((row) => ({
      ...row,
      blocks: row.blocks.map((block) => {
        if (block.type === 'spacer') return block;
        const spec = requireSpecSafe(block.type);
        if (!spec) return block;
        const vPool = spec.variants.map((v) => v.key);
        const curIdx = vPool.indexOf(block.variant);
        const nextVariant = vPool[(curIdx + 1) % vPool.length];
        const looks = ['theme-default', 'editorial-open', 'accent-punch', 'secondary-punch', 'soft-tint', 'dark-invert', 'brutalist-pop', 'gold-luxe', 'duotone-header', 'gradient-vivid'] as const;
        const nextLook = looks[(curIdx + 1 + Math.floor(Math.random() * 3)) % looks.length];
        return {
          ...block,
          variant: nextVariant,
          lookVariant: ['divider_rule', 'source_strip', 'headline', 'big_numeral'].includes(block.type)
            ? block.lookVariant
            : nextLook,
        };
      }),
    })),
  };
}

import { getBlockSpec } from './registry';
function requireSpecSafe(type: string) {
  return getBlockSpec(type);
}
