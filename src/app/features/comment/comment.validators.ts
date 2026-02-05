import { z } from 'zod';

export const createCommentSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
  body: z.object({
    content: z.string().min(1).max(5000),
    parentId: z.string().length(24).optional(),
  }),
});

export const updateCommentSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
    commentId: z.string().length(24),
  }),
  body: z.object({
    content: z.string().min(1).max(5000),
  }),
});

export const commentParamSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
    commentId: z.string().length(24),
  }),
});

export const getCommentsSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>['body'];
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>['body'];
