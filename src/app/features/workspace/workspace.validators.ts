import { z } from 'zod';
import { MemberRole } from './workspace.types';

export const createWorkspaceSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
  }),
});

export const updateWorkspaceSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  body: z.object({
    name: z.string().min(1).max(100),
  }),
});

export const workspaceParamSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
});

export const updateMemberRoleSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
    membershipId: z.string().length(24),
  }),
  body: z.object({
    role: z.enum([MemberRole.OWNER, MemberRole.EDITOR, MemberRole.VIEWER]),
  }),
});

export const inviteMemberSchema = z.object({
  params: z.object({
    workspaceId: z.string().length(24),
  }),
  body: z.object({
    email: z.string().email(),
    role: z.enum([MemberRole.EDITOR, MemberRole.VIEWER]),
  }),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>['body'];
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>['body'];
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>['body'];
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>['body'];
