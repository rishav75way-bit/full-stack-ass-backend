import { z } from 'zod';

export const getAttachmentsSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});

export const attachmentParamSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
    attachmentId: z.string().length(24),
  }),
});

export const createAttachmentMetadataSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    pageId: z.string().length(24),
  }),
});
