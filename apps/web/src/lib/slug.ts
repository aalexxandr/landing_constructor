import { slugSchema } from '@workspace/shared';

export function suggestSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

export function validateSlug(slug: string): string | null {
  const result = slugSchema.safeParse(slug);
  if (result.success) return null;
  return result.error.issues[0]?.message ?? 'Invalid slug';
}
