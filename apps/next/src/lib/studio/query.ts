import { COVER_STYLES, KEYWORDS, buildTopicPayload } from '@/lib/studio/catalog';
import { resolveAspectSpec } from '@/lib/studio/aspects';
import type { PaletteColorOverrides } from '@/components/studio/palette/PaletteSwatchEditor';
import type {
  AspectSpec,
  CoverMode,
  CoverStyleKey,
  KeywordSlug,
  ProjectKind,
  StudioPayload,
} from '@/types/studio';

export interface ParsedStudioParams {
  projectId: string;
  kind: ProjectKind;
  keywordSlug: KeywordSlug;
  variantKey: string;
  themeKey: string;
  aspect: AspectSpec;
  slideCount: number;
  coverMode: CoverMode;
  coverStyle: CoverStyleKey;
  customCoverUrl: string;
  brandingEnabled: boolean;
  topicInput: string;
  slideIdx: number;
  colors: PaletteColorOverrides;
  payload: StudioPayload;
}

export function parseStudioQueryParams(sp: {
  get: (k: string) => string | null;
}): ParsedStudioParams {
  const qProjectId = sp.get('projectId') || '';
  const rawKind = sp.get('kind') as ProjectKind | null;
  const kind: ProjectKind =
    rawKind && ['ppt', 'infographic', 'cover'].includes(rawKind) ? rawKind : 'ppt';

  const rawKw = sp.get('keyword') as KeywordSlug | null;
  const keywordSlug: KeywordSlug =
    rawKw && KEYWORDS.some((k) => k.slug === rawKw) ? rawKw : 'explainer';

  const qVariant = sp.get('variant');
  const variantKey =
    qVariant || (kind === 'infographic' ? 'broadsheet' : 'editorial-signature');

  const themeKey =
    sp.get('theme') ||
    KEYWORDS.find((k) => k.slug === keywordSlug)?.recommendedThemes?.[0] ||
    'warm-parchment';

  const qAspect = sp.get('aspect') || '4:5';
  const qAspectW = Number(sp.get('aspectW')) || null;
  const qAspectH = Number(sp.get('aspectH')) || null;
  const aspect = resolveAspectSpec(
    qAspect,
    qAspect === 'custom' && qAspectW ? qAspectW : null,
    qAspect === 'custom' && qAspectH ? qAspectH : null
  );

  const rawSlides = Number(sp.get('slides'));
  const slideCount =
    Number.isFinite(rawSlides) && rawSlides >= 10 && rawSlides <= 20
      ? Math.round(rawSlides)
      : 10;

  const customCoverUrl = sp.get('customCover') || '';
  const rawCoverStyle = sp.get('coverStyle') as CoverStyleKey | null;
  const coverStyle: CoverStyleKey =
    rawCoverStyle && COVER_STYLES.some((cs) => cs.key === rawCoverStyle) ? rawCoverStyle : 'hero';

  const rawCoverMode = sp.get('coverMode');
  const coverMode: CoverMode =
    rawCoverMode === 'none'
      ? 'none'
      : customCoverUrl || rawCoverMode === 'custom'
      ? 'custom'
      : 'dynamic';

  const brandingEnabled = sp.get('branding') !== '0';
  const topicInput = sp.get('topic') || '';
  const qKicker = sp.get('kicker') || '';
  const qSubtitle = sp.get('subtitle') || '';

  const qBgColor = sp.get('bgColor') || '';
  const qAccent = sp.get('accent') || '';
  const qSecondary = sp.get('secondary') || '';
  const qGold = sp.get('gold') || '';
  const qFontColor = sp.get('fontColor') || '';
  const colors: PaletteColorOverrides = {
    ...(qBgColor ? { canvasBg: qBgColor } : {}),
    ...(qAccent ? { accent: qAccent } : {}),
    ...(qSecondary ? { secondary: qSecondary } : {}),
    ...(qGold ? { gold: qGold } : {}),
    ...(qFontColor ? { ink: qFontColor } : {}),
  };

  const payload = buildTopicPayload({
    keywordSlug,
    topic: topicInput.trim() || undefined,
    slideCount,
    includeCover: coverMode !== 'none',
    variantKey,
  });
  if (payload.cover) {
    payload.cover = {
      ...payload.cover,
      style: coverStyle,
      ...(qKicker.trim() ? { kicker: qKicker.trim() } : {}),
      ...(qSubtitle.trim() ? { subtitle: qSubtitle.trim() } : {}),
    };
  }
  if (qSubtitle.trim()) {
    payload.infographic = {
      ...payload.infographic,
      subtitle: qSubtitle.trim(),
    };
  }

  const expectedMaxIdx =
    kind === 'ppt' ? (coverMode !== 'none' ? 1 : 0) + payload.slides.length : 0;
  const rawSlideIdx = parseInt(sp.get('slide') || '0', 10);
  const slideIdx = Number.isFinite(rawSlideIdx)
    ? Math.max(0, Math.min(rawSlideIdx, expectedMaxIdx))
    : 0;

  return {
    projectId: qProjectId,
    kind,
    keywordSlug,
    variantKey,
    themeKey,
    aspect,
    slideCount,
    coverMode,
    coverStyle,
    customCoverUrl,
    brandingEnabled,
    topicInput,
    slideIdx,
    colors,
    payload,
  };
}
