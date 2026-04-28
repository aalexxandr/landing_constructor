import { PrismaClient } from '@prisma/client';
import type { Block } from '@workspace/shared';

const prisma = new PrismaClient();

const demoBlocks: Block[] = [
  {
    id: 'a1b2c3d4-0001-0000-0000-000000000001',
    type: 'header',
    props: {
      logoText: 'AcmeCorp',
      navItems: [
        { label: 'Home', href: '#' },
        { label: 'Features', href: '#features' },
        { label: 'Pricing', href: '#pricing' },
        { label: 'Contact', href: '#contact' },
      ],
      ctaLabel: 'Get Started',
      ctaHref: '#signup',
    },
  },
  {
    id: 'a1b2c3d4-0002-0000-0000-000000000002',
    type: 'hero',
    props: {
      title: 'Build beautiful landing pages in minutes',
      subtitle: 'Drag-and-drop your way to a professional web presence. No coding required.',
      ctaLabel: 'Start for free',
      ctaHref: '#signup',
      imageUrl: 'https://placehold.co/1200x600/6366f1/ffffff?text=Hero+Image',
    },
  },
  {
    id: 'a1b2c3d4-0003-0000-0000-000000000003',
    type: 'features',
    props: {
      title: 'Everything you need',
      items: [
        { title: 'Lightning Fast', description: 'Pages load in under 100ms with our global CDN.' },
        {
          title: 'SEO Ready',
          description: 'Server-side rendering ensures perfect search rankings.',
        },
        { title: 'Fully Customizable', description: 'Every pixel is yours to control.' },
        { title: 'Analytics Built-in', description: 'Track visitors without third-party tools.' },
        { title: '24/7 Support', description: 'Our team is always here to help you succeed.' },
        { title: 'No Lock-in', description: 'Export your content anytime, in any format.' },
      ],
    },
  },
  {
    id: 'a1b2c3d4-0004-0000-0000-000000000004',
    type: 'text',
    props: {
      content:
        'AcmeCorp was founded in 2020 with a simple mission: make the web more accessible to everyone. Our platform has helped over 50,000 businesses create stunning online presences without writing a single line of code. We believe that great design should be available to all, not just those with technical expertise.',
    },
  },
  {
    id: 'a1b2c3d4-0005-0000-0000-000000000005',
    type: 'image',
    props: {
      src: 'https://placehold.co/1200x400/f3f4f6/6b7280?text=Product+Screenshot',
      alt: 'Product screenshot showing the dashboard',
      caption: 'The AcmeCorp dashboard — your command center for all things web.',
    },
  },
  {
    id: 'a1b2c3d4-0006-0000-0000-000000000006',
    type: 'cta',
    props: {
      title: 'Ready to get started?',
      description: 'Join 50,000+ businesses already using AcmeCorp to grow their online presence.',
      buttonLabel: 'Create your free account',
      buttonHref: '#signup',
    },
  },
  {
    id: 'a1b2c3d4-0007-0000-0000-000000000007',
    type: 'footer',
    props: {
      copyright: '© 2026 AcmeCorp, Inc. All rights reserved.',
      links: [
        { label: 'Privacy Policy', href: '#privacy' },
        { label: 'Terms of Service', href: '#terms' },
        { label: 'Cookie Policy', href: '#cookies' },
      ],
    },
  },
];

async function main() {
  await prisma.landing.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      slug: 'demo',
      title: 'AcmeCorp — Demo Landing',
      status: 'PUBLISHED',
      blocks: demoBlocks as unknown as object[],
    },
  });
}

main()
  .catch((e) => {
    process.stderr.write(String(e) + '\n');
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
