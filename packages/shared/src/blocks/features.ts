import { z } from 'zod';
import { baseBlockSchema, dropEmptyFeatureItems, emptyishToUndefined } from './base';

export const featuresSchema = baseBlockSchema.extend({
  type: z.literal('features'),
  props: z.object({
    title: emptyishToUndefined(z.string().max(200).optional()),
    items: z.preprocess(
      dropEmptyFeatureItems,
      z
        .array(
          z.object({
            title: z.string().min(1).max(100),
            description: z.string().max(300),
          }),
        )
        .min(1)
        .max(6),
    ),
  }),
});

export type FeaturesBlock = z.infer<typeof featuresSchema>;

export const featuresDefaultProps: FeaturesBlock['props'] = {
  title: 'Why us',
  items: [
    { title: 'Fast', description: 'Lightning quick response times.' },
    { title: 'Reliable', description: '99.9% uptime, every month.' },
    { title: 'Friendly', description: 'Real humans on support.' },
  ],
};
