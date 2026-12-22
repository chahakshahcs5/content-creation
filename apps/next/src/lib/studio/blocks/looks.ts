import type { BlockColorConfig, LookVariantKey, SlideBackdropSpec } from '@/types/blocks';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';
import { hexLuminance } from '@/lib/studio/themes';

export interface LookVariantSpec {
  key: LookVariantKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const LOOK_VARIANTS: LookVariantSpec[] = [
  { key: 'theme-default', label: 'Theme Default', shortLabel: 'Default', description: 'Follows active theme card style and surface.' },
  { key: 'editorial-open', label: 'Editorial Open', shortLabel: 'Open', description: 'Borderless directly on canvas — zero boxy fatigue.' },
  { key: 'accent-punch', label: 'Accent Punch', shortLabel: 'Accent', description: 'Solid primary accent fill with auto-contrast ink.' },
  { key: 'secondary-punch', label: 'Secondary Punch', shortLabel: 'Second', description: 'Solid secondary accent fill with auto-contrast ink.' },
  { key: 'dark-invert', label: 'High-Contrast Invert', shortLabel: 'Invert', description: 'Deep obsidian card on light slides; crisp light card on dark.' },
  { key: 'soft-tint', label: 'Soft Wash Tint', shortLabel: 'Tint', description: 'Gentle 12% accent wash with crisp colored rule.' },
  { key: 'gradient-vivid', label: 'Vivid Gradient', shortLabel: 'Gradient', description: 'Diagonal accent-to-secondary gradient fill.' },
  { key: 'duotone-header', label: 'Duotone Header', shortLabel: 'Duotone', description: 'Bold accent header band over a crisp surface body.' },
  { key: 'brutalist-pop', label: 'Brutalist Pop', shortLabel: 'Brutal', description: 'Heavy border with hard offset drop shadow.' },
  { key: 'glass-frost', label: 'Glass Frost', shortLabel: 'Glass', description: 'Translucent frosted surface with specular highlight.' },
  { key: 'outline-wire', label: 'Outline Wireframe', shortLabel: 'Outline', description: 'Transparent interior framed by a sharp stroke.' },
  { key: 'gold-luxe', label: 'Gold Highlight', shortLabel: 'Gold', description: 'Refined warm gold accent border & highlight ink.' },
];

export const LOOK_VARIANT_MAP: Record<LookVariantKey, LookVariantSpec> = LOOK_VARIANTS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<LookVariantKey, LookVariantSpec>
);

function parseRgb(hex: string): [number, number, number] {
  const clean = String(hex || '').trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [15, 23, 42];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function mixColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseRgb(hexA);
  const [r2, g2, b2] = parseRgb(hexB);
  const k = Math.max(0, Math.min(1, t));
  return rgbToHex(r1 + (r2 - r1) * k, g1 + (g2 - g1) * k, b1 + (b2 - b1) * k);
}

function relLuminance(hex: string): number {
  const [r, g, b] = parseRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function wcagContrast(hexA: string, hexB: string): number {
  const l1 = relLuminance(hexA);
  const l2 = relLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export function autoInkFor(bgHex: string, light = '#FFFFFF', dark = '#0F172A'): string {
  return wcagContrast(bgHex, light) >= wcagContrast(bgHex, dark) ? light : dark;
}

export function resolveSlideTokens(
  baseTokens: ResolvedThemeTokens,
  backdrop?: SlideBackdropSpec
): ResolvedThemeTokens {
  if (!backdrop || backdrop.mode === 'inherit') return baseTokens;
  const pal = { ...baseTokens.palette };
  const mode = backdrop.mode;

  if (mode === 'inverted') {
    const nextDark = !baseTokens.isDark;
    if (nextDark) {
      pal.canvasBg = '#0D1526';
      pal.canvasBgAlt = '#13203A';
      pal.surfaceBg = '#16233D';
      pal.surfaceBorder = '#2B3E62';
      pal.ink = '#F8FAFC';
      pal.inkStrong = '#FFFFFF';
      pal.body = '#D8E2F0';
      pal.muted = '#94A3B8';
      pal.hairline = '#2B3E62';
      pal.accent = hexLuminance(pal.accent) > 105 ? pal.accent : mixColor(pal.accent, '#FFFFFF', 0.35);
      pal.secondary = hexLuminance(pal.secondary) > 105 ? pal.secondary : mixColor(pal.secondary, '#FFFFFF', 0.35);
      pal.footerBg = '#070C17';
      pal.footerInk = '#F8FAFC';
    } else {
      pal.canvasBg = '#FAF6EE';
      pal.canvasBgAlt = '#F2EBDD';
      pal.surfaceBg = '#FFFFFF';
      pal.surfaceBorder = '#D5CCBC';
      pal.ink = '#0F2342';
      pal.inkStrong = '#081529';
      pal.body = '#253349';
      pal.muted = '#5B6779';
      pal.hairline = '#D5CCBC';
      pal.accent = hexLuminance(pal.accent) < 155 ? pal.accent : mixColor(pal.accent, '#0F172A', 0.32);
      pal.secondary = hexLuminance(pal.secondary) < 155 ? pal.secondary : mixColor(pal.secondary, '#0F172A', 0.32);
      pal.footerBg = '#0F2342';
      pal.footerInk = '#FAF6EE';
    }
    return {
      ...baseTokens,
      isDark: nextDark,
      palette: pal,
      pattern: (backdrop.patternOverride as ResolvedThemeTokens['pattern']) || baseTokens.pattern,
    };
  }

  if (mode === 'accent-flood' || mode === 'secondary-flood' || mode === 'custom-color') {
    const bg =
      mode === 'accent-flood'
        ? baseTokens.palette.accent
        : mode === 'secondary-flood'
        ? baseTokens.palette.secondary
        : backdrop.color && /^#[0-9a-fA-F]{3,6}$/.test(backdrop.color)
        ? backdrop.color
        : baseTokens.palette.canvasBg;
    const isDark = hexLuminance(bg) < 145;
    const ink = autoInkFor(bg, '#FFFFFF', '#0B1324');
    const gold = baseTokens.palette.gold || (isDark ? '#FDE68A' : '#B45309');
    pal.canvasBg = bg;
    pal.canvasBgAlt = mixColor(bg, isDark ? '#FFFFFF' : '#000000', 0.08);
    pal.surfaceBg = mixColor(bg, isDark ? '#FFFFFF' : '#FFFFFF', isDark ? 0.14 : 0.72);
    pal.surfaceBorder = mixColor(bg, ink, 0.25);
    pal.ink = ink;
    pal.inkStrong = ink;
    pal.body = mixColor(ink, bg, 0.14);
    pal.muted = mixColor(ink, bg, 0.34);
    pal.hairline = mixColor(ink, bg, 0.65);
    pal.accent = isDark ? (wcagContrast(bg, gold) >= 3 ? gold : '#FDE68A') : mixColor(bg, '#0B1324', 0.55);
    pal.secondary = mixColor(ink, bg, 0.22);
    pal.footerBg = mixColor(bg, '#000000', isDark ? 0.3 : 0.78);
    pal.footerInk = '#FFFFFF';
    return {
      ...baseTokens,
      isDark,
      palette: pal,
      pattern: (backdrop.patternOverride as ResolvedThemeTokens['pattern']) || 'soft-arcs',
    };
  }

  return {
    ...baseTokens,
    pattern: (backdrop.patternOverride as ResolvedThemeTokens['pattern']) || baseTokens.pattern,
    scrimOpacity: backdrop.scrimOpacity ?? baseTokens.scrimOpacity,
  };
}

export interface ResolvedBlockPalette {
  bg: string | null;           // null = open/transparent on canvas
  bgAlt: string | null;        // secondary gradient stop / header bar
  fg: string;                  // primary headline/strong ink
  body: string;                // body copy ink
  muted: string;               // caption/label ink
  accent: string;              // block accent color
  secondary: string;           // block secondary color
  gold: string;                // highlight color
  border: string | null;
  borderWidth: number;
  fillOpacity: number;
  shadowOffset: number;
  shadowColor: string;
  useGradient: boolean;
  useThemeCard: boolean;
  headerBandBg: string | null;
  headerBandFg: string | null;
  isDarkSurface: boolean;
  contrastRatio: number;
  series: string[];            // 6 harmonious chart colors
  radius: number;
  padScale: number;
  accentBar: 'none' | 'top' | 'left' | 'bottom';
  align: 'start' | 'center' | 'end';
}

const RADIUS_PX: Record<NonNullable<BlockColorConfig['radius']>, number> = {
  none: 0,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

const PAD_SCALE: Record<NonNullable<BlockColorConfig['padding']>, number> = {
  none: 0,
  tight: 0.65,
  normal: 1,
  spacious: 1.35,
};

export function resolveBlockPalette(
  lookVariant: LookVariantKey | string | undefined,
  tokens: ResolvedThemeTokens,
  style?: BlockColorConfig
): ResolvedBlockPalette {
  const pal = tokens.palette;
  const look: LookVariantKey =
    lookVariant && lookVariant in LOOK_VARIANT_MAP
      ? (lookVariant as LookVariantKey)
      : 'theme-default';

  const baseAccent =
    style?.accentOverride && /^#[0-9a-fA-F]{3,6}$/.test(style.accentOverride)
      ? style.accentOverride
      : pal.accent;
  const baseSecondary =
    style?.secondaryOverride && /^#[0-9a-fA-F]{3,6}$/.test(style.secondaryOverride)
      ? style.secondaryOverride
      : pal.secondary;
  const gold = pal.gold || '#D97706';

  let bg: string | null = pal.surfaceBg;
  let bgAlt: string | null = null;
  let fg = pal.inkStrong;
  let body = pal.body;
  let muted = pal.muted;
  let accent = baseAccent;
  let secondary = baseSecondary;
  let border: string | null = pal.surfaceBorder;
  let borderWidth = 1.6;
  let fillOpacity = 1;
  let shadowOffset = 0;
  let shadowColor = pal.inkStrong;
  let useGradient = false;
  let useThemeCard = false;
  let headerBandBg: string | null = null;
  let headerBandFg: string | null = null;

  switch (look) {
    case 'editorial-open':
      bg = null;
      border = null;
      borderWidth = 0;
      break;
    case 'accent-punch':
      bg = baseAccent;
      border = null;
      fg = autoInkFor(baseAccent, '#FFFFFF', '#0B1324');
      body = mixColor(fg, baseAccent, 0.14);
      muted = mixColor(fg, baseAccent, 0.28);
      accent = fg;
      secondary = wcagContrast(baseAccent, gold) >= 2.8 ? gold : mixColor(fg, baseAccent, 0.2);
      break;
    case 'secondary-punch':
      bg = baseSecondary;
      border = null;
      fg = autoInkFor(baseSecondary, '#FFFFFF', '#0B1324');
      body = mixColor(fg, baseSecondary, 0.14);
      muted = mixColor(fg, baseSecondary, 0.28);
      accent = fg;
      secondary = wcagContrast(baseSecondary, gold) >= 2.8 ? gold : mixColor(fg, baseSecondary, 0.2);
      break;
    case 'dark-invert':
      bg = tokens.isDark ? '#F8F5EE' : '#0F1B33';
      border = tokens.isDark ? '#E2DDD1' : '#243656';
      fg = autoInkFor(bg, '#FFFFFF', '#0B1324');
      body = mixColor(fg, bg, 0.15);
      muted = mixColor(fg, bg, 0.36);
      accent = hexLuminance(bg) < 120 ? (wcagContrast(bg, baseAccent) >= 3.2 ? baseAccent : '#FF9259') : (wcagContrast(bg, baseAccent) >= 3.2 ? baseAccent : '#C2410C');
      secondary = hexLuminance(bg) < 120 ? (wcagContrast(bg, baseSecondary) >= 3.2 ? baseSecondary : '#38BDF8') : (wcagContrast(bg, baseSecondary) >= 3.2 ? baseSecondary : '#0F766E');
      break;
    case 'soft-tint':
      bg = mixColor(pal.canvasBg, baseAccent, tokens.isDark ? 0.22 : 0.11);
      border = mixColor(pal.canvasBg, baseAccent, 0.32);
      borderWidth = 1.4;
      break;
    case 'gradient-vivid':
      bg = baseAccent;
      bgAlt = baseSecondary;
      useGradient = true;
      border = null;
      fg = autoInkFor(mixColor(baseAccent, baseSecondary, 0.5), '#FFFFFF', '#0B1324');
      body = mixColor(fg, mixColor(baseAccent, baseSecondary, 0.5), 0.12);
      muted = mixColor(fg, mixColor(baseAccent, baseSecondary, 0.5), 0.26);
      accent = fg;
      secondary = gold;
      break;
    case 'duotone-header':
      bg = pal.surfaceBg;
      border = pal.surfaceBorder;
      headerBandBg = baseAccent;
      headerBandFg = autoInkFor(baseAccent, '#FFFFFF', '#0B1324');
      break;
    case 'brutalist-pop':
      bg = pal.surfaceBg;
      border = tokens.isDark ? baseAccent : pal.inkStrong;
      borderWidth = 2.6;
      shadowOffset = 7;
      shadowColor = tokens.isDark ? baseAccent : pal.inkStrong;
      break;
    case 'glass-frost':
      bg = tokens.isDark ? '#1E293B' : '#FFFFFF';
      fillOpacity = tokens.isDark ? 0.62 : 0.74;
      border = tokens.isDark ? '#FFFFFF' : pal.surfaceBorder;
      borderWidth = 1.4;
      break;
    case 'outline-wire':
      bg = null;
      border = baseAccent;
      borderWidth = 2;
      break;
    case 'gold-luxe':
      bg = tokens.isDark ? mixColor(pal.surfaceBg, gold, 0.1) : mixColor('#FFFFFF', gold, 0.08);
      border = gold;
      borderWidth = 2;
      accent = tokens.isDark ? (wcagContrast(bg, gold) >= 3 ? gold : '#FDE68A') : mixColor(gold, '#3B1E00', 0.35);
      break;
    case 'theme-default':
    default:
      useThemeCard = true;
      break;
  }

  // Apply explicit hex overrides last
  if (style?.bgOverride && /^#[0-9a-fA-F]{3,6}$/.test(style.bgOverride)) {
    bg = style.bgOverride;
    useGradient = false;
    useThemeCard = false;
    fillOpacity = 1;
    if (style.autoContrast !== false && !style.fgOverride) {
      fg = autoInkFor(bg, '#FFFFFF', '#0B1324');
      body = mixColor(fg, bg, 0.14);
      muted = mixColor(fg, bg, 0.34);
    }
  }
  if (style?.fgOverride && /^#[0-9a-fA-F]{3,6}$/.test(style.fgOverride)) {
    fg = style.fgOverride;
    body = mixColor(fg, bg || pal.canvasBg, 0.14);
    muted = mixColor(fg, bg || pal.canvasBg, 0.34);
  }
  if (style?.borderOverride && /^#[0-9a-fA-F]{3,6}$/.test(style.borderOverride)) {
    border = style.borderOverride;
    borderWidth = Math.max(borderWidth, 1.8);
  }

  const refBg = bg || pal.canvasBg;
  const isDarkSurface = hexLuminance(refBg) < 140;
  const contrastRatio = wcagContrast(fg, refBg);

  const series = [
    baseAccent,
    baseSecondary,
    gold,
    mixColor(baseAccent, baseSecondary, 0.5),
    mixColor(baseAccent, isDarkSurface ? '#FFFFFF' : '#0F172A', 0.32),
    mixColor(baseSecondary, isDarkSurface ? '#FFFFFF' : '#0F172A', 0.32),
  ];

  return {
    bg,
    bgAlt,
    fg,
    body,
    muted,
    accent,
    secondary,
    gold,
    border,
    borderWidth,
    fillOpacity,
    shadowOffset,
    shadowColor,
    useGradient,
    useThemeCard,
    headerBandBg,
    headerBandFg,
    isDarkSurface,
    contrastRatio,
    series,
    radius: RADIUS_PX[style?.radius || 'lg'],
    padScale: PAD_SCALE[style?.padding || 'normal'],
    accentBar: style?.accentBar || 'none',
    align: style?.align || 'start',
  };
}

export function previewChipsForLook(
  look: LookVariantKey,
  tokens: ResolvedThemeTokens
): { bg: string; fg: string; border: string } {
  const p = resolveBlockPalette(look, tokens);
  return {
    bg: p.bg || tokens.palette.canvasBg,
    fg: p.fg,
    border: p.border || tokens.palette.hairline,
  };
}
