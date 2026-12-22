import type { PaletteColorOverrides } from '@/components/studio/palette/PaletteSwatchEditor';
import type {
  AspectSpec,
  CoverMode,
  CoverStyleKey,
  KeywordSlug,
  ProjectKind,
} from '@/types/studio';

export interface StudioHandoffParams {
  kind?: ProjectKind;
  keyword?: KeywordSlug | string;
  variant?: string;
  theme?: string;
  aspect?: AspectSpec;
  slideCount?: number;
  coverMode?: CoverMode;
  coverStyle?: CoverStyleKey;
  customCover?: string | null;
  brandingEnabled?: boolean;
  topic?: string | null;
  kicker?: string | null;
  subtitle?: string | null;
  slideIdx?: number;
  colors?: PaletteColorOverrides;
}

export function buildStudioUrl(opts: StudioHandoffParams): string {
  const params = new URLSearchParams();

  if (opts.kind) params.set('kind', opts.kind);
  if (opts.keyword) params.set('keyword', opts.keyword);
  if (opts.variant) params.set('variant', opts.variant);
  if (opts.theme && opts.theme !== 'auto') params.set('theme', opts.theme);

  if (opts.aspect) {
    params.set('aspect', opts.aspect.key);
    if (opts.aspect.key === 'custom') {
      params.set('aspectW', String(opts.aspect.width));
      params.set('aspectH', String(opts.aspect.height));
    }
  }

  if (typeof opts.slideCount === 'number' && opts.slideCount >= 10 && opts.slideCount <= 20) {
    params.set('slides', String(Math.round(opts.slideCount)));
  }

  if (opts.coverMode) params.set('coverMode', opts.coverMode);
  if (opts.coverStyle && opts.coverStyle !== 'custom') {
    params.set('coverStyle', opts.coverStyle);
  }
  if (opts.customCover) params.set('customCover', opts.customCover);
  if (typeof opts.brandingEnabled === 'boolean') {
    params.set('branding', opts.brandingEnabled ? '1' : '0');
  }

  const cleanTopic = opts.topic?.trim();
  const cleanKicker = opts.kicker?.trim();
  const cleanSubtitle = opts.subtitle?.trim();
  if (cleanTopic) params.set('topic', cleanTopic);
  if (cleanKicker) params.set('kicker', cleanKicker);
  if (cleanSubtitle) params.set('subtitle', cleanSubtitle);

  if (typeof opts.slideIdx === 'number' && opts.slideIdx > 0) {
    params.set('slide', String(opts.slideIdx));
  }

  if (opts.colors?.canvasBg) params.set('bgColor', opts.colors.canvasBg);
  if (opts.colors?.accent) params.set('accent', opts.colors.accent);
  if (opts.colors?.secondary) params.set('secondary', opts.colors.secondary);
  if (opts.colors?.gold) params.set('gold', opts.colors.gold);
  if (opts.colors?.ink) params.set('fontColor', opts.colors.ink);

  const qs = params.toString();
  return qs ? `/studio?${qs}` : '/studio';
}
