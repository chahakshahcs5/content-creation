import type {
  BlockNode,
  BlockSlideDoc,
  ComputedBlockBox,
  SlideLayoutResult,
} from '@/types/blocks';
import type { AspectSpec } from '@/types/studio';

const PAD_MULT: Record<NonNullable<BlockSlideDoc['padding']>, number> = {
  tight: 0.72,
  normal: 1,
  spacious: 1.32,
  bleed: 0,
};

const GAP_MULT: Record<NonNullable<BlockSlideDoc['rowGap']>, number> = {
  tight: 0.65,
  normal: 1,
  spacious: 1.45,
};

export function normalizeRowSpans(blocks: BlockNode[]): number[] {
  if (!blocks.length) return [];
  const raw = blocks.map((b) => Math.max(1, Math.min(12, Math.round(b.span || 12))));
  const sum = raw.reduce((a, b) => a + b, 0);
  if (sum === 12) return raw;
  // Scale proportionally so row always fills 12 clean columns
  const scaled = raw.map((v) => Math.max(1, Math.round((v / Math.max(1, sum)) * 12)));
  let diff = 12 - scaled.reduce((a, b) => a + b, 0);
  let i = scaled.length - 1;
  let guard = 0;
  while (diff !== 0 && guard < 48) {
    if (diff > 0) {
      scaled[i] += 1;
      diff -= 1;
    } else if (scaled[i] > 1) {
      scaled[i] -= 1;
      diff += 1;
    }
    i = (i - 1 + scaled.length) % scaled.length;
    guard += 1;
  }
  return scaled;
}

export function isBlockVisibleForAspect(block: BlockNode, aspect: AspectSpec): boolean {
  if (block.visibility?.hideInLandscape && aspect.orientation === 'landscape') return false;
  if (block.visibility?.hideInPortrait && aspect.orientation === 'portrait') return false;
  return true;
}

export function checkInstagramSafeZone(
  x: number,
  y: number,
  w: number,
  h: number,
  aspect: AspectSpec
): boolean {
  // On 1080x1350 (4:5), keep bottom-right x>=680, y>=1230 clear of WatermarkRemoverEngine
  if (aspect.key !== '4:5' && !(aspect.width === 1080 && aspect.height === 1350)) return false;
  const sx = aspect.width / 1080;
  const sy = aspect.height / 1350;
  const zoneX = 680 * sx;
  const zoneY = 1230 * sy;
  return x + w > zoneX && y + h > zoneY;
}

export function computeSlideLayout(options: {
  slide: BlockSlideDoc;
  aspect: AspectSpec;
  chromeTopY: number;
  chromeBotY: number;
}): SlideLayoutResult {
  const { slide, aspect, chromeTopY, chromeBotY } = options;
  const { width: W, height: H } = aspect;
  const s = Math.min(W, H) / 1080;
  const padMult = PAD_MULT[slide.padding || 'normal'];
  const gapMult = GAP_MULT[slide.rowGap || 'normal'];

  const padX = slide.padding === 'bleed' ? 0 : Math.max(28, 52 * s) * padMult;
  const padTop = slide.padding === 'bleed' ? 0 : Math.max(8, 12 * s) * padMult;
  const padBot = slide.padding === 'bleed' ? 0 : Math.max(8, 12 * s) * padMult;
  const rowGap = Math.max(12, 20 * s) * gapMult;

  const contentX = padX;
  const contentY = slide.padding === 'bleed' ? 0 : chromeTopY + padTop;
  const contentW = Math.max(120, W - 2 * padX);
  const contentBottom = slide.padding === 'bleed' ? H : chromeBotY - padBot;
  const contentH = Math.max(120, contentBottom - contentY);

  const visibleRows = (slide.rows || [])
    .map((row) => ({
      row,
      blocks: row.blocks.filter((b) => isBlockVisibleForAspect(b, aspect)),
    }))
    .filter((entry) => entry.blocks.length > 0);

  if (visibleRows.length === 0) {
    return {
      boxes: [],
      contentRect: { x: contentX, y: contentY, w: contentW, h: contentH },
      rowBounds: [],
      warnings: [],
    };
  }

  const totalRowGap = rowGap * Math.max(0, visibleRows.length - 1);
  const availH = Math.max(60, contentH - totalRowGap);
  const isNarrowPortrait = aspect.orientation === 'portrait' && aspect.width / aspect.height < 0.72;

  const weights = visibleRows.map(({ row }) => Math.max(0.25, row.heightWeight || 1));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const boxes: ComputedBlockBox[] = [];
  const rowBounds: SlideLayoutResult['rowBounds'] = [];
  const warnings: SlideLayoutResult['warnings'] = [];

  let curY = contentY;
  visibleRows.forEach(({ row, blocks }, rowIndex) => {
    const rh = Math.max(36, availH * (weights[rowIndex] / totalWeight));
    const colGap = Math.max(10, 18 * s) * (row.gap ?? gapMult);
    const shouldStack =
      blocks.length > 1 &&
      Boolean(row.stackOnPortrait) &&
      (isNarrowPortrait || (aspect.orientation === 'portrait' && blocks.length >= 3));

    rowBounds.push({ rowId: row.id, rowIndex, y: curY, h: rh, isStacked: shouldStack });

    if (shouldStack) {
      const innerGap = colGap * 0.85;
      const bh = Math.max(28, (rh - innerGap * (blocks.length - 1)) / blocks.length);
      let by = curY;
      blocks.forEach((block) => {
        const safeOverlap =
          block.type !== 'spacer' &&
          block.type !== 'accent_shape' &&
          block.type !== 'divider_rule' &&
          checkInstagramSafeZone(contentX, by, contentW, bh, aspect);
        boxes.push({
          block,
          rowId: row.id,
          rowIndex,
          colStart: 0,
          colSpan: 12,
          x: contentX,
          y: by,
          w: contentW,
          h: bh,
          safeZoneOverlap: safeOverlap,
        });
        if (bh < 68 * s && block.type !== 'divider_rule' && block.type !== 'spacer' && block.type !== 'source_strip' && block.type !== 'badge_row') {
          warnings.push({
            blockId: block.id,
            level: 'warn',
            message: 'Block height is very tight — consider increasing row height or splitting slides.',
          });
        }
        by += bh + innerGap;
      });
    } else {
      const spans = normalizeRowSpans(blocks);
      const totalColGap = colGap * Math.max(0, blocks.length - 1);
      const colUnit = Math.max(10, (contentW - totalColGap) / 12);
      let colCursor = 0;
      let curX = contentX;

      blocks.forEach((block, bi) => {
        const span = spans[bi];
        const bw = colUnit * span;
        const safeOverlap =
          block.type !== 'spacer' &&
          block.type !== 'accent_shape' &&
          block.type !== 'divider_rule' &&
          checkInstagramSafeZone(curX, curY, bw, rh, aspect);

        boxes.push({
          block,
          rowId: row.id,
          rowIndex,
          colStart: colCursor,
          colSpan: span,
          x: curX,
          y: curY,
          w: bw,
          h: rh,
          safeZoneOverlap: safeOverlap,
        });

        if (bw < 180 * s && !['spacer', 'divider_rule', 'accent_shape', 'big_numeral'].includes(block.type)) {
          warnings.push({
            blockId: block.id,
            level: 'warn',
            message: 'Block width is narrow — widen its column span or enable Stack on Portrait.',
          });
        }
        if (rh < 64 * s && !['spacer', 'divider_rule', 'source_strip', 'badge_row', 'metric_ticker', 'headline'].includes(block.type)) {
          warnings.push({
            blockId: block.id,
            level: 'warn',
            message: 'Block height is tight for mobile legibility.',
          });
        }
        if (safeOverlap) {
          warnings.push({
            blockId: block.id,
            level: 'info',
            message: 'Overlaps IG bottom-right watermark safe zone.',
          });
        }

        curX += bw + colGap;
        colCursor += span;
      });
    }

    curY += rh + rowGap;
  });

  return {
    boxes,
    contentRect: { x: contentX, y: contentY, w: contentW, h: contentH },
    rowBounds,
    warnings,
  };
}
