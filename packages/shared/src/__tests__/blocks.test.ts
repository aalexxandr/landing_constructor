import { describe, it, expect } from 'vitest';
import { v4 as uuid } from 'uuid';
import {
  headerSchema,
  headerDefaultProps,
  heroSchema,
  heroDefaultProps,
  textSchema,
  textDefaultProps,
  imageSchema,
  imageDefaultProps,
  featuresSchema,
  featuresDefaultProps,
  ctaSchema,
  ctaDefaultProps,
  footerSchema,
  footerDefaultProps,
  blockSchema,
} from '../index';

const id = uuid();

describe('header schema', () => {
  it('parses default props', () => {
    const result = headerSchema.safeParse({ id, type: 'header', props: headerDefaultProps });
    expect(result.success).toBe(true);
  });

  it('rejects empty logoText', () => {
    const result = headerSchema.safeParse({
      id,
      type: 'header',
      props: { ...headerDefaultProps, logoText: '' },
    });
    expect(result.success).toBe(false);
  });

  it('coerces empty optional CTA strings and drops empty nav rows', () => {
    const result = headerSchema.safeParse({
      id,
      type: 'header',
      props: {
        ...headerDefaultProps,
        ctaHref: '',
        ctaLabel: 'OK',
        navItems: [...headerDefaultProps.navItems, { label: '', href: '' }],
      },
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.props.ctaHref).toBeUndefined();
      expect(result.data.props.navItems).toHaveLength(headerDefaultProps.navItems.length);
    }
  });
});

describe('hero schema', () => {
  it('parses default props', () => {
    const result = heroSchema.safeParse({ id, type: 'hero', props: heroDefaultProps });
    expect(result.success).toBe(true);
  });

  it('rejects invalid imageUrl', () => {
    const result = heroSchema.safeParse({
      id,
      type: 'hero',
      props: { ...heroDefaultProps, imageUrl: 'not-a-url' },
    });
    expect(result.success).toBe(false);
  });
});

describe('text schema', () => {
  it('parses default props', () => {
    const result = textSchema.safeParse({ id, type: 'text', props: textDefaultProps });
    expect(result.success).toBe(true);
  });

  it('rejects empty content', () => {
    const result = textSchema.safeParse({ id, type: 'text', props: { content: '' } });
    expect(result.success).toBe(false);
  });
});

describe('image schema', () => {
  it('parses default props', () => {
    const result = imageSchema.safeParse({ id, type: 'image', props: imageDefaultProps });
    expect(result.success).toBe(true);
  });

  it('rejects invalid src', () => {
    const result = imageSchema.safeParse({
      id,
      type: 'image',
      props: { ...imageDefaultProps, src: 'not-a-url' },
    });
    expect(result.success).toBe(false);
  });
});

describe('features schema', () => {
  it('parses default props', () => {
    const result = featuresSchema.safeParse({ id, type: 'features', props: featuresDefaultProps });
    expect(result.success).toBe(true);
  });

  it('rejects empty items array', () => {
    const result = featuresSchema.safeParse({
      id,
      type: 'features',
      props: { ...featuresDefaultProps, items: [] },
    });
    expect(result.success).toBe(false);
  });
});

describe('cta schema', () => {
  it('parses default props', () => {
    const result = ctaSchema.safeParse({ id, type: 'cta', props: ctaDefaultProps });
    expect(result.success).toBe(true);
  });
});

describe('footer schema', () => {
  it('parses default props', () => {
    const result = footerSchema.safeParse({ id, type: 'footer', props: footerDefaultProps });
    expect(result.success).toBe(true);
  });
});

describe('blockSchema discriminated union', () => {
  it('correctly routes by type', () => {
    const block = blockSchema.safeParse({ id, type: 'hero', props: heroDefaultProps });
    expect(block.success).toBe(true);
    if (block.success) {
      expect(block.data.type).toBe('hero');
    }
  });

  it('rejects unknown type', () => {
    const result = blockSchema.safeParse({ id, type: 'unknown', props: {} });
    expect(result.success).toBe(false);
  });
});
