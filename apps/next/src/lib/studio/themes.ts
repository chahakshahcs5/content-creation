import type {
  BrandThemeRecord,
  ThemeCardStyle,
  ThemeChromeStyle,
  ThemeConfigSpec,
  ThemeFontStyle,
  ThemePalette,
  ThemePolarity,
} from '@/types/studio';

export interface ResolvedThemeTokens {
  brandKey: string;
  isDark: boolean;
  hasInkOverride?: boolean;
  palette: ThemePalette;
  pattern: NonNullable<ThemeConfigSpec['pattern']>;
  patternSeed: number;
  chromeStyle: ThemeChromeStyle;
  cardStyle: ThemeCardStyle;
  fontStyle: ThemeFontStyle;
  scrimOpacity: number;
}

function stableSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function parseHex(hex: string): [number, number, number] | null {
  const clean = String(hex || '').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixPaletteHex(hexA: string, hexB: string, t: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return hexA;
  const ch = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${ch(a[0] + (b[0] - a[0]) * t)}${ch(a[1] + (b[1] - a[1]) * t)}${ch(a[2] + (b[2] - a[2]) * t)}`;
}

export function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (full.length !== 6) return 240;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export async function analyzeImageColors(fileOrUrl: File | string): Promise<{
  luma: number;
  polarity: 'light' | 'dark';
  dominantHex: string;
}> {
  if (typeof window === 'undefined') {
    return { luma: 240, polarity: 'light', dominantHex: '#FAF5EB' };
  }

  const srcUrl = typeof fileOrUrl === 'string' ? fileOrUrl : URL.createObjectURL(fileOrUrl);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = srcUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { luma: 240, polarity: 'light', dominantHex: '#FAF5EB' };
    ctx.drawImage(img, 0, 0, 48, 48);
    const data = ctx.getImageData(0, 0, 48, 48).data;

    let totalLuma = 0;
    let totalR = 0;
    let totalG = 0;
    let totalB = 0;
    const pixels = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      totalR += r;
      totalG += g;
      totalB += b;
      totalLuma += 0.299 * r + 0.587 * g + 0.114 * b;
    }

    const avgLuma = totalLuma / Math.max(1, pixels);
    const avgR = Math.round(totalR / Math.max(1, pixels));
    const avgG = Math.round(totalG / Math.max(1, pixels));
    const avgB = Math.round(totalB / Math.max(1, pixels));
    const dominantHex =
      '#' +
      [avgR, avgG, avgB]
        .map((n) => n.toString(16).padStart(2, '0'))
        .join('');

    return {
      luma: avgLuma,
      polarity: avgLuma < 140 ? 'dark' : 'light',
      dominantHex,
    };
  } catch {
    return { luma: 240, polarity: 'light', dominantHex: '#FAF5EB' };
  } finally {
    if (typeof fileOrUrl !== 'string') {
      URL.revokeObjectURL(srcUrl);
    }
  }
}

export function resolveThemeTokens(options: {
  theme: BrandThemeRecord;
  polarityOverride?: ThemePolarity;
  bgColorOverride?: string | null;
  hasCustomBgImage?: boolean;
  accentOverride?: string | null;
  secondaryOverride?: string | null;
  goldOverride?: string | null;
  inkOverride?: string | null;
  backgroundEnabled?: boolean;
  scrimOverride?: number;
}): ResolvedThemeTokens {
  const {
    theme,
    polarityOverride = 'auto',
    bgColorOverride,
    hasCustomBgImage = false,
    accentOverride,
    secondaryOverride,
    goldOverride,
    inkOverride,
    backgroundEnabled = true,
    scrimOverride,
  } = options;

  const pal: ThemePalette = { ...theme.palette };
  const cfg: ThemeConfigSpec = { ...(theme.theme_config || {}) };
  const hasBgColorOverride = Boolean(bgColorOverride && /^#[0-9a-fA-F]{3,6}$/.test(bgColorOverride.trim()));

  let isDark = theme.polarity === 'dark';
  if (hasBgColorOverride && bgColorOverride) {
    isDark = hexLuminance(bgColorOverride) < 140;
    pal.canvasBg = bgColorOverride;
    pal.canvasBgAlt = mixPaletteHex(bgColorOverride, isDark ? '#FFFFFF' : '#000000', 0.06);
  }

  if (polarityOverride === 'light') {
    isDark = false;
  } else if (polarityOverride === 'dark') {
    isDark = true;
  }

  const presetWasDark = theme.polarity === 'dark';
  if ((hasCustomBgImage || hasBgColorOverride || polarityOverride !== 'auto') && isDark !== presetWasDark) {
    if (isDark) {
      pal.surfaceBg = hasBgColorOverride && bgColorOverride ? mixPaletteHex(bgColorOverride, '#FFFFFF', 0.09) : '#111827';
      pal.surfaceBorder = hasBgColorOverride && bgColorOverride ? mixPaletteHex(bgColorOverride, '#FFFFFF', 0.22) : '#334155';
      pal.ink = '#FFFFFF';
      pal.inkStrong = '#FFFFFF';
      pal.body = '#E2E8F0';
      pal.muted = '#94A3B8';
      pal.accent = hexLuminance(pal.accent) > 110 ? pal.accent : '#FF8547';
      pal.secondary = hexLuminance(pal.secondary) > 110 ? pal.secondary : '#34D399';
      pal.hairline = '#334155';
      pal.footerBg = '#070E1A';
      pal.footerInk = '#F8FAFC';
    } else {
      pal.surfaceBg = '#FFFFFF';
      pal.surfaceBorder = '#CBD5E1';
      pal.ink = '#0F2342';
      pal.inkStrong = '#09172E';
      pal.body = '#243247';
      pal.muted = '#526277';
      pal.accent = hexLuminance(pal.accent) < 160 ? pal.accent : '#D9480F';
      pal.secondary = hexLuminance(pal.secondary) < 160 ? pal.secondary : '#116924';
      pal.hairline = '#CBD5E1';
      pal.footerBg = '#0F2342';
      pal.footerInk = '#FAF5EB';
    }
  } else if (hasBgColorOverride && bgColorOverride && isDark && !hasCustomBgImage) {
    pal.surfaceBg = mixPaletteHex(bgColorOverride, '#FFFFFF', 0.08);
    pal.surfaceBorder = mixPaletteHex(bgColorOverride, '#FFFFFF', 0.2);
  } else if (hasBgColorOverride && bgColorOverride && !isDark && !hasCustomBgImage) {
    pal.surfaceBg = mixPaletteHex(bgColorOverride, '#FFFFFF', 0.65);
    pal.surfaceBorder = mixPaletteHex(bgColorOverride, '#0F172A', 0.16);
    pal.hairline = mixPaletteHex(bgColorOverride, '#0F172A', 0.14);
  }

  if (!backgroundEnabled) {
    pal.canvasBg = isDark ? '#0B1120' : '#FFFFFF';
    pal.canvasBgAlt = pal.canvasBg;
    cfg.pattern = 'none';
  }

  if (accentOverride && accentOverride.startsWith('#')) {
    pal.accent = accentOverride;
  }
  if (secondaryOverride && secondaryOverride.startsWith('#')) {
    pal.secondary = secondaryOverride;
  }
  if (goldOverride && goldOverride.startsWith('#')) {
    pal.gold = goldOverride;
  }
  const hasInkOverride = Boolean(inkOverride && inkOverride.startsWith('#'));
  if (hasInkOverride && inkOverride) {
    pal.ink = inkOverride;
    pal.inkStrong = inkOverride;
    pal.body = mixPaletteHex(inkOverride, pal.canvasBg, 0.14);
    pal.muted = mixPaletteHex(inkOverride, pal.canvasBg, 0.36);
  }

  return {
    brandKey: theme.brand_key,
    isDark,
    hasInkOverride,
    palette: pal,
    pattern: cfg.pattern || 'radial-swoosh',
    patternSeed: stableSeed(theme.brand_key || ''),
    chromeStyle: cfg.chromeStyle || 'classic',
    cardStyle: cfg.cardStyle || 'rounded',
    fontStyle: cfg.fontStyle || 'modern-sans',
    scrimOpacity: scrimOverride ?? cfg.scrimOpacity ?? 0.2,
  };
}
