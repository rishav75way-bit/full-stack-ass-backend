import { z } from 'zod';
import { PageStatus } from './page.types';

export const createPageSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  body: z.object({
    title: z.string().min(1).max(300),
    contentMarkdown: z.string().default(''),
    folderId: z.string().length(24).optional(),
  }),
});

export const updatePageSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
  body: z.object({
    title: z.string().min(1).max(300).optional(),
    contentMarkdown: z.string().optional(),
    folderId: z.string().length(24).nullable().optional(),
  }),
});

export const publishPageSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export const pageParamSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export const getPagesSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  query: z.object({
    folderId: z.string().length(24).optional(),
    status: z.enum([PageStatus.DRAFT, PageStatus.PUBLISHED]).optional(),
  }),
});

export type CreatePageInput = z.infer<typeof createPageSchema>['body'];
export type UpdatePageInput = z.infer<typeof updatePageSchema>['body'];
