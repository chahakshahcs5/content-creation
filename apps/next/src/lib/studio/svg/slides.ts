import type {
  AspectSpec,
  BrandingConfig,
  CoverMode,
  CoverStyleKey,
  InfographicVariantKey,
  PptVariantKey,
  SlideData,
  StudioPayload,
} from '@/types/studio';
import type { ResolvedThemeTokens } from '../themes';
import {
  getKeywordEditionBadge,
  getKeywordVibe,
  renderCoverAbstractArt,
  renderCoverDecor,
} from '../cover-art';
import type { RenderOptions } from './types';
import { renderCoverSvg } from './cover';
import { esc, wrapLines, fontFamilyFor, titleCharFactor, renderStyledCard, tspans, sanitizeSvgForRaster, renderBackdrop, renderChrome } from './primitives';

export function renderInnerSlideSvg(
  opts: RenderOptions & { slide: SlideData; slideNum: number; totalSlides: number }
): string {
  const { slide, payload, aspect, tokens, slideNum, totalSlides, variantKey = 'editorial-signature', branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(36, 54 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    footerText: payload.meta.footerText,
  });

  const usableW = w - 2 * padX;
  let curY = chrome.topY + 12 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);
  const tAttr = `font-family="${tFont}"`;
  const cFactor = titleCharFactor(tokens);

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(slide.eyebrow || payload.keywordName.toUpperCase())}</text>`);
  const tSize = Math.max(30, 48 * s);
  curY += tSize * 0.96 + 10 * s;

  const tLines = wrapLines(slide.title, Math.max(16, usableW / (tSize * cFactor)), 2);
  parts.push(tspans(tLines, padX, curY, tSize * 1.12, tSize, pal.inkStrong, 900, 'start', tAttr));
  curY += Math.max(0, tLines.length - 1) * tSize * 1.12 + 32 * s;

  if (slide.subtitle) {
    const subSz = Math.max(18, 25 * s);
    const sLines = wrapLines(slide.subtitle, Math.max(24, usableW / (subSz * 0.52)), 2);
    parts.push(tspans(sLines, padX, curY, subSz * 1.32, subSz, pal.body, 500));
    curY += Math.max(1, sLines.length) * subSz * 1.32 + 12 * s;
  }

  const remH = Math.max(180, chrome.botY - curY);
  const isLand = aspect.orientation === 'landscape';

  if ((slide.layout === 'bar_compare' || slide.layout === 'donut_share') && slide.bars?.length) {
    const bars = slide.bars.slice(0, 6);
    const rowH = remH / bars.length;
    bars.forEach((b, i) => {
      const ry = curY + i * rowH + 6 * s;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(ry + 22 * s).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      const barY = ry + 32 * s;
      const barH = Math.max(14, Math.min(22, rowH * 0.28));
      const pct = Math.max(6, Math.min(100, b.pct));
      const col = i % 2 === 0 ? pal.accent : pal.secondary;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${barY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${barH.toFixed(1)}" rx="${(barH / 2).toFixed(1)}" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${barY.toFixed(1)}" width="${(usableW * (pct / 100)).toFixed(1)}" height="${barH.toFixed(1)}" rx="${(barH / 2).toFixed(1)}" fill="${esc(col)}"/>`);
    });
  } else if (
    ['comparison_table', 'before_after', 'myth_fact', 'winners_losers'].includes(slide.layout) &&
    (slide.leftColumn || slide.rightColumn)
  ) {
    const left = slide.leftColumn || { heading: 'Side A', points: [] };
    const right = slide.rightColumn || { heading: 'Side B', points: [] };
    const gap = 20 * s;
    if (isLand || aspect.orientation === 'square') {
      const cw = (usableW - gap) / 2;
      [
        { x: padX, data: left, col: pal.accent },
        { x: padX + cw + gap, data: right, col: pal.secondary },
      ].forEach(({ x: cx, data, col }) => {
        parts.push(renderStyledCard({ x: cx, y: curY, w: cw, h: remH, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: col, topBar: true, pal, tokens, s }));
        parts.push(`<text x="${(cx + 22 * s).toFixed(1)}" y="${(curY + 46 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(data.heading)}</text>`);
        let py = curY + 86 * s;
        data.points.slice(0, 4).forEach((pt) => {
          const lines = wrapLines(`• ${pt}`, (cw - 44 * s) / (22 * s * 0.54), 2);
          parts.push(tspans(lines, cx + 22 * s, py, 27 * s, Math.max(17, 22 * s), pal.body, 600));
          py += lines.length * 28 * s + 16 * s;
        });
      });
    } else {
      const ch = (remH - gap) / 2;
      [
        { data: left, col: pal.accent },
        { data: right, col: pal.secondary },
      ].forEach(({ data, col }, idx) => {
        const ry = curY + idx * (ch + gap);
        parts.push(renderStyledCard({ x: padX, y: ry, w: usableW, h: ch, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: col, pal, tokens, s }));
        parts.push(`<text x="${(padX + 30 * s).toFixed(1)}" y="${(ry + 58 * s).toFixed(1)}" font-size="${Math.max(22, 29 * s).toFixed(1)}" font-weight="900" fill="${esc(col)}" font-family="${tFont}">${esc(data.heading)}</text>`);
        parts.push(`<line x1="${(padX + 30 * s).toFixed(1)}" y1="${(ry + 78 * s).toFixed(1)}" x2="${(padX + usableW - 30 * s).toFixed(1)}" y2="${(ry + 78 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
        const pts = data.points.slice(0, 3);
        let py = ry + 124 * s;
        const stepGap = Math.max(24 * s, (ch - 140 * s) / Math.max(1, pts.length));
        pts.forEach((pt) => {
          const lines = wrapLines(`• ${pt}`, Math.max(24, (usableW - 60 * s) / (24 * s * 0.52)), 3);
          parts.push(tspans(lines, padX + 30 * s, py, 32 * s, Math.max(19, 25 * s), pal.body, 600));
          py += Math.max(stepGap, lines.length * 32 * s + 16 * s);
        });
      });
    }
  } else if (slide.layout === 'hero_stat' && slide.heroValue) {
    const boxH = remH * 0.42;
    const goldCol = pal.gold || pal.secondary;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: boxH, rx: 20, strokeColor: pal.accent, strokeWidth: 2.5, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(w / 2).toFixed(1)}" y="${(curY + boxH * 0.4).toFixed(1)}" font-size="${Math.max(48, 82 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="middle" font-family="${tFont}">${esc(slide.heroValue)}</text>`);
    parts.push(`<rect x="${(w / 2 - 42 * s).toFixed(1)}" y="${(curY + boxH * 0.49).toFixed(1)}" width="${(84 * s).toFixed(1)}" height="${(4.5 * s).toFixed(1)}" rx="2.5" fill="${esc(goldCol)}"/>`);
    const hlSz = Math.max(19, 24 * s);
    const hl = wrapLines(slide.heroLabel || '', Math.max(28, (usableW - 84 * s) / (hlSz * 0.52)), 3);
    parts.push(tspans(hl, w / 2, curY + boxH * 0.65, hlSz * 1.32, hlSz, pal.body, 600, 'middle'));
    const items = (slide.items || []).slice(0, 3);
    if (items.length) {
      const iy = curY + boxH + 28 * s;
      const gap = 24 * s;
      const cw = (usableW - gap * (items.length - 1)) / items.length;
      const barCols = [pal.accent, pal.secondary, goldCol];
      items.forEach((it, idx) => {
        const ix = padX + idx * (cw + gap);
        const titleSz = Math.max(18, 22 * s);
        const bodySz = Math.max(17, 20 * s);
        parts.push(`<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${(46 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(barCols[idx % barCols.length])}"/>`);
        const tlines = wrapLines(it.title, Math.max(12, cw / (titleSz * 0.54)), 2);
        parts.push(tspans(tlines, ix, iy + 32 * s, titleSz * 1.2, titleSz, pal.inkStrong, 800, 'start', `font-family="${tFont}"`));
        const bodyY = iy + 32 * s + tlines.length * titleSz * 1.2 + 12 * s;
        const bl = wrapLines(it.body, Math.max(14, cw / (bodySz * 0.52)), 7);
        parts.push(tspans(bl, ix, bodyY, bodySz * 1.32, bodySz, pal.body, 500));
      });
    }
  } else {
    const items = (slide.items || []).slice(0, 4);
    if (variantKey === 'data-visual-grid' || (isLand && items.length >= 2)) {
      const cols = 2;
      const rows = Math.max(1, Math.ceil(items.length / cols));
      const gap = 18 * s;
      const cw = (usableW - gap) / cols;
      const ch = (remH - gap * (rows - 1)) / rows;
      items.forEach((it, idx) => {
        const bx = padX + (idx % cols) * (cw + gap);
        const by = curY + Math.floor(idx / cols) * (ch + gap);
        parts.push(renderStyledCard({ x: bx, y: by, w: cw, h: ch, rx: 18, strokeColor: pal.surfaceBorder, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
        parts.push(`<text x="${(bx + 22 * s).toFixed(1)}" y="${(by + 44 * s).toFixed(1)}" font-size="${Math.max(24, 34 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(it.code || `0${idx + 1}`)}</text>`);
        parts.push(`<text x="${(bx + 22 * s).toFixed(1)}" y="${(by + 82 * s).toFixed(1)}" font-size="${Math.max(19, 26 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (cw - 44 * s) / (22 * s * 0.54), 3);
        parts.push(tspans(bl, bx + 22 * s, by + 116 * s, 28 * s, Math.max(17, 22 * s), pal.body, 500));
      });
    } else if (items.length === 2 && slide.layout === 'editorial_split') {
      const gap = 26 * s;
      const ch = (remH - gap) / 2;
      const heroTag = slide.heroValue || '';
      items.forEach((it, idx) => {
        const ry = curY + idx * (ch + gap);
        const accentC = idx === 0 ? pal.accent : pal.secondary;
        parts.push(renderStyledCard({ x: padX, y: ry, w: usableW, h: ch, rx: 20, strokeColor: pal.surfaceBorder, accentBarColor: accentC, pal, tokens, s }));
        parts.push(`<text x="${(padX + 34 * s).toFixed(1)}" y="${(ry + 62 * s).toFixed(1)}" font-size="${Math.max(30, 44 * s).toFixed(1)}" font-weight="900" fill="${esc(accentC)}" font-family="${lFont}">${esc(it.code || `0${idx + 1}`)}</text>`);
        if (idx === 0 && heroTag) {
          const tw = Math.max(140 * s, (heroTag.length * 12.5 + 36) * s);
          const px = padX + usableW - tw - 30 * s;
          parts.push(`<rect x="${px.toFixed(1)}" y="${(ry + 28 * s).toFixed(1)}" width="${tw.toFixed(1)}" height="${(40 * s).toFixed(1)}" rx="${(20 * s).toFixed(1)}" fill="${esc(pal.canvasBg)}" stroke="${esc(accentC)}" stroke-width="1.5"/>`);
          parts.push(`<text x="${(px + tw / 2).toFixed(1)}" y="${(ry + 55 * s).toFixed(1)}" font-size="${Math.max(16, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(accentC)}" text-anchor="middle" font-family="${lFont}">${esc(heroTag)}</text>`);
        }
        const itTSz = Math.max(22, 29 * s);
        const tlines = wrapLines(it.title, Math.max(18, (usableW - 68 * s) / (itTSz * 0.54)), 2);
        parts.push(tspans(tlines, padX + 34 * s, ry + 114 * s, itTSz * 1.18, itTSz, pal.inkStrong, 800, 'start', `font-family="${tFont}"`));
        const byStart = ry + 114 * s + tlines.length * itTSz * 1.18 + 16 * s;
        const bSz = Math.max(19, 25 * s);
        const bl = wrapLines(it.body, Math.max(22, (usableW - 68 * s) / (bSz * 0.52)), 5);
        parts.push(tspans(bl, padX + 34 * s, byStart, bSz * 1.36, bSz, pal.body, 500));
      });
    } else {
      const rowH = remH / Math.max(1, items.length);
      items.forEach((it, idx) => {
        const ry = curY + idx * rowH;
        if (idx > 0) {
          parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
        }
        parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 48 * s).toFixed(1)}" font-size="${Math.max(26, 42 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(it.code || `0${idx + 1}`)}</text>`);
        const tx = padX + 78 * s;
        parts.push(`<text x="${tx.toFixed(1)}" y="${(ry + 38 * s).toFixed(1)}" font-size="${Math.max(20, 27 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(it.title)}</text>`);
        const bl = wrapLines(it.body, (usableW - 88 * s) / (23 * s * 0.54), 3);
        parts.push(tspans(bl, tx, ry + 72 * s, 29 * s, Math.max(17, 23 * s), pal.body, 500));
      });
    }
  }

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

export function renderClosingSlideSvg(opts: RenderOptions & { slideNum: number; totalSlides: number }): string {
  const { payload, aspect, tokens, slideNum, totalSlides, branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(36, 54 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    footerText: payload.meta.closingFooterText,
  });

  const cl = payload.closing;
  const usableW = w - 2 * padX;
  let curY = chrome.topY + 18 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.6" font-family="${lFont}">${esc(cl.eyebrow)}</text>`);
  const tSz = Math.max(32, 52 * s);
  curY += tSz * 0.98 + 10 * s;

  const tLines = wrapLines(cl.title, usableW / (tSz * titleCharFactor(tokens)), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900, 'start', `font-family="${tFont}"`));
  curY += Math.max(0, tLines.length - 1) * tSz * 1.12 + 24 * s;

  parts.push(`<line x1="${padX.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2.5"/>`);
  curY += 42 * s;
  const takeSz = Math.max(22, 32 * s);
  const takeLines = wrapLines(`“${cl.takeaway}”`, usableW / (takeSz * 0.54), 4);
  parts.push(tspans(takeLines, padX, curY, takeSz * 1.32, takeSz, pal.ink, 600, 'start', 'font-style="italic"'));
  curY += takeLines.length * takeSz * 1.35 + 24 * s;
  parts.push(`<line x1="${padX.toFixed(1)}" y1="${curY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${curY.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2.5"/>`);
  curY += 40 * s;

  parts.push(`<text x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" font-size="${Math.max(16, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">VERIFIED SOURCES</text>`);
  curY += 30 * s;
  cl.sources.slice(0, 4).forEach((src) => {
    const slines = wrapLines(`• ${src}`, usableW / (21 * s * 0.52), 2);
    parts.push(tspans(slines, padX, curY, 27 * s, Math.max(16, 21 * s), pal.body, 600));
    curY += slines.length * 27 * s + 10 * s;
  });

  parts.push(`<text x="${padX.toFixed(1)}" y="${(chrome.botY - 10 * s).toFixed(1)}" font-size="${Math.max(18, 23 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(cl.cta)}</text>`);
  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

export function renderDeckSvgs(opts: RenderOptions): string[] {
  const { payload, coverMode = 'dynamic' } = opts;
  const includeCover = coverMode !== 'none' && payload.cover !== null;
  const slides = payload.slides || [];
  const total = (includeCover ? 1 : 0) + slides.length + 1;
  const svgs: string[] = [];

  let idx = 1;
  if (includeCover) {
    svgs.push(renderCoverSvg({ ...opts, slideNum: 1, totalSlides: total }));
    idx += 1;
  }
  for (const sl of slides) {
    svgs.push(renderInnerSlideSvg({ ...opts, slide: sl, slideNum: idx, totalSlides: total }));
    idx += 1;
  }
  svgs.push(renderClosingSlideSvg({ ...opts, slideNum: idx, totalSlides: total }));
  return svgs;
}

