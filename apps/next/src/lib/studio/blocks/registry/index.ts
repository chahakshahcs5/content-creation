import type { BlockNode, BlockSpec, BlockType } from '@/types/blocks';
export { BLOCK_CATEGORIES, type BlockCategoryMeta } from './categories';
import { TYPOGRAPHY_BLOCKS } from './typography';
import { KPI_BLOCKS } from './kpi';
import { CHART_BLOCKS } from './charts';
import { COMPARE_BLOCKS } from './compare';
import { PROCESS_BLOCKS } from './process';
import { TIME_BLOCKS } from './time';
import { MEDIA_BLOCKS } from './media';
import { SOCIAL_BLOCKS } from './social';
import { FLAIR_BLOCKS } from './flair';

export const BLOCK_REGISTRY: BlockSpec[] = [
  ...TYPOGRAPHY_BLOCKS,
  ...KPI_BLOCKS,
  ...CHART_BLOCKS,
  ...COMPARE_BLOCKS,
  ...PROCESS_BLOCKS,
  ...TIME_BLOCKS,
  ...MEDIA_BLOCKS,
  ...SOCIAL_BLOCKS,
  ...FLAIR_BLOCKS,
];

export const BLOCK_MAP: Record<BlockType, BlockSpec> = BLOCK_REGISTRY.reduce(
  (acc, spec) => {
    acc[spec.type] = spec;
    return acc;
  },
  {} as Record<BlockType, BlockSpec>
);

export function getBlockSpec(type: string): BlockSpec {
  return BLOCK_MAP[type as BlockType] || BLOCK_REGISTRY[0];
}

export function createBlockNode(
  type: BlockType,
  overrides?: Partial<BlockNode>
): BlockNode {
  const spec = getBlockSpec(type);
  const id = overrides?.id || `b-${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const clonedData = JSON.parse(JSON.stringify(overrides?.data ?? spec.defaultData)) as Record<string, unknown>;
  const chosenVariant =
    overrides?.variant && spec.variants.some((v) => v.key === overrides.variant)
      ? overrides.variant
      : spec.defaultVariant;
  const variantSpec = spec.variants.find((v) => v.key === chosenVariant);
  return {
    id,
    type: spec.type,
    variant: chosenVariant,
    lookVariant: overrides?.lookVariant ?? variantSpec?.defaultLook ?? spec.defaultLook,
    span: overrides?.span ?? spec.defaultSpan,
    binding: overrides?.binding ?? null,
    data: clonedData,
    style: overrides?.style,
    visibility: overrides?.visibility,
  };
}
