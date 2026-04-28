import { z } from 'zod';
import { blockSchema } from '../blocks/union.js';

export const landingStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);
export type LandingStatus = z.infer<typeof landingStatusSchema>;

export const slugSchema = z
  .string()
  .min(1)
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug must be lowercase, numbers and hyphens only');

export const landingSchema = z.object({
  id: z.string().uuid(),
  slug: slugSchema,
  title: z.string().min(1).max(120),
  status: landingStatusSchema,
  blocks: z.array(blockSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Landing = z.infer<typeof landingSchema>;

export const createLandingSchema = z.object({
  title: z.string().min(1).max(120),
  slug: slugSchema,
  blocks: z.array(blockSchema).default([]),
});
export type CreateLandingInput = z.infer<typeof createLandingSchema>;

export const updateLandingSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  slug: slugSchema.optional(),
  blocks: z.array(blockSchema).optional(),
});
export type UpdateLandingInput = z.infer<typeof updateLandingSchema>;

export const landingListItemSchema = landingSchema.omit({ blocks: true });
export type LandingListItem = z.infer<typeof landingListItemSchema>;
