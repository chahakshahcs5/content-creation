import { z } from 'zod';

const hexOpt = z.string().regex(/^#[0-9a-fA-F]{3,6}$/).nullable().optional();

export const blockColorConfigSchema = z
  .object({
    bgOverride: hexOpt,
    fgOverride: hexOpt,
    accentOverride: hexOpt,
    secondaryOverride: hexOpt,
    borderOverride: hexOpt,
    radius: z.enum(['none', 'sm', 'md', 'lg', 'xl', 'pill']).optional(),
    padding: z.enum(['none', 'tight', 'normal', 'spacious']).optional(),
    accentBar: z.enum(['none', 'top', 'left', 'bottom']).optional(),
    emphasis: z.enum(['subtle', 'standard', 'bold', 'hero']).optional(),
    align: z.enum(['start', 'center', 'end']).optional(),
    autoContrast: z.boolean().optional(),
  })
  .optional();

export const blockNodeSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  variant: z.string().min(1),
  lookVariant: z.string().min(1),
  span: z.number().int().min(1).max(12),
  binding: z.string().nullable().optional(),
  data: z.record(z.unknown()),
  style: blockColorConfigSchema,
  visibility: z
    .object({
      hideInLandscape: z.boolean().optional(),
      hideInPortrait: z.boolean().optional(),
    })
    .optional(),
});

export const slideRowSchema = z.object({
  id: z.string().min(1),
  heightWeight: z.number().positive().max(20),
  gap: z.number().min(0).max(6).optional(),
  stackOnPortrait: z.boolean().optional(),
  blocks: z.array(blockNodeSchema),
});

export const blockSlideDocSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['cover', 'content', 'section-break', 'closing']),
  name: z.string().optional(),
  coverStyleOverride: z.string().optional(),
  backdrop: z
    .object({
      mode: z.enum([
        'inherit',
        'inverted',
        'accent-flood',
        'secondary-flood',
        'custom-color',
        'custom-image',
      ]),
      color: hexOpt,
      imageUrl: z.string().nullable().optional(),
      scrimOpacity: z.number().min(0).max(1).optional(),
      patternOverride: z.string().nullable().optional(),
    })
    .optional(),
  padding: z.enum(['tight', 'normal', 'spacious', 'bleed']).optional(),
  rowGap: z.enum(['tight', 'normal', 'spacious']).optional(),
  hideChrome: z.boolean().optional(),
  rows: z.array(slideRowSchema),
});

export const blockTemplateDocSchema = z.object({
  schemaVersion: z.literal(2),
  kind: z.enum(['ppt', 'infographic']),
  title: z.string().optional(),
  description: z.string().optional(),
  defaultAspect: z.string().min(1),
  recommendedThemes: z.array(z.string()).default([]),
  dataSlots: z
    .array(
      z.object({
        key: z.string().min(1),
        label: z.string().min(1),
        type: z.enum(['text', 'metric', 'list', 'bars', 'columns', 'image']),
        required: z.boolean().optional(),
        defaultValue: z.unknown().optional(),
      })
    )
    .default([]),
  slides: z.array(blockSlideDocSchema).min(1).max(20),
});

export function validateBlockTemplateDoc(input: unknown): {
  ok: true;
  data: z.infer<typeof blockTemplateDocSchema>;
} | {
  ok: false;
  error: string;
} {
  const parsed = blockTemplateDocSchema.safeParse(input);
  if (parsed.success) return { ok: true, data: parsed.data };
  return {
    ok: false,
    error: parsed.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`).join('; '),
  };
}
