import { z } from 'zod';
import { baseBlockSchema } from './base.js';

export const ctaSchema = baseBlockSchema.extend({
  type: z.literal('cta'),
  props: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(500).optional(),
    buttonLabel: z.string().min(1).max(30),
    buttonHref: z.string().min(1).max(200),
  }),
});

export type CtaBlock = z.infer<typeof ctaSchema>;

export const ctaDefaultProps: CtaBlock['props'] = {
  title: 'Ready to start?',
  description: 'Join thousands of teams already on board.',
  buttonLabel: 'Sign up',
  buttonHref: '#',
};
