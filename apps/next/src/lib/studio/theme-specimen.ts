import type { AspectSpec, BrandThemeRecord } from '@/types/studio';
import { resolveThemeTokens } from './themes';
import { renderBackdrop } from './svg/primitives';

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
 * Renders the theme background itself - pattern composition, palette and
 * per-theme variation - with no chrome, cards, layouts, or content on top.
 */
export function renderThemeSpecimenSvg({
  theme,
  aspect,
  overrides = {},
}: ThemeSpecimenOptions): string {
  const { width: w, height: h } = aspect;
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
  const backdrop = renderBackdrop(w, h, tokens, theme.slide_bg_url || null, true);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${backdrop}</svg>`;
}
