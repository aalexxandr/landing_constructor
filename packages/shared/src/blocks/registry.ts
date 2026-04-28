import { headerSchema, headerDefaultProps } from './header.js';
import { heroSchema, heroDefaultProps } from './hero.js';
import { textSchema, textDefaultProps } from './text.js';
import { imageSchema, imageDefaultProps } from './image.js';
import { featuresSchema, featuresDefaultProps } from './features.js';
import { ctaSchema, ctaDefaultProps } from './cta.js';
import { footerSchema, footerDefaultProps } from './footer.js';

export const blockRegistry = {
  header: { schema: headerSchema, defaults: headerDefaultProps, label: 'Header' },
  hero: { schema: heroSchema, defaults: heroDefaultProps, label: 'Hero' },
  text: { schema: textSchema, defaults: textDefaultProps, label: 'Text' },
  image: { schema: imageSchema, defaults: imageDefaultProps, label: 'Image' },
  features: { schema: featuresSchema, defaults: featuresDefaultProps, label: 'Features' },
  cta: { schema: ctaSchema, defaults: ctaDefaultProps, label: 'CTA' },
  footer: { schema: footerSchema, defaults: footerDefaultProps, label: 'Footer' },
} as const;

export const blockTypes = Object.keys(blockRegistry) as (keyof typeof blockRegistry)[];
