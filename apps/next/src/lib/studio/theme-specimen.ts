import type { AspectSpec, BrandThemeRecord, BrandingConfig } from '@/types/studio';
import { resolveThemeTokens } from './themes';
import {
  esc,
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
 * Renders the theme itself - background composition, chrome and card treatment -
 * with no content copy or typography specimen. Pure atmosphere.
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
    sectionLabel: (theme.style_family || 'editorial').toUpperCase(),
    counterText: theme.polarity.toUpperCase(),
    footerText: theme.brand_key,
  });

  const parts: string[] = [];
  const zoneTop = chrome.topY + 20 * s;
  const zoneH = Math.max(180, chrome.botY - zoneTop);

  // Main card silhouette - shows the theme's card style with no text inside
  const cardW = (w - 2 * padX) * 0.68;
  const cardH = zoneH * 0.56;
  parts.push(
    renderStyledCard({
      x: padX,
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

  // Floating accent tile - shows the surface treatment at a second scale
  const tileW = (w - 2 * padX) * 0.26;
  const tileH = zoneH * 0.24;
  parts.push(
    renderStyledCard({
      x: w - padX - tileW,
      y: zoneTop + cardH * 0.58,
      w: tileW,
      h: tileH,
      rx: 14,
      strokeColor: pal.accent,
      strokeWidth: 1.4,
      accentBarColor: pal.secondary,
      pal,
      tokens,
      s,
    })
  );

  // Palette dots - colors only, no labels
  const dots = [pal.canvasBg, pal.surfaceBg, pal.inkStrong, pal.accent, pal.secondary, pal.gold || pal.accent];
  const dotR = Math.max(7, 11 * s);
  const dotGap = dotR * 2.6;
  dots.forEach((color, idx) => {
    parts.push(
      `<circle cx="${(padX + dotR + idx * dotGap).toFixed(1)}" cy="${(zoneTop + cardH + 40 * s).toFixed(1)}" r="${dotR.toFixed(1)}" fill="${esc(color)}" stroke="${esc(pal.surfaceBorder)}" stroke-width="1"/>`
    );
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}${parts.join('')}${chrome.svg}</svg>`;
}
