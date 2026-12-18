import type { CoverStyleKey, TemplateRecord } from '@/types/studio';

/**
 * Cover layout used when showcasing a template.
 * Shared by gallery/template cards and the preview modal so the
 * thumbnail always matches what opens in the preview.
 */
export function resolveTemplateCoverStyle(
  tpl: Pick<TemplateRecord, 'variant_key'>
): CoverStyleKey {
  if (tpl.variant_key === 'data-visual-grid') return 'spotlight';
  if (tpl.variant_key === 'executive-brief') return 'split';
  return 'hero';
}
