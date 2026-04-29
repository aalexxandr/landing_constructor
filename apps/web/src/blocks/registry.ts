import type { ComponentType } from 'react';
import type { Block } from '@workspace/shared';
import { Header } from './Header';
import { Hero } from './Hero';
import { Text } from './Text';
import { Image } from './Image';
import { Features } from './Features';
import { CTA } from './CTA';
import { Footer } from './Footer';

// Editors are imported lazily to avoid pulling in RHF/Zustand into block renderers
import { HeaderEditor } from '@/editors/HeaderEditor';
import { HeroEditor } from '@/editors/HeroEditor';
import { TextEditor } from '@/editors/TextEditor';
import { ImageEditor } from '@/editors/ImageEditor';
import { FeaturesEditor } from '@/editors/FeaturesEditor';
import { CTAEditor } from '@/editors/CTAEditor';
import { FooterEditor } from '@/editors/FooterEditor';

type BlockProps<T extends Block> = T['props'];

interface BlockUiEntry<T extends Block> {
  Component: ComponentType<{ props: BlockProps<T> }>;
  Editor: ComponentType<{ block: T; onChange: (props: BlockProps<T>) => void }>;
}

// Using a mapped type approach to keep this exhaustive
export const blockUiRegistry = {
  header: { Component: Header, Editor: HeaderEditor },
  hero: { Component: Hero, Editor: HeroEditor },
  text: { Component: Text, Editor: TextEditor },
  image: { Component: Image, Editor: ImageEditor },
  features: { Component: Features, Editor: FeaturesEditor },
  cta: { Component: CTA, Editor: CTAEditor },
  footer: { Component: Footer, Editor: FooterEditor },
} satisfies { [K in Block['type']]: BlockUiEntry<Extract<Block, { type: K }>> };
