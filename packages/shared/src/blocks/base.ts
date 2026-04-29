import { z } from 'zod';

/** Primary CTA / button labels (hero, header CTA, CTA block). Nav links keep tighter limits in their schemas. */
export const MAX_CTA_LABEL_LENGTH = 100;

export const blockIdSchema = z.string().uuid();

export const baseBlockSchema = z.object({
  id: blockIdSchema,
});

/** Forms send "" for cleared optional fields — coerce to undefined before validating .optional(). */
export function emptyishToUndefined<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((val: unknown) => {
    if (val === '' || val === null) return undefined;
    return val;
  }, schema);
}

/** Drops nav/footer-like rows where label or href is missing or whitespace-only. */
export function dropEmptyLabelHrefPairs(raw: unknown): unknown {
  if (!Array.isArray(raw)) return raw;
  return raw.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    const o = item as { label?: unknown; href?: unknown };
    const label = typeof o.label === 'string' ? o.label.trim() : '';
    const href = typeof o.href === 'string' ? o.href.trim() : '';
    return label.length >= 1 && href.length >= 1;
  });
}

/** Drops feature rows with an empty title (description may be empty). */
export function dropEmptyFeatureItems(raw: unknown): unknown {
  if (!Array.isArray(raw)) return raw;
  return raw.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    const o = item as { title?: unknown };
    const title = typeof o.title === 'string' ? o.title.trim() : '';
    return title.length >= 1;
  });
}
