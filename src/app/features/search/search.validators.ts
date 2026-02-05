import { z } from 'zod';

export const searchSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  query: z.object({
    q: z.string().min(1),
  }),
});
