import { z } from 'zod';
import { baseBlockSchema } from './base.js';

export const headerSchema = baseBlockSchema.extend({
  type: z.literal('header'),
  props: z.object({
    logoText: z.string().min(1).max(50),
    navItems: z
      .array(
        z.object({
          label: z.string().min(1).max(30),
          href: z.string().min(1).max(200),
        }),
      )
      .max(6),
    ctaLabel: z.string().min(1).max(30).optional(),
    ctaHref: z.string().min(1).max(200).optional(),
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
