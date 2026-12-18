import type { AspectSpec, BrandingConfig, CoverMode, CoverStyleKey, StudioPayload } from '@/types/studio';
import type { ResolvedThemeTokens } from '@/lib/studio/themes';

export interface RenderOptions {
  payload: StudioPayload;
  aspect: AspectSpec;
  tokens: ResolvedThemeTokens;
  coverTokens?: ResolvedThemeTokens;
  variantKey?: string;
  coverMode?: CoverMode;
  coverStyle?: CoverStyleKey;
  branding: BrandingConfig;
  bgDataUri?: string | null;
  coverBgDataUri?: string | null;
  customCoverUri?: string | null;
  customCoverOverlay?: boolean;
}

