import { z } from 'zod';

export const blockIdSchema = z.string().uuid();

export const baseBlockSchema = z.object({
  id: blockIdSchema,
});
