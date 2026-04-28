import { z } from 'zod';
import { baseBlockSchema } from './base.js';

export const heroSchema = baseBlockSchema.extend({
  type: z.literal('hero'),
  props: z.object({
    title: z.string().min(1).max(200),
    subtitle: z.string().max(500).optional(),
    ctaLabel: z.string().min(1).max(30).optional(),
    ctaHref: z.string().min(1).max(200).optional(),
    imageUrl: z.string().url().max(500).optional(),
  }),
});

export type HeroBlock = z.infer<typeof heroSchema>;

export const heroDefaultProps: HeroBlock['props'] = {
  title: 'Build something amazing',
  subtitle: 'A short subtitle that describes the value.',
  ctaLabel: 'Get started',
  ctaHref: '#',
};
