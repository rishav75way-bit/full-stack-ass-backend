import { z } from 'zod';

export const getVersionsSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export const getVersionSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
    versionNumber: z.string().regex(/^\d+$/),
  }),
});

export const compareVersionsSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
  query: z.object({
    from: z.string().regex(/^\d+$/),
    to: z.string().regex(/^\d+$/),
  }),
});
