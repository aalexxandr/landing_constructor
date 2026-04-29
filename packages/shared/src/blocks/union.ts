import { z } from 'zod';
import { headerSchema } from './header';
import { heroSchema } from './hero';
import { textSchema } from './text';
import { imageSchema } from './image';
import { featuresSchema } from './features';
import { ctaSchema } from './cta';
import { footerSchema } from './footer';

export const blockSchema = z.discriminatedUnion('type', [
  headerSchema,
  heroSchema,
  textSchema,
  imageSchema,
  featuresSchema,
  ctaSchema,
  footerSchema,
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block['type'];
