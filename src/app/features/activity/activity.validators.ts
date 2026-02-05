import { z } from 'zod';

export const getActivitiesSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  query: z.object({
    limit: z.string().regex(/^\d+$/).optional(),
  }),
});
