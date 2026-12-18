import catalogJson from '@/data/catalog.json';
import type {
  BrandThemeRecord,
  CategorySpec,
  CoverStyleKey,
  CoverTemplateRecord,
  InfographicVariantKey,
  KeywordSlug,
  KeywordSpec,
  PptVariantKey,
  SlideData,
  StudioPayload,
  TemplateRecord,
  ThemeConfigSpec,
  ThemePalette,
  VariantSpec,
} from '@/types/studio';
import { KEYWORDS } from './data';

export function getKeywordSpec(keywordOrSlug?: string | null): KeywordSpec {
  if (!keywordOrSlug) return KEYWORDS[0];
  const norm = keywordOrSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const exact = KEYWORDS.find(
    (k) => k.slug === norm || k.name.toLowerCase() === keywordOrSlug.trim().toLowerCase()
  );
  if (exact) return exact;
  return detectKeywordFromTopic(keywordOrSlug);
}

export function detectKeywordFromTopic(topic: string): KeywordSpec {
  const lower = (topic || '').toLowerCase();
  if (!lower.trim()) return KEYWORDS[0];
  let bestScore = -1;
  let best = KEYWORDS[0];
  for (const kw of KEYWORDS) {
    let score = 0;
    if (lower.includes(kw.name.toLowerCase())) score += 10;
    for (const trig of kw.triggers) {
      if (lower.includes(trig)) {
        score += 4 + trig.split(' ').length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = kw;
    }
  }
  return best;
}
