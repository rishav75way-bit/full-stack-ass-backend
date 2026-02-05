import { z } from 'zod';

export const createFolderSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  body: z.object({
    name: z.string().min(1).max(200),
    parentId: z.string().length(24).optional(),
  }),
});

export const updateFolderSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    folderId: z.string().length(24),
  }),
  body: z.object({
    name: z.string().min(1).max(200),
  }),
});

export const folderParamSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    folderId: z.string().length(24),
  }),
});

export const getFoldersSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  query: z.object({
    parentId: z.string().length(24).optional(),
  }),
});

export type CreateFolderInput = z.infer<typeof createFolderSchema>['body'];
export type UpdateFolderInput = z.infer<typeof updateFolderSchema>['body'];
