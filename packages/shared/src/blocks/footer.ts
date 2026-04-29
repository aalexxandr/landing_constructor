import { z } from 'zod';
import { baseBlockSchema, dropEmptyLabelHrefPairs } from './base';

export const footerSchema = baseBlockSchema.extend({
  type: z.literal('footer'),
  props: z.object({
    copyright: z.string().min(1).max(200),
    links: z.preprocess(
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
  }),
});

export type FooterBlock = z.infer<typeof footerSchema>;

export const footerDefaultProps: FooterBlock['props'] = {
  copyright: '© 2026 Brand. All rights reserved.',
  links: [
    { label: 'Terms', href: '#' },
    { label: 'Privacy', href: '#' },
  ],
};
