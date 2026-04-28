import { z } from 'zod';
import { headerSchema } from './header.js';
import { heroSchema } from './hero.js';
import { textSchema } from './text.js';
import { imageSchema } from './image.js';
import { featuresSchema } from './features.js';
import { ctaSchema } from './cta.js';
import { footerSchema } from './footer.js';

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
