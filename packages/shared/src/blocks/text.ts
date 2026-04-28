import { z } from 'zod';
import { baseBlockSchema } from './base.js';

export const textSchema = baseBlockSchema.extend({
  type: z.literal('text'),
  props: z.object({
    content: z.string().min(1).max(5000),
  }),
});

export type TextBlock = z.infer<typeof textSchema>;

export const textDefaultProps: TextBlock['props'] = {
  content: 'Add your text here. This block supports plain text only.',
};
