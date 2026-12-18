import type {
  BrandThemeRecord,
  ThemeConfigSpec,
  ThemePalette,
  ThemePolarity,
} from '@/types/studio';

export interface ResolvedThemeTokens {
  brandKey: string;
  isDark: boolean;
  palette: ThemePalette;
  pattern: NonNullable<ThemeConfigSpec['pattern']>;
  scrimOpacity: number;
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
    inkOverride,
    backgroundEnabled = true,
    scrimOverride,
  } = options;

  const pal: ThemePalette = { ...theme.palette };
  const cfg: ThemeConfigSpec = { ...(theme.theme_config || {}) };

  let isDark = theme.polarity === 'dark';
  if (bgColorOverride && bgColorOverride.startsWith('#')) {
    isDark = hexLuminance(bgColorOverride) < 140;
    pal.canvasBg = bgColorOverride;
    pal.canvasBgAlt = bgColorOverride;
  }

  if (polarityOverride === 'light') {
    isDark = false;
  } else if (polarityOverride === 'dark') {
    isDark = true;
  }

  const presetWasDark = theme.polarity === 'dark';
  if ((hasCustomBgImage || bgColorOverride) && isDark !== presetWasDark) {
    if (isDark) {
      pal.surfaceBg = 'rgba(12, 24, 42, 0.78)';
      pal.surfaceBorder = 'rgba(255, 255, 255, 0.16)';
      pal.ink = '#FFFFFF';
      pal.inkStrong = '#FFFFFF';
      pal.body = '#E2E8F0';
      pal.muted = '#94A3B8';
      pal.accent = hexLuminance(pal.accent) > 110 ? pal.accent : '#FF8547';
      pal.secondary = '#34D399';
      pal.hairline = 'rgba(255, 255, 255, 0.18)';
      pal.footerBg = '#070E1A';
      pal.footerInk = '#F8FAFC';
    } else {
      pal.surfaceBg = 'rgba(255, 255, 255, 0.88)';
      pal.surfaceBorder = 'rgba(15, 23, 42, 0.14)';
      pal.ink = '#0F2342';
      pal.inkStrong = '#09172E';
      pal.body = '#243247';
      pal.muted = '#526277';
      pal.accent = '#D9480F';
      pal.secondary = '#116924';
      pal.hairline = 'rgba(15, 35, 66, 0.16)';
      pal.footerBg = '#0F2342';
      pal.footerInk = '#FAF5EB';
    }
  }

  if (!backgroundEnabled) {
    pal.canvasBg = isDark ? '#0B1120' : '#FFFFFF';
    pal.canvasBgAlt = pal.canvasBg;
    cfg.pattern = 'none';
  }

  if (accentOverride) {
    pal.accent = accentOverride;
  }
  if (inkOverride) {
    pal.ink = inkOverride;
    pal.inkStrong = inkOverride;
  }

  return {
    brandKey: theme.brand_key,
    isDark,
    palette: pal,
    pattern: cfg.pattern || 'radial-swoosh',
    scrimOpacity: scrimOverride ?? cfg.scrimOpacity ?? 0.2,
  };
}
