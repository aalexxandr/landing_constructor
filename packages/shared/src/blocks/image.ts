import { z } from 'zod';
import { baseBlockSchema } from './base.js';

export const imageSchema = baseBlockSchema.extend({
  type: z.literal('image'),
  props: z.object({
    src: z.string().url().max(500),
    alt: z.string().max(200).optional().default(''),
    caption: z.string().max(200).optional(),
  }),
});

export type ImageBlock = z.infer<typeof imageSchema>;

export const imageDefaultProps: ImageBlock['props'] = {
  src: 'https://placehold.co/1200x600',
  alt: '',
};
