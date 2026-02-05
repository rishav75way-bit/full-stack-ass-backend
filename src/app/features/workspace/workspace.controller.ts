import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as workspaceService from './workspace.service';
import type { 
  CreateWorkspaceInput, 
  UpdateWorkspaceInput, 
  UpdateMemberRoleInput, 
  InviteMemberInput 
} from './workspace.validators';

export const createWorkspace = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const input = req.body as CreateWorkspaceInput;
    const workspace = await workspaceService.createWorkspace(
      req.userId as string,
      input
    );
    res.status(201).json(workspace);
  }
);

export const getUserWorkspaces = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaces = await workspaceService.getUserWorkspaces(
      req.userId as string
    );
    res.status(200).json(workspaces);
  }
);

export const getWorkspaceById = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const result = await workspaceService.getWorkspaceById(
      workspaceId,
      req.userId as string
    );
    res.status(200).json(result);
  }
);

export const updateWorkspace = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const input = req.body as UpdateWorkspaceInput;
    const workspace = await workspaceService.updateWorkspace(
      workspaceId,
      req.userId as string,
      input
    );
    res.status(200).json(workspace);
  }
);

export const deleteWorkspace = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    await workspaceService.deleteWorkspace(
      workspaceId,
      req.userId as string
    );
    res.status(204).send();
  }
);

export const getWorkspaceMembers = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const members = await workspaceService.getWorkspaceMembers(
      workspaceId,
      req.userId as string
    );
    res.status(200).json(members);
  }
);

export const inviteMember = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const input = req.body as InviteMemberInput;
    const membership = await workspaceService.inviteMember(
      workspaceId,
      req.userId as string,
      input
    );
    res.status(201).json(membership);
  }
);

export const updateMemberRole = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const membershipId = req.params.membershipId as string;
    const input = req.body as UpdateMemberRoleInput;
    const membership = await workspaceService.updateMemberRole(
      workspaceId,
      membershipId,
      req.userId as string,
      input
    );
    res.status(200).json(membership);
  }
);

export const removeMember = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const membershipId = req.params.membershipId as string;
    await workspaceService.removeMember(
      workspaceId,
      membershipId,
      req.userId as string
    );
    res.status(204).send();
  }
);
