import { headerSchema, headerDefaultProps } from './header';
import { heroSchema, heroDefaultProps } from './hero';
import { textSchema, textDefaultProps } from './text';
import { imageSchema, imageDefaultProps } from './image';
import { featuresSchema, featuresDefaultProps } from './features';
import { ctaSchema, ctaDefaultProps } from './cta';
import { footerSchema, footerDefaultProps } from './footer';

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
