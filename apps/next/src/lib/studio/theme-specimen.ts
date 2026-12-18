import type { AspectSpec, BrandThemeRecord, BrandingConfig } from '@/types/studio';
import { resolveThemeTokens } from './themes';
import {
  esc,
  fontFamilyFor,
  renderBackdrop,
  renderChrome,
  renderStyledCard,
} from './svg/primitives';

export interface ThemeSpecimenOverrides {
  canvasBg?: string;
  accent?: string;
  secondary?: string;
  gold?: string;
  ink?: string;
}

export interface ThemeSpecimenOptions {
  theme: BrandThemeRecord;
  aspect: AspectSpec;
  overrides?: ThemeSpecimenOverrides;
}

/**
 * Renders the theme itself - background composition, chrome, card treatment,
 * typography and palette - with no PPT/topic content on top.
 */
export function renderThemeSpecimenSvg({
  theme,
  aspect,
  overrides = {},
}: ThemeSpecimenOptions): string {
  const { width: w, height: h } = aspect;
  const s = Math.min(w, h) / 1080;
  const tokens = resolveThemeTokens({
    theme,
    hasCustomBgImage: Boolean(theme.slide_bg_url),
    bgColorOverride: overrides.canvasBg || null,
    accentOverride: overrides.accent || null,
    secondaryOverride: overrides.secondary || null,
    goldOverride: overrides.gold || null,
    inkOverride: overrides.ink || null,
    backgroundEnabled: true,
  });
  const pal = tokens.palette;
  const padX = Math.max(34, 48 * s);
  const backdrop = renderBackdrop(w, h, tokens, theme.slide_bg_url || null, true);
  const branding: BrandingConfig = {
    brandingEnabled: true,
    backgroundEnabled: true,
    brandHandle: theme.handle || '@content.studio',
    brandName: theme.brand_name || 'Content Studio',
    brandLogoUrl: theme.logo_url || null,
    polarity: theme.polarity,
  };
  const chrome = renderChrome({
    w,
    h,
    tokens,
    branding,
    sectionLabel: 'THEME SPECIMEN',
    counterText: `${theme.polarity.toUpperCase()} · ${(theme.style_family || 'editorial').toUpperCase()}`,
    footerText: `${theme.brand_key} · ${aspect.ratioText}`,
  });

  const parts: string[] = [];
  const tFont = fontFamilyFor('title', tokens);
  const bFont = fontFamilyFor('body', tokens);
  const lFont = fontFamilyFor('label', tokens);

  const zoneTop = chrome.topY + 18 * s;
  const zoneH = Math.max(180, chrome.botY - zoneTop);
  const cardX = padX;
  const cardW = w - 2 * padX;
  const cardH = zoneH * 0.58;

  parts.push(
    renderStyledCard({
      x: cardX,
      y: zoneTop,
      w: cardW,
      h: cardH,
      rx: 20,
      strokeColor: pal.surfaceBorder,
      strokeWidth: 1.6,
      accentBarColor: pal.accent,
      pal,
      tokens,
      s,
    })
  );

  const ix = cardX + 30 * s;
  const iy = zoneTop + 34 * s;
  parts.push(
    `<text x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" letter-spacing="1.6" font-family="${lFont}">TYPE SPECIMEN · ${esc((theme.style_family || 'editorial').toUpperCase())}</text>`
  );

  const aaSize = Math.max(64, Math.min(cardH * 0.40, 150 * s));
  const aaY = zoneTop + cardH * 0.58;
  parts.push(
    `<text x="${ix.toFixed(1)}" y="${aaY.toFixed(1)}" font-size="${aaSize.toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">Aa</text>`
  );

  // Type scale column on the right of the big Aa
  const colX = cardX + cardW * 0.42;
  const rows: Array<{ label: string; font: string; size: number }> = [
    { label: 'TITLE', font: tFont, size: Math.max(30, 44 * s) },
    { label: 'BODY', font: bFont, size: Math.max(22, 30 * s) },
    { label: 'LABEL', font: lFont, size: Math.max(17, 22 * s) },
  ];
  rows.forEach((row, idx) => {
    const ry = zoneTop + cardH * (0.34 + idx * 0.2);
    parts.push(
      `<text x="${colX.toFixed(1)}" y="${(ry - row.size * 0.55).toFixed(1)}" font-size="${Math.max(9, 11 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" letter-spacing="1.4" font-family="Segoe UI, sans-serif">${row.label}</text>`
    );
    parts.push(
      `<text x="${colX.toFixed(1)}" y="${ry.toFixed(1)}" font-size="${row.size.toFixed(1)}" font-weight="800" fill="${esc(pal.inkStrong)}" font-family="${row.font}">Aa Bb 0123</text>`
    );
  });

  // Theme identity inside the card bottom
  const nameY = zoneTop + cardH - 46 * s;
  parts.push(
    `<text x="${ix.toFixed(1)}" y="${nameY.toFixed(1)}" font-size="${Math.max(20, 28 * s).toFixed(1)}" font-weight="900" fill="${esc(pal.inkStrong)}" font-family="${tFont}">${esc(theme.name)}</text>`
  );
  parts.push(
    `<text x="${ix.toFixed(1)}" y="${(nameY + 24 * s).toFixed(1)}" font-size="${Math.max(11, 13 * s).toFixed(1)}" font-weight="600" fill="${esc(pal.body)}" font-family="${bFont}">${esc(
      (theme.description || '').length > 96
        ? `${(theme.description || '').slice(0, 95)}…`
        : theme.description || ''
    )}</text>`
  );

  // Palette chips
  const palY = zoneTop + cardH + 30 * s;
  const chips: Array<{ color: string; label: string }> = [
    { color: pal.canvasBg, label: 'BG' },
    { color: pal.surfaceBg, label: 'SURFACE' },
    { color: pal.inkStrong, label: 'INK' },
    { color: pal.accent, label: 'PRIMARY' },
    { color: pal.secondary, label: 'SECOND' },
    { color: pal.gold || pal.accent, label: 'HIGHLIGHT' },
  ];
  const chipGap = 10 * s;
  const chipW = (cardW - chipGap * (chips.length - 1)) / chips.length;
  const chipH = Math.max(30, 44 * s);
  chips.forEach((chip, idx) => {
    const cx = cardX + idx * (chipW + chipGap);
    parts.push(
      `<rect x="${cx.toFixed(1)}" y="${palY.toFixed(1)}" width="${chipW.toFixed(1)}" height="${chipH.toFixed(1)}" rx="8" fill="${esc(chip.color)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1"/>`
    );
    parts.push(
      `<text x="${cx.toFixed(1)}" y="${(palY + chipH + 15 * s).toFixed(1)}" font-size="${Math.max(9, 10.5 * s).toFixed(1)}" font-weight="700" fill="${esc(pal.muted)}" font-family="Segoe UI, sans-serif">${chip.label} · ${esc(chip.color.toUpperCase())}</text>`
    );
  });

  // Config strip
  const cfgY = palY + chipH + 46 * s;
  const cfgText = [
    `PATTERN ${String(tokens.pattern || 'none').toUpperCase()}`,
    `CHROME ${String(tokens.chromeStyle || 'classic').toUpperCase()}`,
    `CARD ${String(tokens.cardStyle || 'rounded').toUpperCase()}`,
    `FONT ${String(tokens.fontStyle || 'modern-sans').toUpperCase()}`,
  ].join('  ·  ');
  parts.push(
    `<text x="${padX.toFixed(1)}" y="${cfgY.toFixed(1)}" font-size="${Math.max(10, 12 * s).toFixed(1)}" font-weight="800" fill="${esc(pal.muted)}" letter-spacing="1" font-family="${lFont}">${esc(cfgText)}</text>`
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`;
}
