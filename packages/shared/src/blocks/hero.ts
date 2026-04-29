import { z } from 'zod';
import { baseBlockSchema, emptyishToUndefined, MAX_CTA_LABEL_LENGTH } from './base';

export const heroSchema = baseBlockSchema.extend({
  type: z.literal('hero'),
  props: z.object({
    title: z.string().min(1).max(200),
    subtitle: emptyishToUndefined(z.string().max(500).optional()),
    ctaLabel: emptyishToUndefined(z.string().min(1).max(MAX_CTA_LABEL_LENGTH).optional()),
    ctaHref: emptyishToUndefined(z.string().min(1).max(200).optional()),
    imageUrl: emptyishToUndefined(z.string().url().max(500).optional()),
  }),
});

export type HeroBlock = z.infer<typeof heroSchema>;

export const heroDefaultProps: HeroBlock['props'] = {
  title: 'Build something amazing',
  subtitle: 'A short subtitle that describes the value.',
  ctaLabel: 'Get started',
  ctaHref: '#',
};
