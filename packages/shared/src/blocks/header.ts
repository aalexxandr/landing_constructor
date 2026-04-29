import { z } from 'zod';
import {
  baseBlockSchema,
  dropEmptyLabelHrefPairs,
  emptyishToUndefined,
  MAX_CTA_LABEL_LENGTH,
} from './base';

export const headerSchema = baseBlockSchema.extend({
  type: z.literal('header'),
  props: z.object({
    logoText: z.string().min(1).max(50),
    navItems: z.preprocess(
      dropEmptyLabelHrefPairs,
      z
        .array(
          z.object({
            label: z.string().min(1).max(30),
            href: z.string().min(1).max(200),
          }),
        )
        .max(6),
    ),
    ctaLabel: emptyishToUndefined(z.string().min(1).max(MAX_CTA_LABEL_LENGTH).optional()),
    ctaHref: emptyishToUndefined(z.string().min(1).max(200).optional()),
  }),
});

export type HeaderBlock = z.infer<typeof headerSchema>;

export const headerDefaultProps: HeaderBlock['props'] = {
  logoText: 'Brand',
  navItems: [
    { label: 'Home', href: '#' },
    { label: 'Features', href: '#features' },
    { label: 'Contact', href: '#contact' },
  ],
};
