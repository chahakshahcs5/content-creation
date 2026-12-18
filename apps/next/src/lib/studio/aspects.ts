import type { AspectRatioPreset, AspectSpec, Orientation } from '@/types/studio';

export interface AspectPresetItem {
  key: AspectRatioPreset;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  ratioText: string;
  badge: string;
}

export const ASPECT_PRESETS: AspectPresetItem[] = [
  { key: '4:5', label: 'Instagram Portrait (4:5)', shortLabel: '4:5 Portrait', width: 1080, height: 1350, ratioText: '4:5', badge: 'IG Feed' },
  { key: '1:1', label: 'Square Social (1:1)', shortLabel: '1:1 Square', width: 1080, height: 1080, ratioText: '1:1', badge: 'Square' },
  { key: '9:16', label: 'Story / Reel (9:16)', shortLabel: '9:16 Vertical', width: 1080, height: 1920, ratioText: '9:16', badge: 'Story' },
  { key: '16:9', label: 'Widescreen Deck (16:9)', shortLabel: '16:9 Wide', width: 1920, height: 1080, ratioText: '16:9', badge: 'Deck' },
  { key: '4:3', label: 'Classic Slide (4:3)', shortLabel: '4:3 Classic', width: 1440, height: 1080, ratioText: '4:3', badge: 'Slide' },
  { key: 'a4', label: 'A4 Poster / Document', shortLabel: 'A4 Poster', width: 1240, height: 1754, ratioText: '1:1.414', badge: 'Print' },
];

function classifyOrientation(w: number, h: number): Orientation {
  const ratio = w / Math.max(1, h);
  if (ratio > 1.12) return 'landscape';
  if (ratio < 0.9) return 'portrait';
  return 'square';
}

function clampDim(val: number, lo = 480, hi = 3840): number {
  if (!Number.isFinite(val)) return 1080;
  return Math.max(lo, Math.min(hi, Math.round(val)));
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return Math.max(1, x);
}

export function resolveAspectSpec(
  aspectOrCustom?: string,
  customWidth?: number | null,
  customHeight?: number | null
): AspectSpec {
  if (customWidth && customHeight) {
    const w = clampDim(customWidth);
    const h = clampDim(customHeight);
    const g = gcd(w, h);
    const rw = w / g;
    const rh = h / g;
    const ratioText = rw <= 30 && rh <= 30 ? `${rw}:${rh}` : `${w}×${h}`;
    return {
      key: 'custom',
      label: `Custom (${w}×${h})`,
      width: w,
      height: h,
      pptxWidthIn: w >= h ? 10.0 : Number((10.0 * (w / h)).toFixed(4)),
      pptxHeightIn: w >= h ? Number((10.0 * (h / w)).toFixed(4)) : 10.0,
      orientation: classifyOrientation(w, h),
      ratioText,
    };
  }

  const raw = (aspectOrCustom || '4:5').trim().toLowerCase();
  const preset = ASPECT_PRESETS.find((p) => p.key === raw);
  if (preset) {
    const { width: w, height: h } = preset;
    let pw = 10.0;
    let ph = 12.5;
    if (preset.key !== '4:5') {
      if (w >= h) {
        pw = preset.key === '16:9' ? 13.3333 : 10.0;
        ph = Number((pw * (h / w)).toFixed(4));
      } else {
        ph = 10.0;
        pw = Number((ph * (w / h)).toFixed(4));
      }
    }
    return {
      key: preset.key,
      label: preset.label,
      width: w,
      height: h,
      pptxWidthIn: pw,
      pptxHeightIn: ph,
      orientation: classifyOrientation(w, h),
      ratioText: preset.ratioText,
    };
  }

  const pxMatch = raw.match(/^(\d{3,4})\s*[x×]\s*(\d{3,4})$/);
  if (pxMatch) {
    return resolveAspectSpec('custom', Number(pxMatch[1]), Number(pxMatch[2]));
  }

  const ratioMatch = raw.match(/^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/);
  if (ratioMatch) {
    const rw = parseFloat(ratioMatch[1]);
    const rh = parseFloat(ratioMatch[2]);
    if (rw > 0 && rh > 0) {
      const w = rw >= rh ? clampDim(1080 * (rw / rh)) : 1080;
      const h = rw >= rh ? 1080 : clampDim(1080 * (rh / rw));
      return {
        key: 'custom',
        label: `Custom (${ratioMatch[1]}:${ratioMatch[2]})`,
        width: w,
        height: h,
        pptxWidthIn: w >= h ? 10.0 : Number((10.0 * (w / h)).toFixed(4)),
        pptxHeightIn: w >= h ? Number((10.0 * (h / w)).toFixed(4)) : 10.0,
        orientation: classifyOrientation(w, h),
        ratioText: `${ratioMatch[1]}:${ratioMatch[2]}`,
      };
    }
  }

  return resolveAspectSpec('4:5');
}
