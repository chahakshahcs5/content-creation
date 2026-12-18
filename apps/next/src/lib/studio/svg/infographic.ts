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
import { esc, wrapLines, fontFamilyFor, titleCharFactor, renderStyledCard, tspans, hexLuma255, contrastTextOn, sanitizeSvgForRaster, renderBackdrop, renderChrome, renderMotifDiagram } from './primitives';

export function renderInfographicSvg(opts: RenderOptions & { variantKey?: InfographicVariantKey | string }): string {
  const { payload, aspect, tokens, variantKey = 'broadsheet', branding, bgDataUri } = opts;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tokens.palette;
  const padX = Math.max(34, 48 * s);

  const backdrop = renderBackdrop(w, h, tokens, bgDataUri, branding.backgroundEnabled);
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: `${payload.keywordName.toUpperCase()} INFOGRAPHIC`,
    counterText: aspect.ratioText,
    footerText: `${branding.brandHandle} · ${payload.keywordName.toUpperCase()}`,
  });

  const info = payload.infographic;
  const usableW = w - 2 * padX;
  let curY = chrome.topY + 6 * s;
  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const lFont = fontFamilyFor('label', tokens);

  const tSz = Math.max(28, 42 * s);
  const subSz = Math.max(16, 21 * s);
  curY += tSz * 0.92;
  const tLines = wrapLines(info.title || payload.topic, usableW / (tSz * titleCharFactor(tokens)), 2);
  parts.push(tspans(tLines, padX, curY, tSz * 1.12, tSz, pal.inkStrong, 900, 'start', `font-family="${tFont}"`));
  curY += Math.max(0, tLines.length - 1) * tSz * 1.12 + subSz * 1.25 + 12 * s;
  const sLines = wrapLines(info.subtitle, usableW / (subSz * 0.52), 2);
  parts.push(tspans(sLines, padX, curY, subSz * 1.28, subSz, pal.body, 500));
  curY += Math.max(0, sLines.length - 1) * subSz * 1.28 + 24 * s;

  const remH = Math.max(220, chrome.botY - curY);
  const srcH = Math.max(52, 62 * s);
  const bodyH = remH - srcH - 12 * s;
  const gap = 16 * s;
  const pillars = info.pillars.slice(0, 4);
  const bars = info.bars.slice(0, 4);
  const isLand = aspect.orientation === 'landscape';

  if (variantKey === 'bento') {
    const topH = bodyH * 0.3;
    const midH = bodyH * 0.46;
    const lowH = bodyH - topH - midH - gap * 2;
    const leftW = usableW * 0.48;
    const rightW = usableW - leftW - gap;

    const bentoInk =
      tokens.hasInkOverride && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(pal.accent)) >= 42
        ? pal.inkStrong
        : contrastTextOn(pal.accent);
    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${leftW.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(pal.accent)}"/>`);
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + topH * 0.48).toFixed(1)}" font-size="${Math.max(30, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(bentoInk)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 2);
    parts.push(tspans(hl, padX + 20 * s, curY + topH * 0.72, 23 * s, Math.max(15, 19 * s), bentoInk, 600));

    parts.push(renderStyledCard({ x: padX + leftW + gap, y: curY, w: rightW, h: topH, rx: 16, strokeColor: pal.surfaceBorder, accentBarColor: pal.secondary, pal, tokens, s }));
    parts.push(renderMotifDiagram(info.visualType, padX + leftW + gap + 10 * s, curY + 10 * s, rightW - 20 * s, topH - 20 * s, pal));

    const midY = curY + topH + gap;
    const cw = (usableW - gap) / 2;
    const ch = (midH - gap) / 2;
    pillars.forEach((p, idx) => {
      const bx = padX + (idx % 2) * (cw + gap);
      const by = midY + Math.floor(idx / 2) * (ch + gap);
      parts.push(renderStyledCard({ x: bx, y: by, w: cw, h: ch, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(bx + 18 * s).toFixed(1)}" y="${(by + 32 * s).toFixed(1)}" font-size="${Math.max(16, 21 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (cw - 36 * s) / (18 * s * 0.54), 2);
      parts.push(tspans(pl, bx + 18 * s, by + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });

    const lowY = midY + midH + gap;
    parts.push(renderStyledCard({ x: padX, y: lowY, w: usableW, h: lowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    const bw = usableW / Math.max(1, bars.length);
    bars.forEach((b, idx) => {
      const bx = padX + idx * bw + 14 * s;
      parts.push(`<text x="${bx.toFixed(1)}" y="${(lowY + lowH * 0.42).toFixed(1)}" font-size="${Math.max(17, 23 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(b.display)}</text>`);
      const bl = wrapLines(b.label, (bw - 24 * s) / (16 * s * 0.54), 2);
      parts.push(tspans(bl, bx, lowY + lowH * 0.66, 20 * s, Math.max(13, 16 * s), pal.muted, 600));
    });
  } else if (variantKey === 'dashboard') {
    const topH = bodyH * 0.3;
    const midH = bodyH * 0.42;
    const lowH = bodyH - topH - midH - gap * 2;
    const heroW = usableW * 0.4;
    const tileW = (usableW - heroW - gap * 2) / 2;
    const kpiInk =
      tokens.hasInkOverride && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(pal.accent)) >= 42
        ? pal.inkStrong
        : contrastTextOn(pal.accent);

    parts.push(`<rect x="${padX.toFixed(1)}" y="${curY.toFixed(1)}" width="${heroW.toFixed(1)}" height="${topH.toFixed(1)}" rx="16" fill="${esc(pal.accent)}"/>`);
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + topH * 0.5).toFixed(1)}" font-size="${Math.max(30, 46 * s).toFixed(1)}" font-weight="900" fill="${esc(kpiInk)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const dashHeroLabel = wrapLines(info.heroMetric.label, (heroW - 40 * s) / (18 * s * 0.53), 2);
    parts.push(tspans(dashHeroLabel, padX + 20 * s, curY + topH * 0.74, 23 * s, Math.max(14, 18 * s), kpiInk, 600));

    [0, 1].forEach((idx) => {
      const tileDisplay = bars[idx]?.display || pillars[idx]?.title || '';
      const tileLabel = bars[idx]?.label || pillars[idx]?.body || '';
      if (!tileDisplay && !tileLabel) return;
      const tx = padX + heroW + gap + idx * (tileW + gap);
      parts.push(renderStyledCard({ x: tx, y: curY, w: tileW, h: topH, rx: 16, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx === 0 ? pal.secondary : pal.gold, pal, tokens, s }));
      parts.push(`<text x="${(tx + 16 * s).toFixed(1)}" y="${(curY + topH * 0.46).toFixed(1)}" font-size="${Math.max(22, 32 * s).toFixed(1)}" font-weight="900" fill="${esc(idx === 0 ? pal.secondary : pal.gold)}" font-family="${tFont}">${esc(tileDisplay)}</text>`);
      const ml = wrapLines(tileLabel, (tileW - 32 * s) / (16 * s * 0.54), 2);
      parts.push(tspans(ml, tx + 16 * s, curY + topH * 0.7, 21 * s, Math.max(13, 16 * s), pal.body, 600));
    });

    const dashMidY = curY + topH + gap;
    const motifW = usableW * 0.52;
    parts.push(renderStyledCard({ x: padX, y: dashMidY, w: motifW, h: midH, rx: 16, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    parts.push(renderMotifDiagram(info.visualType, padX + 12 * s, dashMidY + 12 * s, motifW - 24 * s, midH - 24 * s, pal));

    const dashRx = padX + motifW + gap;
    const dashRightW = usableW - motifW - gap;
    const dashRowH = (midH - gap) / 2;
    pillars.slice(0, 2).forEach((p, idx) => {
      const ry = dashMidY + idx * (dashRowH + gap);
      parts.push(renderStyledCard({ x: dashRx, y: ry, w: dashRightW, h: dashRowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(dashRx + 16 * s).toFixed(1)}" y="${(ry + 30 * s).toFixed(1)}" font-size="${Math.max(15, 20 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (dashRightW - 32 * s) / (17 * s * 0.54), 2);
      parts.push(tspans(pl, dashRx + 16 * s, ry + 56 * s, 22 * s, Math.max(13, 17 * s), pal.body, 500));
    });

    const dashLowY = dashMidY + midH + gap;
    parts.push(renderStyledCard({ x: padX, y: dashLowY, w: usableW, h: lowH, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
    const dashRows = bars.slice(0, lowH >= 170 * s ? 3 : lowH >= 100 * s ? 2 : 1);
    const dashBarRowH = lowH / Math.max(1, dashRows.length);
    dashRows.forEach((b, idx) => {
      const by = dashLowY + idx * dashBarRowH + 12 * s;
      const pct = Math.max(8, Math.min(100, b.pct));
      parts.push(`<text x="${(padX + 14 * s).toFixed(1)}" y="${(by + 14 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(padX + usableW - 14 * s).toFixed(1)}" y="${(by + 14 * s).toFixed(1)}" font-size="${Math.max(12, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(by + 21 * s).toFixed(1)}" width="${(usableW - 28 * s).toFixed(1)}" height="${Math.max(8, 10 * s).toFixed(1)}" rx="5" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(by + 21 * s).toFixed(1)}" width="${((usableW - 28 * s) * (pct / 100)).toFixed(1)}" height="${Math.max(8, 10 * s).toFixed(1)}" rx="5" fill="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}"/>`);
    });
  } else if (variantKey === 'matrix') {
    const heroH = bodyH * 0.16;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: heroH, rx: 14, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + heroH * 0.56).toFixed(1)}" font-size="${Math.max(24, 34 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const mxHero = wrapLines(info.heroMetric.label, (usableW * 0.6) / (16 * s * 0.55), 1);
    parts.push(tspans(mxHero, padX + 20 * s, curY + heroH * 0.82, 20 * s, Math.max(12, 15 * s), pal.body, 600));
    parts.push(`<text x="${(w - padX - 16 * s).toFixed(1)}" y="${(curY + heroH * 0.56).toFixed(1)}" text-anchor="end" font-size="${Math.max(13, 17 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.muted)}" font-family="${lFont}">INDEX · ${String(pillars.length).padStart(2, '0')} ENTRIES</text>`);

    const tableY = curY + heroH + gap;
    const tableH = bodyH * 0.5;
    const mxCols = Math.max(2, Math.min(4, pillars.length || 2));
    const colW = usableW / mxCols;
    pillars.slice(0, mxCols).forEach((p, idx) => {
      const cx = padX + idx * colW;
      if (idx > 0) {
        parts.push(`<line x1="${cx.toFixed(1)}" y1="${tableY.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(tableY + tableH).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      }
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(tableY + 30 * s).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(idx % 2 === 0 ? pal.accent : pal.secondary)}" font-family="${tFont}">${esc(p.code || `0${idx + 1}`)}</text>`);
      const tl = wrapLines(p.title, (colW - 28 * s) / (16 * s * 0.55), 2);
      parts.push(tspans(tl, cx + 14 * s, tableY + 62 * s, 22 * s, Math.max(14, 17 * s), pal.inkStrong, 800));
      const bl = wrapLines(p.body, (colW - 28 * s) / (15 * s * 0.55), 3);
      parts.push(tspans(bl, cx + 14 * s, tableY + 62 * s + tl.length * 22 * s + 12 * s, 21 * s, Math.max(12, 15 * s), pal.body, 500));
    });
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(tableY + tableH).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(tableY + tableH).toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2" stroke-opacity="0.35"/>`);

    const chipY = tableY + tableH + gap;
    const chipH = bodyH - heroH - tableH - gap * 2;
    const chipW = (usableW - gap) / 2;
    const chipHH = (chipH - gap) / 2;
    const mxChips = chipHH >= 56 * s ? bars.slice(0, 4) : bars.slice(0, 2);
    mxChips.forEach((b, idx) => {
      const bx = padX + (idx % 2) * (chipW + gap);
      const by = chipHH >= 56 * s ? chipY + Math.floor(idx / 2) * (chipHH + gap) : chipY;
      const chH = chipHH >= 56 * s ? chipHH : chipH;
      parts.push(renderStyledCard({ x: bx, y: by, w: chipW, h: chH, rx: 12, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, pal, tokens, s }));
      parts.push(`<text x="${(bx + 14 * s).toFixed(1)}" y="${(by + chH * 0.5).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(b.display)}</text>`);
      const bl = wrapLines(b.label, (chipW - 28 * s) / (14 * s * 0.55), 1);
      parts.push(tspans(bl, bx + 14 * s, by + chH * 0.78, 19 * s, Math.max(11, 14 * s), pal.muted, 600));
    });
  } else if (isLand || variantKey === 'split') {
    const leftW = usableW * (isLand ? 0.44 : 0.46);
    const rightW = usableW - leftW - gap;
    parts.push(renderStyledCard({ x: padX, y: curY, w: leftW, h: bodyH, rx: 18, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 20 * s).toFixed(1)}" y="${(curY + 54 * s).toFixed(1)}" font-size="${Math.max(32, 50 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, (leftW - 40 * s) / (19 * s * 0.53), 3);
    parts.push(tspans(hl, padX + 20 * s, curY + 88 * s, 25 * s, Math.max(16, 19 * s), pal.body, 600));
    parts.push(renderMotifDiagram(info.visualType, padX + 14 * s, curY + bodyH * 0.44, leftW - 28 * s, bodyH * 0.5, pal));

    const rx = padX + leftW + gap;
    const rowH = bodyH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = curY + idx * rowH;
      parts.push(renderStyledCard({ x: rx, y: ry, w: rightW, h: rowH - 10 * s, rx: 14, strokeColor: pal.surfaceBorder, strokeWidth: 1.5, accentBarColor: idx % 2 === 0 ? pal.accent : pal.secondary, pal, tokens, s }));
      parts.push(`<text x="${(rx + 20 * s).toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(17, 22 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(p.code)} · ${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (rightW - 40 * s) / (18 * s * 0.53), 2);
      parts.push(tspans(pl, rx + 20 * s, ry + 62 * s, 23 * s, Math.max(15, 18 * s), pal.body, 500));
    });
  } else {
    const heroH = bodyH * 0.25;
    parts.push(renderStyledCard({ x: padX, y: curY, w: usableW, h: heroH, rx: 18, strokeColor: pal.accent, strokeWidth: 2, accentBarColor: pal.accent, pal, tokens, s }));
    parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(curY + heroH * 0.48).toFixed(1)}" font-size="${Math.max(36, 56 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${tFont}">${esc(info.heroMetric.value)}</text>`);
    const hl = wrapLines(info.heroMetric.label, 38, 2);
    parts.push(tspans(hl, padX + 24 * s, curY + heroH * 0.76, 25 * s, Math.max(17, 21 * s), pal.body, 600));

    const midY = curY + heroH + gap;
    const midH = bodyH * 0.44;
    const rowH = midH / Math.max(1, pillars.length);
    pillars.forEach((p, idx) => {
      const ry = midY + idx * rowH;
      if (idx > 0) parts.push(`<line x1="${padX.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${(ry + 34 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${lFont}">${esc(p.code || `0${idx + 1}`)}</text>`);
      parts.push(`<text x="${(padX + 58 * s).toFixed(1)}" y="${(ry + 30 * s).toFixed(1)}" font-size="${Math.max(18, 23 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(p.title)}</text>`);
      const pl = wrapLines(p.body, (usableW - 68 * s) / (19 * s * 0.53), 2);
      parts.push(tspans(pl, padX + 58 * s, ry + 58 * s, 23 * s, Math.max(16, 19 * s), pal.body, 500));
    });

    const barY = midY + midH + gap;
    const barZoneH = bodyH - heroH - midH - gap * 2;
    const bhRow = barZoneH / Math.max(1, bars.length);
    bars.forEach((b, idx) => {
      const by = barY + idx * bhRow;
      const pct = Math.max(8, Math.min(100, b.pct));
      const col = idx % 2 === 0 ? pal.accent : pal.secondary;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.ink)}" font-family="${lFont}">${esc(b.label)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(by + 18 * s).toFixed(1)}" font-size="${Math.max(15, 19 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" text-anchor="end" font-family="${tFont}">${esc(b.display)}</text>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(by + 26 * s).toFixed(1)}" width="${usableW.toFixed(1)}" height="${Math.max(12, 16 * s).toFixed(1)}" rx="7" fill="${esc(pal.surfaceBorder)}"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(by + 26 * s).toFixed(1)}" width="${(usableW * (pct / 100)).toFixed(1)}" height="${Math.max(12, 16 * s).toFixed(1)}" rx="7" fill="${esc(col)}"/>`);
    });
  }

  const srcY = chrome.botY - srcH + 12 * s;
  parts.push(`<line x1="${padX.toFixed(1)}" y1="${(srcY - 10 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(srcY - 10 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
  const srcLines = wrapLines(`Sources: ${info.sources.join(' · ')}`, usableW / (17 * s * 0.52), 2);
  parts.push(tspans(srcLines, padX, srcY + 14 * s, 21 * s, Math.max(14, 17 * s), pal.muted, 600));

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}
