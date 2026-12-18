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
import { esc, wrapLines, fontFamilyFor, tspans, shortSvgId, hexLuma255, contrastTextOn, mixHex, sanitizeSvgForRaster, renderLinearBandRect, fitCoverHeadline, renderCoverTypographyStack, renderBackdrop, renderChrome } from './primitives';

export function renderCoverSvg(opts: RenderOptions & { slideNum?: number; totalSlides?: number }): string {
  const {
    payload,
    aspect,
    coverTokens,
    tokens,
    coverStyle = 'hero',
    branding,
    coverBgDataUri,
    bgDataUri,
    customCoverUri,
    customCoverOverlay = true,
    totalSlides = 10,
  } = opts;

  const tk = coverTokens || tokens;
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const pal = tk.palette;
  const padX = Math.max(36, 54 * s);
  const vibe = getKeywordVibe(payload.keywordSlug);
  const comp = vibe.composition || 'hero-editorial';
  const badgeTag = getKeywordEditionBadge(payload.keywordSlug, coverStyle);
  const titleFontAttr =
    tk.fontStyle && tk.fontStyle !== 'modern-sans'
      ? `font-family="${fontFamilyFor('title', tk)}"`
      : vibe.serifTitle
      ? `font-family="Georgia, 'Times New Roman', serif"`
      : '';

  if (customCoverUri && !customCoverOverlay) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><image href="${esc(customCoverUri)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>`;
  }

  const effectiveBg = customCoverUri || coverBgDataUri || bgDataUri;
  const backdrop =
    renderBackdrop(
      w,
      h,
      tk,
      effectiveBg,
      branding.backgroundEnabled || Boolean(customCoverUri),
      customCoverUri ? 0.42 : undefined
    ) + (!customCoverUri ? renderCoverDecor(payload.keywordSlug, w, h, pal, s) : '');
  const chrome = renderChrome({
    w,
    h,
    tokens: tk,
    branding,
    sectionLabel: payload.meta.modeLabel,
    counterText: totalSlides > 1 ? `01 / ${String(totalSlides).padStart(2, '0')}` : '',
    footerText: payload.meta.footerText,
    hideTop: true,
  });

  const cov = payload.cover || {
    kicker: payload.keywordName.toUpperCase(),
    title: payload.topic,
    subtitle: '',
    metrics: [],
  };

  const usableW = w - 2 * padX;
  const isLand = aspect.orientation === 'landscape';
  const isCentered = comp === 'centered-serif' && !isLand;
  const isTrack = comp === 'kinetic-track';
  const isClash = comp === 'color-clash';

  const parts: string[] = [];

  if (branding.brandingEnabled) {
    let lx = padX;
    if (branding.brandLogoUrl) {
      const lsz = Math.max(22, 28 * s);
      parts.push(`<image href="${esc(branding.brandLogoUrl)}" x="${lx.toFixed(1)}" y="${(chrome.topY - 4 * s).toFixed(1)}" width="${lsz.toFixed(1)}" height="${lsz.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`);
      lx += lsz + 10 * s;
    }
    parts.push(`<text x="${lx.toFixed(1)}" y="${(chrome.topY + 18 * s).toFixed(1)}" font-size="${Math.max(16, 20 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.ink)}" fill-opacity="0.86" font-family="Segoe UI, sans-serif">${esc(branding.brandHandle || branding.brandName)}</text>`);
    const pillW = Math.min(324 * s, Math.max(166 * s, badgeTag.length * 11.4 * s + 44 * s));
    parts.push(`<rect x="${(w - padX - pillW).toFixed(1)}" y="${(chrome.topY - 4 * s).toFixed(1)}" width="${pillW.toFixed(1)}" height="${(28 * s).toFixed(1)}" rx="${isCentered ? 5 : 14}" fill="${esc(pal.surfaceBg)}" fill-opacity="0.88" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.2"/>`);
    parts.push(`<circle cx="${(w - padX - pillW + 15 * s).toFixed(1)}" cy="${(chrome.topY + 10 * s).toFixed(1)}" r="${(4.5 * s).toFixed(1)}" fill="${esc(pal.gold || pal.secondary)}"/>`);
    parts.push(`<text x="${(w - padX - pillW / 2 + 6 * s).toFixed(1)}" y="${(chrome.topY + 15 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="middle" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
  }

  const contentStartY = chrome.topY + (branding.brandingEnabled ? 54 * s : 22 * s);
  const availH = Math.max(240, chrome.botY - contentStartY - 14 * s);
  const kickerText = String(cov.kicker || payload.keywordName).trim();
  const titleText = String(cov.title || payload.topic).trim();
  const subText = String(cov.subtitle || '').trim();
  const subSize = Math.max(18, (isLand ? 23 : 26) * s);

  if (coverStyle === 'split') {
    const baseStop = isClash ? pal.secondary : pal.accent;
    const altBase = isClash ? pal.accent : pal.secondary;
    let endStop = mixHex(baseStop, altBase, 0.28);
    const onSlabInk = contrastTextOn(baseStop);
    if (contrastTextOn(endStop) !== onSlabInk) {
      endStop = mixHex(baseStop, onSlabInk === '#FFFFFF' ? '#090D16' : '#FFFFFF', 0.18);
    }
    const gId = `covclip_${shortSvgId(`${baseStop}:${endStop}:${w}x${h}`)}`;
    const useCustomSplitInk =
      Boolean(tk.hasInkOverride) && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(baseStop)) >= 42;
    const splitTitleInk = useCustomSplitInk ? pal.inkStrong : onSlabInk;
    const onSubInk = useCustomSplitInk ? mixHex(pal.inkStrong, baseStop, 0.14) : onSlabInk;
    const slabPillBg = onSlabInk === '#FFFFFF' ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';
    const slabPillBorder = onSlabInk === '#FFFFFF' ? 'rgba(255,255,255,0.42)' : 'rgba(15,23,42,0.28)';

    if (isLand) {
      const slabW = usableW * 0.56;
      const slabH = availH - 8 * s;
      const rightX = padX + slabW + 26 * s;
      const rightW = usableW - slabW - 26 * s;
      parts.push(renderLinearBandRect(padX, contentStartY, slabW, slabH, 26, baseStop, endStop, gId));
      parts.push(`<circle cx="${(padX + slabW - 44 * s).toFixed(1)}" cy="${(contentStartY + 56 * s).toFixed(1)}" r="${(76 * s).toFixed(1)}" fill="${esc(onSlabInk)}" fill-opacity="0.06"/>`);

      const inPad = 38 * s;
      const textW = slabW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 58 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 20 * s,
        zoneH: slabH - 40 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: splitTitleInk,
          pillBg: slabPillBg,
          pillBorder: slabPillBorder,
          title: splitTitleInk,
          sub: onSubInk,
          rule: splitTitleInk,
        },
      }));

      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 18 * s,
        w: rightW,
        h: slabH - 80 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<line x1="${rightX.toFixed(1)}" y1="${(contentStartY + slabH - 50 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + slabH - 50 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${rightX.toFixed(1)}" y="${(contentStartY + slabH - 20 * s).toFixed(1)}" font-size="${Math.max(14, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} DECK</text>`);
    } else {
      const slabH = availH * 0.68;
      const inPad = 40 * s;
      const textW = usableW - 2 * inPad;
      parts.push(renderLinearBandRect(padX, contentStartY, usableW, slabH, 28, baseStop, endStop, gId));
      parts.push(`<circle cx="${(padX + usableW - 54 * s).toFixed(1)}" cy="${(contentStartY + 64 * s).toFixed(1)}" r="${(88 * s).toFixed(1)}" fill="${esc(onSlabInk)}" fill-opacity="0.06"/>`);

      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 64 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 24 * s,
        zoneH: slabH - 48 * s,
        vBias: 0.48,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: splitTitleInk,
          pillBg: slabPillBg,
          pillBorder: slabPillBorder,
          title: splitTitleInk,
          sub: onSubInk,
          rule: splitTitleInk,
        },
      }));

      const belowY = contentStartY + slabH + 18 * s;
      const belowH = Math.max(80 * s, chrome.botY - belowY - 8 * s);
      const belowMid = belowY + belowH * 0.48;
      parts.push(`<text x="${padX.toFixed(1)}" y="${(belowMid - 8 * s).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${(belowMid + 22 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} Presentation</text>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: w - padX - usableW * 0.34,
        y: belowY + 4 * s,
        w: usableW * 0.34,
        h: belowH - 8 * s,
        pal,
        s,
        opacity: 0.94,
      }));
    }
  } else if (coverStyle === 'spotlight') {
    const cardH = availH - 10 * s;
    const inPad = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="26" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
    parts.push(`<rect x="${(padX + 14 * s).toFixed(1)}" y="${(contentStartY + 14 * s).toFixed(1)}" width="${(usableW - 28 * s).toFixed(1)}" height="${(cardH - 28 * s).toFixed(1)}" rx="18" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);
    const barX = isCentered && !isLand ? padX + (usableW - 78 * s) / 2 : padX + inPad;
    parts.push(`<rect x="${barX.toFixed(1)}" y="${(contentStartY + 28 * s).toFixed(1)}" width="${(78 * s).toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(pal.accent)}"/>`);

    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + inPad + 20 * s;
      const rightW = usableW - textW - inPad * 2 - 20 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 46 * s,
        zoneH: cardH - 96 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.canvasBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 44 * s,
        w: rightW,
        h: cardH - 88 * s,
        pal,
        s,
        opacity: 0.94,
      }));
    } else {
      const textW = usableW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 46 * s,
        zoneH: cardH * 0.52,
        vBias: 0.44,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.canvasBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.gold || pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + inPad,
        y: contentStartY + cardH * 0.57,
        w: textW,
        h: cardH * 0.3,
        pal,
        s,
        opacity: 0.85,
      }));
      const botMetaY = contentStartY + cardH - 36 * s;
      parts.push(`<line x1="${(padX + inPad).toFixed(1)}" y1="${(botMetaY - 26 * s).toFixed(1)}" x2="${(w - padX - inPad).toFixed(1)}" y2="${(botMetaY - 26 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(padX + inPad).toFixed(1)}" y="${botMetaY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX - inPad).toFixed(1)}" y="${botMetaY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)}</text>`);
    }
  } else if (coverStyle === 'dashboard') {
    const inPad = 38 * s;
    const cardX = padX;
    const cardW = usableW;
    const cardY = contentStartY;
    const cardH = availH - 8 * s;
    const goldCol = pal.gold || pal.secondary;
    parts.push(`<rect x="${cardX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${cardW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="22" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
    [pal.accent, goldCol, pal.secondary].forEach((dot, i) => {
      parts.push(`<circle cx="${(cardX + inPad + i * 16 * s).toFixed(1)}" cy="${(cardY + 26 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dot)}"/>`);
    });
    parts.push(`<text x="${(cardX + cardW - inPad).toFixed(1)}" y="${(cardY + 30 * s).toFixed(1)}" text-anchor="end" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.3" font-family="Segoe UI, sans-serif">DATA SHEET · ${esc(badgeTag)}</text>`);
    parts.push(`<line x1="${(cardX + inPad).toFixed(1)}" y1="${(cardY + 44 * s).toFixed(1)}" x2="${(cardX + cardW - inPad).toFixed(1)}" y2="${(cardY + 44 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);

    const innerTop = cardY + 58 * s;
    const innerW = cardW - 2 * inPad;
    const textW = isLand ? innerW * 0.5 : innerW;
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, isLand ? 50 * s : 60 * s, 34 * s, 4);
    const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 2);
    const stackZoneH = isLand ? cardH * 0.5 : cardH * 0.36;
    parts.push(renderCoverTypographyStack({
      x: cardX + inPad,
      width: textW,
      zoneTop: innerTop,
      zoneH: stackZoneH,
      vBias: 0.42,
      align: isCentered && !isLand ? 'middle' : 'start',
      kickerText,
      titleLines: tLines,
      titleSize: tSz,
      titleFontAttr,
      subLines: sLines,
      subSize,
      isCentered: isCentered && !isLand,
      isTrack,
      s,
      inks: {
        kicker: pal.accent,
        pillBg: pal.canvasBg,
        pillBorder: pal.surfaceBorder,
        title: pal.inkStrong,
        sub: pal.body,
        rule: goldCol,
      },
    }));

    const chips = (cov.metrics || []).slice(0, 3);
    while (chips.length < 3) {
      chips.push({ value: `${chips.length + 1}0${chips.length + 1}`, label: payload.keywordName });
    }
    const chipY = innerTop + stackZoneH + 18 * s;
    const chipH = Math.max(58 * s, Math.min(96 * s, cardH * 0.18));
    const chipGap = 12 * s;
    const chipW = (innerW - chipGap * 2) / 3;
    chips.forEach((m, i) => {
      const cx = cardX + inPad + i * (chipW + chipGap);
      parts.push(`<rect x="${cx.toFixed(1)}" y="${chipY.toFixed(1)}" width="${chipW.toFixed(1)}" height="${chipH.toFixed(1)}" rx="14" fill="${esc(pal.canvasBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(chipY + chipH * 0.48).toFixed(1)}" font-size="${Math.max(18, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(i === 0 ? pal.accent : i === 1 ? pal.secondary : goldCol)}" font-family="${fontFamilyFor('title', tk)}">${esc(m.value)}</text>`);
      const label = m.label.length > 22 ? `${m.label.slice(0, 21)}…` : m.label;
      parts.push(`<text x="${(cx + 14 * s).toFixed(1)}" y="${(chipY + chipH * 0.78).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(label)}</text>`);
    });

    const chartY = chipY + chipH + 18 * s;
    const chartH = Math.max(40 * s, cardY + cardH - chartY - 52 * s);
    if (chartH > 30 * s) {
      const barN = 7;
      const barGap = 10 * s;
      const barW = (innerW - barGap * (barN - 1)) / barN;
      const heights = [0.36, 0.52, 0.44, 0.7, 0.58, 0.86, 0.96];
      heights.forEach((f, i) => {
        const bh = chartH * f;
        const bx = cardX + inPad + i * (barW + barGap);
        parts.push(`<rect x="${bx.toFixed(1)}" y="${(chartY + chartH - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(6, barW / 3).toFixed(1)}" fill="${esc(i >= 5 ? pal.accent : i % 2 === 0 ? pal.secondary : goldCol)}" fill-opacity="${i >= 5 ? 0.95 : 0.55}"/>`);
      });
      parts.push(`<line x1="${(cardX + inPad).toFixed(1)}" y1="${(chartY + chartH).toFixed(1)}" x2="${(cardX + inPad + innerW).toFixed(1)}" y2="${(chartY + chartH).toFixed(1)}" stroke="${esc(pal.ink)}" stroke-opacity="0.35" stroke-width="1.5"/>`);
    }

    const footY = cardY + cardH - 18 * s;
    parts.push(`<text x="${(cardX + inPad).toFixed(1)}" y="${footY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(cardX + cardW - inPad).toFixed(1)}" y="${footY.toFixed(1)}" text-anchor="end" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} · ${esc(aspect.ratioText)}</text>`);
  } else if (coverStyle === 'index') {
    const textW = usableW;
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 58 * s, 34 * s, 3);
    const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 2);
    parts.push(renderCoverTypographyStack({
      x: padX,
      width: textW,
      zoneTop: contentStartY,
      zoneH: availH * 0.4,
      vBias: 0.4,
      align: isCentered ? 'middle' : 'start',
      kickerText,
      titleLines: tLines,
      titleSize: tSz,
      titleFontAttr,
      subLines: sLines,
      subSize,
      isCentered,
      isTrack,
      s,
      inks: { kicker: pal.accent, pillBg: pal.canvasBg, pillBorder: pal.surfaceBorder, title: pal.inkStrong, sub: pal.body, rule: pal.accent },
    }));

    const rowsTop = contentStartY + availH * 0.44;
    const entries = (payload.infographic?.pillars || []).slice(0, 4);
    const rowH = Math.min(48 * s, (availH * 0.32) / Math.max(1, entries.length));
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${rowsTop.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${rowsTop.toFixed(1)}" stroke="${esc(pal.ink)}" stroke-width="2" stroke-opacity="0.55"/>`);
    entries.forEach((p, i) => {
      const ry = rowsTop + (i + 1) * rowH - rowH * 0.3;
      parts.push(`<text x="${padX.toFixed(1)}" y="${ry.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${String(i + 1).padStart(2, '0')}</text>`);
      parts.push(`<text x="${(padX + 34 * s).toFixed(1)}" y="${ry.toFixed(1)}" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="Segoe UI, sans-serif">${esc(p.title)}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${ry.toFixed(1)}" text-anchor="end" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(p.code || '')}</text>`);
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(ry + 10 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(ry + 10 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);
    });

    const stripY = contentStartY + availH - 64 * s;
    const metrics = (cov.metrics || []).slice(0, 3);
    metrics.forEach((m, i) => {
      const mx = padX + i * (usableW / Math.max(1, metrics.length));
      parts.push(`<text x="${mx.toFixed(1)}" y="${(stripY + 18 * s).toFixed(1)}" font-size="${Math.max(18, 24 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="${fontFamilyFor('title', tk)}">${esc(m.value)}</text>`);
      parts.push(`<text x="${mx.toFixed(1)}" y="${(stripY + 38 * s).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(m.label)}</text>`);
    });
    parts.push(`<text x="${(w - padX).toFixed(1)}" y="${(stripY + 18 * s).toFixed(1)}" text-anchor="end" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.secondary)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} · ${esc(aspect.ratioText)}</text>`);
  } else if (coverStyle === 'frame') {
    const fm = 24 * s;
    parts.push(`<rect x="${fm.toFixed(1)}" y="${fm.toFixed(1)}" width="${(w - 2 * fm).toFixed(1)}" height="${(h - 2 * fm).toFixed(1)}" fill="none" stroke="${esc(pal.ink)}" stroke-width="${Math.max(2, 2.5 * s).toFixed(1)}" stroke-opacity="0.5"/>`);
    parts.push(`<rect x="${(fm + 8 * s).toFixed(1)}" y="${(fm + 8 * s).toFixed(1)}" width="${(w - 2 * (fm + 8 * s)).toFixed(1)}" height="${(h - 2 * (fm + 8 * s)).toFixed(1)}" fill="none" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);
    [
      [fm, fm, 1, 1],
      [w - fm, fm, -1, 1],
      [fm, h - fm, 1, -1],
      [w - fm, h - fm, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      parts.push(`<path d="M${cx.toFixed(1)} ${(cy + 22 * s * dy).toFixed(1)} L${cx.toFixed(1)} ${cy.toFixed(1)} L${(cx + 22 * s * dx).toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${esc(pal.accent)}" stroke-width="${Math.max(2, 3 * s).toFixed(1)}"/>`);
    });

    const textW = usableW * 0.84;
    const bx = padX + (usableW - textW) / 2;
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 64 * s, 36 * s, 4);
    const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 2);
    parts.push(renderCoverTypographyStack({
      x: bx,
      width: textW,
      zoneTop: contentStartY + availH * 0.08,
      zoneH: availH * 0.56,
      vBias: 0.42,
      align: 'middle',
      kickerText,
      titleLines: tLines,
      titleSize: tSz,
      titleFontAttr,
      subLines: sLines,
      subSize,
      isCentered: true,
      isTrack: false,
      s,
      inks: { kicker: pal.accent, pillBg: pal.surfaceBg, pillBorder: pal.surfaceBorder, title: pal.inkStrong, sub: pal.body, rule: pal.gold || pal.accent },
    }));
    parts.push(renderCoverAbstractArt({
      slug: payload.keywordSlug,
      composition: comp,
      x: bx,
      y: contentStartY + availH * 0.64,
      w: textW,
      h: availH * 0.2,
      pal,
      s,
      opacity: 0.9,
    }));
    const footY = h - fm - 18 * s;
    parts.push(`<text x="${(fm + 18 * s).toFixed(1)}" y="${footY.toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(w - fm - 18 * s).toFixed(1)}" y="${footY.toFixed(1)}" text-anchor="end" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} · ${esc(aspect.ratioText)}</text>`);
  } else if (coverStyle === 'quote-card') {
    const cardX = padX;
    const cardW = usableW;
    const cardY = contentStartY + 10 * s;
    const cardH = availH - 18 * s;
    const inX = cardX + 56 * s;
    const textW = cardW - 112 * s;
    parts.push(`<rect x="${cardX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${cardW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.6"/>`);
    parts.push(`<text x="${inX.toFixed(1)}" y="${(cardY + 118 * s).toFixed(1)}" font-size="${(210 * s).toFixed(1)}" font-weight="900" font-family="Georgia, serif" fill="${esc(pal.accent)}" fill-opacity="0.15">“</text>`);
    parts.push(`<text x="${(inX + 8 * s).toFixed(1)}" y="${(cardY + 62 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.5" font-family="Segoe UI, sans-serif">${esc(kickerText.toUpperCase())}</text>`);
    const { lines: qLines, fontSize: qSz } = fitCoverHeadline(titleText, textW, isLand ? 58 * s : 66 * s, 36 * s, 4);
    const qStartY = cardY + 158 * s;
    parts.push(tspans(qLines, inX, qStartY, qSz * 1.12, qSz, pal.inkStrong, 800, 'start', "font-family=\"Georgia, 'Times New Roman', serif\""));
    const qSubLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
    const qSubY = qStartY + Math.max(0, qLines.length - 1) * qSz * 1.12 + 46 * s;
    parts.push(tspans(qSubLines, inX, qSubY, subSize * 1.34, subSize, pal.body, 500));
    const qRuleY = qSubY + Math.max(0, qSubLines.length - 1) * subSize * 1.34 + 30 * s;
    parts.push(`<line x1="${inX.toFixed(1)}" y1="${qRuleY.toFixed(1)}" x2="${(cardX + cardW - 56 * s).toFixed(1)}" y2="${qRuleY.toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
    const qMets = (cov.metrics || []).slice(0, 3);
    qMets.forEach((m, i) => {
      const mx = inX + i * (textW / Math.max(1, qMets.length));
      parts.push(`<text x="${mx.toFixed(1)}" y="${(qRuleY + 46 * s).toFixed(1)}" font-size="${Math.max(20, 28 * s).toFixed(1)}" font-weight="900" fill="${esc(i === 0 ? pal.accent : i === 1 ? pal.secondary : pal.gold || pal.accent)}" font-family="${fontFamilyFor('title', tk)}">${esc(m.value)}</text>`);
      parts.push(`<text x="${mx.toFixed(1)}" y="${(qRuleY + 66 * s).toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(m.label)}</text>`);
    });
    parts.push(`<text x="${inX.toFixed(1)}" y="${(cardY + cardH - 24 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.1" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(cardX + cardW - 56 * s).toFixed(1)}" y="${(cardY + cardH - 24 * s).toFixed(1)}" text-anchor="end" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} · ${esc(aspect.ratioText)}</text>`);
  } else if (coverStyle === 'masthead') {
    // Broadsheet Masthead Edition: Newspaper banner + double rules + keyword-bespoke Masthead artwork
    const barCol = isClash ? pal.secondary : pal.accent;
    const onBarInk = contrastTextOn(barCol);
    const barH = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${barH.toFixed(1)}" rx="8" fill="${esc(barCol)}"/>`);
    parts.push(`<text x="${(padX + 18 * s).toFixed(1)}" y="${(contentStartY + barH * 0.66).toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="900" fill="${esc(onBarInk)}" letter-spacing="1.6" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} EDITION</text>`);
    parts.push(`<text x="${(w - padX - 18 * s).toFixed(1)}" y="${(contentStartY + barH * 0.66).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(onBarInk)}" fill-opacity="0.9" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + barH + 8 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + barH + 8 * s).toFixed(1)}" stroke="${esc(pal.inkStrong)}" stroke-width="2.2"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + barH + 14 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + barH + 14 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1"/>`);

    const bodyTop = contentStartY + barH + 26 * s;
    const bodyH = Math.max(180 * s, chrome.botY - bodyTop - 16 * s);
    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + 28 * s;
      const rightW = usableW - textW - 28 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: bodyTop,
        zoneH: bodyH - 12 * s,
        vBias: 0.44,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${bodyTop.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(bodyH - 18 * s).toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${bodyTop.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(8 * s).toFixed(1)}" rx="4" fill="${esc(pal.secondary)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'masthead',
        x: rightX + 16 * s,
        y: bodyTop + 22 * s,
        w: rightW - 32 * s,
        h: bodyH - 54 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * 0.96;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: bodyTop,
        zoneH: bodyH * 0.48,
        vBias: 0.36,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      const plateY = bodyTop + bodyH * 0.51;
      const plateH = bodyH * 0.39;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${plateY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${plateH.toFixed(1)}" rx="18" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${plateY.toFixed(1)}" width="${(10 * s).toFixed(1)}" height="${plateH.toFixed(1)}" rx="5" fill="${esc(barCol)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'masthead',
        x: padX + 26 * s,
        y: plateY + 14 * s,
        w: usableW - 44 * s,
        h: plateH - 28 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      const sigY = chrome.botY - 14 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(sigY - 24 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(sigY - 24 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 15 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
    }
  } else if (coverStyle === 'monograph') {
    // High-Contrast Statement Monograph Edition
    const slabBg = tk.isDark
      ? mixHex(pal.accent, '#090D16', 0.56)
      : mixHex(pal.inkStrong, pal.accent, 0.24);
    const onMono = contrastTextOn(slabBg);
    const useCustomMonoInk =
      Boolean(tk.hasInkOverride) && Math.abs(hexLuma255(pal.inkStrong) - hexLuma255(slabBg)) >= 42;
    const monoTextInk = useCustomMonoInk ? pal.inkStrong : onMono;
    const monoSubInk = useCustomMonoInk ? mixHex(pal.inkStrong, slabBg, 0.14) : mixHex(onMono, slabBg, 0.16);
    const bump = (col: string) =>
      onMono === '#FFFFFF'
        ? mixHex(col, '#FFFFFF', contrastTextOn(col) === '#0F172A' ? 0.14 : 0.44)
        : mixHex(col, '#0F172A', 0.25);
    const monoGold = bump(pal.gold || pal.accent);
    const monoPal: typeof pal = {
      ...pal,
      canvasBg: slabBg,
      canvasBgAlt: mixHex(slabBg, onMono, 0.08),
      surfaceBg: mixHex(slabBg, onMono, 0.1),
      surfaceBorder: mixHex(slabBg, onMono, 0.26),
      ink: monoTextInk,
      inkStrong: monoTextInk,
      body: monoSubInk,
      muted: mixHex(onMono, slabBg, 0.34),
      accent: bump(pal.accent),
      secondary: bump(pal.secondary),
      gold: monoGold,
      hairline: mixHex(slabBg, onMono, 0.22),
    };
    const cardH = availH - 8 * s;
    const inPad = 42 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(slabBg)}"/>`);
    parts.push(`<rect x="${(padX + 16 * s).toFixed(1)}" y="${(contentStartY + 16 * s).toFixed(1)}" width="${(usableW - 32 * s).toFixed(1)}" height="${(cardH - 32 * s).toFixed(1)}" rx="16" fill="none" stroke="${esc(monoGold)}" stroke-opacity="0.45" stroke-width="1.5"/>`);
    const pillBgM = mixHex(slabBg, onMono, 0.14);
    const pillBdM = mixHex(slabBg, onMono, 0.34);

    if (isLand) {
      const textW = usableW * 0.52;
      const rightX = padX + textW + inPad + 14 * s;
      const rightW = usableW - textW - inPad * 2 - 14 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 26 * s,
        zoneH: cardH - 52 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: monoTextInk,
          pillBg: pillBgM,
          pillBorder: pillBdM,
          title: monoTextInk,
          sub: monoPal.body,
          rule: monoGold,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'monograph',
        x: rightX,
        y: contentStartY + 38 * s,
        w: rightW,
        h: cardH - 76 * s,
        pal: monoPal,
        s,
        opacity: 0.98,
      }));
    } else {
      const textW = usableW - 2 * inPad;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 60 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX + inPad,
        width: textW,
        zoneTop: contentStartY + 34 * s,
        zoneH: cardH * 0.48,
        vBias: 0.4,
        align: 'middle',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: true,
        isTrack: false,
        s,
        inks: {
          kicker: monoGold,
          pillBg: pillBgM,
          pillBorder: pillBdM,
          title: monoTextInk,
          sub: monoPal.body,
          rule: monoGold,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'monograph',
        x: padX + inPad,
        y: contentStartY + cardH * 0.52,
        w: textW,
        h: cardH * 0.34,
        pal: monoPal,
        s,
        opacity: 0.98,
      }));
      const footY = contentStartY + cardH - 34 * s;
      parts.push(`<text x="${(w * 0.5).toFixed(1)}" y="${footY.toFixed(1)}" font-size="${Math.max(12, 15 * s).toFixed(1)}" font-weight="800" fill="${esc(monoGold)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} MONOGRAPH · ${esc(badgeTag)}</text>`);
    }
  } else if (coverStyle === 'blueprint') {
    // Architectural Keyword Plate with corner registration brackets & vertical left spine
    const arm = 24 * s;
    const bx0 = padX;
    const by0 = contentStartY;
    const bx1 = w - padX;
    const by1 = chrome.botY - 10 * s;
    const bhFull = Math.max(200 * s, by1 - by0);
    const bkAttr = `fill="none" stroke="${esc(pal.accent)}" stroke-width="${(3 * s).toFixed(1)}" stroke-linecap="square"`;
    parts.push(`<polyline points="${(bx0 + arm).toFixed(1)},${by0.toFixed(1)} ${bx0.toFixed(1)},${by0.toFixed(1)} ${bx0.toFixed(1)},${(by0 + arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx1 - arm).toFixed(1)},${by0.toFixed(1)} ${bx1.toFixed(1)},${by0.toFixed(1)} ${bx1.toFixed(1)},${(by0 + arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx0 + arm).toFixed(1)},${by1.toFixed(1)} ${bx0.toFixed(1)},${by1.toFixed(1)} ${bx0.toFixed(1)},${(by1 - arm).toFixed(1)}" ${bkAttr}/>`);
    parts.push(`<polyline points="${(bx1 - arm).toFixed(1)},${by1.toFixed(1)} ${bx1.toFixed(1)},${by1.toFixed(1)} ${bx1.toFixed(1)},${(by1 - arm).toFixed(1)}" ${bkAttr}/>`);

    const spineW = 44 * s;
    const spineMidX = bx0 + 20 * s;
    const spineMidY = by0 + bhFull * 0.5;
    parts.push(`<line x1="${(bx0 + spineW).toFixed(1)}" y1="${(by0 + 14 * s).toFixed(1)}" x2="${(bx0 + spineW).toFixed(1)}" y2="${(by1 - 14 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="2.2"/>`);
    parts.push(`<text x="${spineMidX.toFixed(1)}" y="${spineMidY.toFixed(1)}" transform="rotate(-90 ${spineMidX.toFixed(1)} ${spineMidY.toFixed(1)})" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" text-anchor="middle" letter-spacing="2" font-family="Segoe UI, sans-serif">PLATE · ${esc(payload.meta.issueCode)} · ${esc(badgeTag)}</text>`);

    const mainX = bx0 + spineW + 24 * s;
    const mainW = Math.max(180 * s, usableW - spineW - 36 * s);

    if (isLand) {
      const textW = mainW * 0.5;
      const plateX = mainX + textW + 24 * s;
      const plateW = mainW - textW - 24 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 54 * s, 34 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: textW,
        zoneTop: by0 + 16 * s,
        zoneH: bhFull - 32 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.secondary,
        },
      }));
      parts.push(`<rect x="${plateX.toFixed(1)}" y="${(by0 + 18 * s).toFixed(1)}" width="${plateW.toFixed(1)}" height="${(bhFull - 36 * s).toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="1.8" stroke-dasharray="7 4"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'blueprint',
        x: plateX + 14 * s,
        y: by0 + 30 * s,
        w: plateW - 28 * s,
        h: bhFull - 86 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<text x="${(plateX + 18 * s).toFixed(1)}" y="${(by1 - 30 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
    } else {
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, mainW, 60 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(mainW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: mainW,
        zoneTop: by0 + 16 * s,
        zoneH: bhFull * 0.48,
        vBias: 0.42,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.secondary,
        },
      }));
      const specY = by0 + bhFull * 0.52;
      const specH = bhFull * 0.4;
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${specY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${specH.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.accent)}" stroke-width="1.8" stroke-dasharray="8 5"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        variant: 'blueprint',
        x: mainX + 18 * s,
        y: specY + 14 * s,
        w: mainW - 36 * s,
        h: specH - 52 * s,
        pal,
        s,
        opacity: 0.96,
      }));
      parts.push(`<line x1="${(mainX + 18 * s).toFixed(1)}" y1="${(specY + specH - 36 * s).toFixed(1)}" x2="${(mainX + mainW - 18 * s).toFixed(1)}" y2="${(specY + specH - 36 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<text x="${(mainX + 18 * s).toFixed(1)}" y="${(specY + specH - 14 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">SPECIMEN · ${esc(badgeTag)}</text>`);
      parts.push(`<text x="${(mainX + mainW - 18 * s).toFixed(1)}" y="${(specY + specH - 14 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())}</text>`);
    }
  } else if (coverStyle === 'diagonal') {
    const sashFill = mixHex(pal.accent, pal.secondary, 0.25);
    const goldBar = pal.gold || pal.secondary;
    if (isLand) {
      const xTop = w * 0.56;
      const xBot = w * 0.44;
      parts.unshift(
        `<polygon points="${xTop.toFixed(1)},0 ${w},0 ${w},${chrome.botY.toFixed(1)} ${xBot.toFixed(1)},${chrome.botY.toFixed(1)}" fill="${esc(sashFill)}" fill-opacity="0.93"/>`,
        `<line x1="${(xTop - 10 * s).toFixed(1)}" y1="0" x2="${(xBot - 10 * s).toFixed(1)}" y2="${chrome.botY.toFixed(1)}" stroke="${esc(goldBar)}" stroke-width="${(5 * s).toFixed(1)}"/>`
      );
      const textW = usableW * 0.46;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 20 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldBar,
        },
      }));
      const cardX = w * 0.58;
      const cardW = w - padX - cardX;
      const cardY = contentStartY + 26 * s;
      const cardH = availH - 52 * s;
      parts.push(`<rect x="${cardX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${cardW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(pal.surfaceBg)}" stroke="${esc(goldBar)}" stroke-width="2.2" fill-opacity="0.96"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: cardX + 20 * s,
        y: cardY + 20 * s,
        w: cardW - 40 * s,
        h: cardH - 40 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const yLeft = contentStartY + availH * 0.54;
      const yRight = contentStartY + availH * 0.42;
      parts.push(`<polygon points="0,${yLeft.toFixed(1)} ${w},${yRight.toFixed(1)} ${w},${chrome.botY.toFixed(1)} 0,${chrome.botY.toFixed(1)}" fill="${esc(sashFill)}" fill-opacity="0.93"/>`);
      parts.push(`<line x1="0" y1="${(yLeft - 10 * s).toFixed(1)}" x2="${w}" y2="${(yRight - 10 * s).toFixed(1)}" stroke="${esc(goldBar)}" stroke-width="${(5 * s).toFixed(1)}"/>`);
      const textW = usableW * 0.94;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 62 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY + 4 * s,
        zoneH: availH * 0.46,
        vBias: 0.36,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldBar,
        },
      }));
      const cardY = contentStartY + availH * 0.53;
      const cardH = availH * 0.41;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${cardY.toFixed(1)}" width="${usableW.toFixed(1)}" height="${cardH.toFixed(1)}" rx="24" fill="${esc(pal.surfaceBg)}" stroke="${esc(goldBar)}" stroke-width="2.2" fill-opacity="0.97"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + 24 * s,
        y: cardY + 18 * s,
        w: usableW - 48 * s,
        h: cardH - 48 * s,
        pal,
        s,
        opacity: 0.95,
      }));
      parts.push(`<text x="${(padX + 24 * s).toFixed(1)}" y="${(cardY + cardH - 16 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
      parts.push(`<text x="${(w - padX - 24 * s).toFixed(1)}" y="${(cardY + cardH - 16 * s).toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)}</text>`);
    }
  } else if (coverStyle === 'sidebar') {
    const railBg = tk.isDark ? mixHex(pal.accent, '#090D16', 0.42) : mixHex(pal.inkStrong, pal.accent, 0.22);
    const onRail = contrastTextOn(railBg);
    const railGold = pal.gold || pal.secondary;
    const railW = Math.max(96 * s, usableW * (isLand ? 0.17 : 0.21));
    const railH = availH - 8 * s;
    parts.push(`<rect x="${padX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${railW.toFixed(1)}" height="${railH.toFixed(1)}" rx="18" fill="${esc(railBg)}"/>`);
    parts.push(`<rect x="${(padX + railW - 6 * s).toFixed(1)}" y="${(contentStartY + 18 * s).toFixed(1)}" width="${(6 * s).toFixed(1)}" height="${(railH - 36 * s).toFixed(1)}" rx="3" fill="${esc(railGold)}"/>`);
    const railCx = padX + (railW - 6 * s) / 2;
    const railCy = contentStartY + railH * 0.5;
    parts.push(`<text x="${railCx.toFixed(1)}" y="${(contentStartY + 38 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="900" fill="${esc(railGold)}" text-anchor="middle" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<text x="${railCx.toFixed(1)}" y="${railCy.toFixed(1)}" transform="rotate(-90 ${railCx.toFixed(1)} ${railCy.toFixed(1)})" font-size="${Math.max(14, 18 * s).toFixed(1)}" font-weight="900" fill="${esc(onRail)}" text-anchor="middle" letter-spacing="2.2" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} · ${esc(badgeTag)}</text>`);
    parts.push(`<text x="${railCx.toFixed(1)}" y="${(contentStartY + railH - 22 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(onRail)}" fill-opacity="0.78" text-anchor="middle" font-family="Segoe UI, sans-serif">${esc(totalSlides)} SLIDES</text>`);

    const mainX = padX + railW + 24 * s;
    const mainW = usableW - railW - 24 * s;
    if (isLand) {
      const colW = mainW * 0.54;
      const artX = mainX + colW + 20 * s;
      const artW = mainW - colW - 20 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, colW, 54 * s, 34 * s, 4);
      const sLines = wrapLines(subText, Math.max(16, Math.floor(colW / (subSize * 0.54))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: colW,
        zoneTop: contentStartY,
        zoneH: railH,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: railGold,
        },
      }));
      parts.push(`<rect x="${artX.toFixed(1)}" y="${contentStartY.toFixed(1)}" width="${artW.toFixed(1)}" height="${railH.toFixed(1)}" rx="20" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: artX + 14 * s,
        y: contentStartY + 18 * s,
        w: artW - 28 * s,
        h: railH - 36 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, mainW, 58 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(mainW / (subSize * 0.54))), 3);
      parts.push(renderCoverTypographyStack({
        x: mainX,
        width: mainW,
        zoneTop: contentStartY,
        zoneH: railH * 0.53,
        vBias: 0.4,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: railGold,
        },
      }));
      const boxY = contentStartY + railH * 0.57;
      const boxH = railH * 0.43;
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="20" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.8"/>`);
      parts.push(`<rect x="${mainX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${mainW.toFixed(1)}" height="${(6 * s).toFixed(1)}" rx="3" fill="${esc(pal.accent)}"/>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: mainX + 16 * s,
        y: boxY + 20 * s,
        w: mainW - 32 * s,
        h: boxH - 36 * s,
        pal,
        s,
        opacity: 0.95,
      }));
    }
  } else if (coverStyle === 'journal') {
    const jSerif = `font-family="Georgia, 'Times New Roman', serif"`;
    const goldCol = pal.gold || pal.secondary;
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${contentStartY.toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${contentStartY.toFixed(1)}" stroke="${esc(pal.inkStrong)}" stroke-width="3"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(contentStartY + 6 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(contentStartY + 6 * s).toFixed(1)}" stroke="${esc(pal.accent)}" stroke-width="1.2"/>`);
    const metaY = contentStartY + 30 * s;
    parts.push(`<text x="${padX.toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
    parts.push(`<text x="${(w * 0.5).toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14.5 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" text-anchor="middle" letter-spacing="1.8" font-family="Segoe UI, sans-serif">${esc(payload.keywordName.toUpperCase())} REPORT</text>`);
    parts.push(`<text x="${(w - padX).toFixed(1)}" y="${metaY.toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.meta.issueCode)}</text>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(metaY + 12 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(metaY + 12 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.5"/>`);

    const headY = metaY + 26 * s;
    const headMaxH = availH * (isLand ? 0.34 : 0.38);
    const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, usableW, (isLand ? 54 : 62) * s, 34 * s, 3);
    const lh = tSz * 1.12;
    parts.push(tspans(tLines, padX, headY + tSz * 0.9, lh, tSz, pal.inkStrong, 900, 'start', jSerif));
    const divY = Math.min(headY + headMaxH, headY + tLines.length * lh + 18 * s);
    parts.push(`<rect x="${padX.toFixed(1)}" y="${divY.toFixed(1)}" width="${(96 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(pal.accent)}"/>`);
    parts.push(`<rect x="${(padX + 104 * s).toFixed(1)}" y="${divY.toFixed(1)}" width="${(48 * s).toFixed(1)}" height="${(5 * s).toFixed(1)}" rx="2.5" fill="${esc(goldCol)}"/>`);
    parts.push(`<line x1="${padX.toFixed(1)}" y1="${(divY + 14 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(divY + 14 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.4"/>`);

    const colsY = divY + 28 * s;
    const colsH = Math.max(160 * s, chrome.botY - colsY - 18 * s);
    const leftW = usableW * 0.44;
    const rightX = padX + leftW + 24 * s;
    const rightW = usableW - leftW - 24 * s;
    parts.push(`<line x1="${(padX + leftW + 12 * s).toFixed(1)}" y1="${colsY.toFixed(1)}" x2="${(padX + leftW + 12 * s).toFixed(1)}" y2="${(colsY + colsH).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);

    // Left column abstract brief + kicker tag
    parts.push(`<text x="${padX.toFixed(1)}" y="${(colsY + 18 * s).toFixed(1)}" font-size="${Math.max(12, 14 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.secondary)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(kickerText.toUpperCase())}</text>`);
    const absLines = wrapLines(subText, Math.max(16, Math.floor(leftW / (subSize * 0.54))), 6);
    parts.push(tspans(absLines, padX, colsY + 52 * s, subSize * 1.32, subSize, pal.body, 500));
    const metric0 = cov.metrics?.[0];
    if (metric0 && colsH > 220 * s) {
      const mY = colsY + colsH - 72 * s;
      parts.push(`<rect x="${padX.toFixed(1)}" y="${mY.toFixed(1)}" width="${leftW.toFixed(1)}" height="${(68 * s).toFixed(1)}" rx="12" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.5"/>`);
      parts.push(`<text x="${(padX + 16 * s).toFixed(1)}" y="${(mY + 32 * s).toFixed(1)}" font-size="${Math.max(20, 26 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.accent)}" font-family="Segoe UI, sans-serif">${esc(metric0.value)}</text>`);
      parts.push(`<text x="${(padX + 16 * s).toFixed(1)}" y="${(mY + 54 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${esc(metric0.label.slice(0, 32))}</text>`);
    }

    // Right column figure box
    parts.push(`<rect x="${rightX.toFixed(1)}" y="${colsY.toFixed(1)}" width="${rightW.toFixed(1)}" height="${colsH.toFixed(1)}" rx="14" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1.6"/>`);
    parts.push(`<rect x="${rightX.toFixed(1)}" y="${colsY.toFixed(1)}" width="${rightW.toFixed(1)}" height="${(30 * s).toFixed(1)}" rx="6" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
    parts.push(`<text x="${(rightX + 14 * s).toFixed(1)}" y="${(colsY + 20 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.secondary)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">FIGURE 01 · ${esc(badgeTag)}</text>`);
    parts.push(renderCoverAbstractArt({
      slug: payload.keywordSlug,
      composition: comp,
      variant: 'masthead',
      x: rightX + 14 * s,
      y: colsY + 42 * s,
      w: rightW - 28 * s,
      h: colsH - 56 * s,
      pal,
      s,
      opacity: 0.96,
    }));
  } else if (coverStyle === 'badge') {
    const goldCol = pal.gold || pal.secondary;
    if (isLand) {
      const textW = usableW * 0.48;
      const rightX = padX + textW + 26 * s;
      const rightW = usableW - textW - 26 * s;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 56 * s, 36 * s, 4);
      const sLines = wrapLines(subText, Math.max(18, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 18 * s,
        vBias: 0.48,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: mixHex(pal.accent, pal.canvasBg, 0.86),
          pillBorder: pal.accent,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldCol,
        },
      }));
      parts.push(`<rect x="${(rightX + 8 * s).toFixed(1)}" y="${(contentStartY + 18 * s).toFixed(1)}" width="${rightW.toFixed(1)}" height="${(availH - 28 * s).toFixed(1)}" rx="28" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
      parts.push(`<rect x="${rightX.toFixed(1)}" y="${(contentStartY + 10 * s).toFixed(1)}" width="${rightW.toFixed(1)}" height="${(availH - 28 * s).toFixed(1)}" rx="28" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      [pal.accent, goldCol, pal.secondary].forEach((dotC, di) => {
        parts.push(`<circle cx="${(rightX + 24 * s + di * 16 * s).toFixed(1)}" cy="${(contentStartY + 32 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dotC)}"/>`);
      });
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX + 20 * s,
        y: contentStartY + 48 * s,
        w: rightW - 40 * s,
        h: availH - 80 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * 0.92;
      const blockX = padX + (usableW - textW) / 2;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 64 * s, 38 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: blockX,
        width: textW,
        zoneTop: contentStartY + 4 * s,
        zoneH: availH * 0.48,
        vBias: 0.44,
        align: 'middle',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: true,
        isTrack: false,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: mixHex(pal.accent, pal.canvasBg, 0.86),
          pillBorder: pal.accent,
          title: pal.inkStrong,
          sub: pal.body,
          rule: goldCol,
        },
      }));
      const boxW = usableW * 0.86;
      const boxX = padX + (usableW - boxW) / 2;
      const boxY = contentStartY + availH * 0.52;
      const boxH = availH * 0.40;
      parts.push(`<rect x="${(boxX + 10 * s).toFixed(1)}" y="${(boxY + 10 * s).toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="28" fill="${esc(pal.secondary)}" fill-opacity="0.14"/>`);
      parts.push(`<rect x="${boxX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="28" fill="${esc(pal.surfaceBg)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="2"/>`);
      [pal.accent, goldCol, pal.secondary].forEach((dotC, di) => {
        parts.push(`<circle cx="${(boxX + 26 * s + di * 16 * s).toFixed(1)}" cy="${(boxY + 24 * s).toFixed(1)}" r="${(5 * s).toFixed(1)}" fill="${esc(dotC)}"/>`);
      });
      parts.push(`<text x="${(boxX + boxW - 24 * s).toFixed(1)}" y="${(boxY + 28 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(badgeTag)}</text>`);
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: boxX + 22 * s,
        y: boxY + 42 * s,
        w: boxW - 44 * s,
        h: boxH - 58 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    }
  } else {
    // 'hero': Minimal Architectural Title Cover
    if (isLand) {
      const textW = usableW * 0.54;
      const rightX = padX + usableW * 0.58;
      const rightW = usableW * 0.42;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 60 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: padX,
        width: textW,
        zoneTop: contentStartY,
        zoneH: availH - 28 * s,
        vBias: 0.46,
        align: 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered: false,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: rightX,
        y: contentStartY + 12 * s,
        w: rightW,
        h: availH - 36 * s,
        pal,
        s,
        opacity: 0.96,
      }));
    } else {
      const textW = usableW * (isCentered ? 0.9 : 0.92);
      const blockX = padX + (usableW - textW) / 2;
      const { lines: tLines, fontSize: tSz } = fitCoverHeadline(titleText, textW, 66 * s, 40 * s, 4);
      const sLines = wrapLines(subText, Math.max(20, Math.floor(textW / (subSize * 0.53))), 3);
      parts.push(renderCoverTypographyStack({
        x: isCentered ? blockX : padX,
        width: textW,
        zoneTop: contentStartY + 8 * s,
        zoneH: availH * 0.52,
        vBias: 0.42,
        align: isCentered ? 'middle' : 'start',
        kickerText,
        titleLines: tLines,
        titleSize: tSz,
        titleFontAttr,
        subLines: sLines,
        subSize,
        isCentered,
        isTrack,
        s,
        inks: {
          kicker: pal.accent,
          pillBg: pal.surfaceBg,
          pillBorder: pal.surfaceBorder,
          title: pal.inkStrong,
          sub: pal.body,
          rule: pal.gold || pal.accent,
        },
      }));
      parts.push(renderCoverAbstractArt({
        slug: payload.keywordSlug,
        composition: comp,
        x: padX + usableW * 0.06,
        y: contentStartY + availH * 0.56,
        w: usableW * 0.88,
        h: availH * 0.34,
        pal,
        s,
        opacity: 0.92,
      }));
      const sigY = chrome.botY - 18 * s;
      parts.push(`<line x1="${padX.toFixed(1)}" y1="${(sigY - 28 * s).toFixed(1)}" x2="${(w - padX).toFixed(1)}" y2="${(sigY - 28 * s).toFixed(1)}" stroke="${esc(pal.hairline)}" stroke-width="1.2"/>`);
      parts.push(`<rect x="${padX.toFixed(1)}" y="${(sigY - 30 * s).toFixed(1)}" width="${(48 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(pal.secondary)}"/>`);
      parts.push(`<rect x="${(padX + 54 * s).toFixed(1)}" y="${(sigY - 30 * s).toFixed(1)}" width="${(28 * s).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="2" fill="${esc(pal.gold || pal.accent)}"/>`);
      parts.push(`<text x="${padX.toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(13, 16 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.2" font-family="Segoe UI, sans-serif">${esc(payload.categoryName.toUpperCase())}</text>`);
      parts.push(`<text x="${(w - padX).toFixed(1)}" y="${sigY.toFixed(1)}" font-size="${Math.max(14, 17 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.accent)}" text-anchor="end" font-family="Segoe UI, sans-serif">${esc(payload.keywordName)} Presentation</text>`);
    }
  }

  return sanitizeSvgForRaster(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`);
}

