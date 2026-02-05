import { z } from 'zod';

export const trackViewSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export const getRecentlyViewedSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
});
