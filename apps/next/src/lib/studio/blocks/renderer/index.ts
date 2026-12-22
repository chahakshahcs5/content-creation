import type {
  BlockNode,
  BlockSlideDoc,
  BlockTemplateDoc,
  ComputedBlockBox,
  LookVariantKey,
  SlideLayoutResult,
} from '@/types/blocks';
import type { AspectSpec, BrandingConfig, CoverStyleKey, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';
import { renderBackdrop, renderChrome, sanitizeSvgForRaster, shortSvgId } from '@/lib/studio/svg/primitives';
import { renderCoverSvg } from '@/lib/studio/svg/cover';
import { resolveBlockPalette, resolveSlideTokens } from '../looks';
import { computeSlideLayout } from '../layout';
import { createBlockNode, getBlockSpec } from '../registry';
import { renderTypographyBlock } from './typography';
import { renderChartOrKpiBlock } from './charts';
import { renderCompareBlock } from './compare';
import { renderFlowOrTimeBlock } from './flows';
import { renderMediaOrSocialBlock } from './media';
import { renderStructureOrFlairBlock } from './structure';

const TYPO = new Set(['headline', 'subhead_lead', 'big_numeral', 'pull_quote', 'callout_banner', 'rich_bullets', 'glossary_rows', 'source_strip', 'data_table', 'footnote_key', 'mini_card_stack']);
const CHARTS = new Set(['hero_stat', 'stacked_stats_card', 'kpi_strip', 'metric_ticker', 'equation_formula', 'bar_chart', 'stacked_bar', 'donut_chart', 'gauge_dial', 'waffle_grid', 'trend_line', 'sparkline_table', 'funnel_pyramid', 'scatter_bubble', 'radar_spider', 'waterfall_chart', 'treemap_grid', 'pictograph_units', 'slope_chart', 'progress_bars_card', 'ratio_compare']);
const COMPARE = new Set(['versus_split', 'myth_fact', 'winners_losers', 'scorecard_matrix', 'paradox_clash', 'quadrant_2x2', 'venn_diagram', 'spectrum_slider', 'delta_arrow_strip']);
const FLOWS = new Set(['process_flow', 'cycle_loop', 'layer_stack', 'hub_spoke_diagram', 'decision_tree', 'pros_cons_scale', 'timeline_track', 'roadmap_gantt', 'dumbbell_delta', 'calendar_heatmap', 'mind_map', 'swot_grid', 'countdown_milestone']);
const MEDIA = new Set(['image_frame', 'image_collage', 'image_text_split', 'motif_art', 'geo_callouts', 'checklist', 'quiz_card', 'social_cta_card', 'profile_card', 'chat_dialogue', 'poll_card', 'headline_card']);

export function renderBlockBoxSvg(
  box: ComputedBlockBox,
  tokens: ResolvedThemeTokens,
  aspect: AspectSpec,
  seedPrefix = 'blk'
): string {
  const s = Math.min(aspect.width, aspect.height) / 1080;
  const block = box.block;
  const bpal = resolveBlockPalette(block.lookVariant, tokens, block.style);
  const clipId = `bc-${shortSvgId(`${seedPrefix}-${block.id}-${box.x.toFixed(0)}-${box.y.toFixed(0)}`)}`;
  const ctx = { box, block, tokens, bpal, s, clipId };

  if (TYPO.has(block.type)) return renderTypographyBlock(ctx);
  if (CHARTS.has(block.type)) return renderChartOrKpiBlock(ctx);
  if (COMPARE.has(block.type)) return renderCompareBlock(ctx);
  if (FLOWS.has(block.type)) return renderFlowOrTimeBlock(ctx);
  if (MEDIA.has(block.type)) return renderMediaOrSocialBlock(ctx);
  return renderStructureOrFlairBlock(ctx);
}

export interface RenderBlockSlideOptions {
  slide: BlockSlideDoc;
  aspect: AspectSpec;
  tokens: ResolvedThemeTokens;
  branding: BrandingConfig;
  slideNum: number;
  totalSlides: number;
  sectionLabel?: string;
  footerText?: string;
  bgDataUri?: string | null;
  coverStyleFallback?: CoverStyleKey;
  coverPayload?: StudioPayload;
  customCoverUri?: string | null;
  customCoverOverlay?: boolean;
  showSafeZone?: boolean;
}

export function renderBlockSlideSvgWithLayout(
  opts: RenderBlockSlideOptions
): { svg: string; layout: SlideLayoutResult; slideTokens: ResolvedThemeTokens } {
  const {
    slide,
    aspect,
    tokens,
    branding,
    slideNum,
    totalSlides,
    sectionLabel = 'STUDIO DECK',
    footerText,
    bgDataUri,
    coverStyleFallback,
    coverPayload,
    customCoverUri,
    customCoverOverlay = true,
    showSafeZone = false,
  } = opts;

  const { width: w, height: h } = aspect;

  // Reuse curated cover-art styles when a cover slide selects one
  if (
    slide.role === 'cover' &&
    slide.coverStyleOverride &&
    slide.coverStyleOverride !== 'blocks' &&
    coverPayload
  ) {
    const coverSvg = renderCoverSvg({
      payload: coverPayload,
      aspect,
      tokens,
      coverStyle: slide.coverStyleOverride || coverStyleFallback || 'hero',
      branding,
      bgDataUri: slide.backdrop?.imageUrl || bgDataUri,
      customCoverUri,
      customCoverOverlay,
      slideNum,
      totalSlides,
    });
    return {
      svg: coverSvg,
      layout: { boxes: [], contentRect: { x: 0, y: 0, w, h }, rowBounds: [], warnings: [] },
      slideTokens: tokens,
    };
  }

  const slideTokens = resolveSlideTokens(tokens, slide.backdrop);
  const effectiveBg =
    slide.backdrop?.mode === 'custom-image' && slide.backdrop.imageUrl
      ? slide.backdrop.imageUrl
      : slide.backdrop?.mode && slide.backdrop.mode !== 'inherit'
      ? null
      : bgDataUri;

  const backdrop = renderBackdrop(
    w,
    h,
    slideTokens,
    effectiveBg,
    branding.backgroundEnabled
  );

  const chrome = slide.hideChrome
    ? { svg: '', topY: Math.max(24, 42 * (Math.min(w, h) / 1080)), botY: h - Math.max(24, 42 * (Math.min(w, h) / 1080)) }
    : renderChrome({
        w,
        h,
        tokens: slideTokens,
        branding,
        sectionLabel,
        counterText: totalSlides > 1 ? `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}` : aspect.ratioText,
        footerText: footerText || sectionLabel,
      });

  const layout = computeSlideLayout({
    slide,
    aspect,
    chromeTopY: chrome.topY,
    chromeBotY: chrome.botY,
  });

  const bodyParts = layout.boxes.map((box) =>
    renderBlockBoxSvg(box, slideTokens, aspect, slide.id)
  );

  let safeZoneSvg = '';
  if (showSafeZone && (aspect.key === '4:5' || (w === 1080 && h === 1350))) {
    const sx = w / 1080;
    const sy = h / 1350;
    safeZoneSvg =
      `<rect x="${(680 * sx).toFixed(1)}" y="${(1230 * sy).toFixed(1)}" width="${(400 * sx).toFixed(1)}" height="${(120 * sy).toFixed(1)}" fill="#F43F5E" fill-opacity="0.16" stroke="#F43F5E" stroke-width="2" stroke-dasharray="8 6"/>` +
      `<text x="${(880 * sx).toFixed(1)}" y="${(1290 * sy).toFixed(1)}" font-size="${(15 * sx).toFixed(1)}" font-weight="900" fill="#BE123C" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, sans-serif">IG SAFE ZONE (KEEP CLEAR)</text>`;
  }

  const svg = sanitizeSvgForRaster(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${bodyParts.join('')}${chrome.svg}${safeZoneSvg}</svg>`
  );

  return { svg, layout, slideTokens };
}

export function renderBlockSlideSvg(opts: RenderBlockSlideOptions): string {
  return renderBlockSlideSvgWithLayout(opts).svg;
}

export function renderBlockDeckSvgs(options: {
  doc: BlockTemplateDoc;
  aspect: AspectSpec;
  tokens: ResolvedThemeTokens;
  branding: BrandingConfig;
  sectionLabel?: string;
  bgDataUri?: string | null;
  coverStyleFallback?: CoverStyleKey;
  coverPayload?: StudioPayload;
  showSafeZone?: boolean;
}): string[] {
  const { doc, aspect, tokens, branding, sectionLabel, bgDataUri, coverStyleFallback, coverPayload, showSafeZone } = options;
  const total = doc.slides.length;
  return doc.slides.map((slide, idx) =>
    renderBlockSlideSvg({
      slide,
      aspect,
      tokens,
      branding,
      slideNum: idx + 1,
      totalSlides: total,
      sectionLabel: sectionLabel || (doc.title || 'STUDIO').toUpperCase(),
      bgDataUri,
      coverStyleFallback,
      coverPayload,
      showSafeZone,
    })
  );
}

export function renderBlockPreviewSvg(
  blockOrType: BlockNode | string,
  tokens: ResolvedThemeTokens,
  options?: { variant?: string; lookVariant?: LookVariantKey; width?: number; height?: number }
): string {
  const w = options?.width ?? 420;
  const h = options?.height ?? 240;
  const block: BlockNode =
    typeof blockOrType === 'string'
      ? createBlockNode(getBlockSpec(blockOrType).type, {
          variant: options?.variant,
          lookVariant: options?.lookVariant,
        })
      : {
          ...blockOrType,
          variant: options?.variant ?? blockOrType.variant,
          lookVariant: options?.lookVariant ?? blockOrType.lookVariant,
        };
  const fakeAspect: AspectSpec = {
    key: 'custom',
    label: 'Preview',
    width: w,
    height: h,
    pptxWidthIn: 4.2,
    pptxHeightIn: 2.4,
    orientation: 'landscape',
    ratioText: `${w}:${h}`,
  };
  const box: ComputedBlockBox = {
    block,
    rowId: 'prev',
    rowIndex: 0,
    colStart: 0,
    colSpan: 12,
    x: 10,
    y: 10,
    w: w - 20,
    h: h - 20,
    safeZoneOverlap: false,
  };
  const inner = renderBlockBoxSvg(box, tokens, fakeAspect, 'pv');
  return sanitizeSvgForRaster(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${tokens.palette.canvasBg}"/>${inner}</svg>`
  );
}
