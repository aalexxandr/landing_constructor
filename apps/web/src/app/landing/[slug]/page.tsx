import { notFound } from 'next/navigation';
import { BlockRenderer } from '@/blocks/BlockRenderer';
import type { Landing } from '@workspace/shared';

interface Props {
  params: Promise<{ slug: string }>;
}

async function fetchLanding(slug: string): Promise<Landing | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
  const res = await fetch(`${apiUrl}/landings/by-slug/${slug}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return null;
  return res.json() as Promise<Landing>;
}

export default async function LandingPage({ params }: Props) {
  const { slug } = await params;
  const landing = await fetchLanding(slug);

  if (!landing) {
    notFound();
  }

  return (
    <div>
      <BlockRenderer blocks={landing.blocks} />
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const landing = await fetchLanding(slug);
  return {
    title: landing?.title ?? slug,
  };
}
