import { Types } from 'mongoose';
import { WorkspaceModel, MembershipModel } from './workspace.schema';
import { UserModel } from '../user/user.schema';
import { MemberRole } from './workspace.types';
import { AppError } from '../../common/helpers/AppError';
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  UpdateMemberRoleInput,
  InviteMemberInput
} from './workspace.validators';

export const createWorkspace = async (
  userId: string,
  input: CreateWorkspaceInput
) => {
  const workspace = await WorkspaceModel.create({
    name: input.name,
    createdBy: new Types.ObjectId(userId),
  });

  await MembershipModel.create({
    workspaceId: workspace._id,
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  return workspace;
};

export const getUserWorkspaces = async (userId: string) => {
  const memberships = await MembershipModel.find({
    userId: new Types.ObjectId(userId),
  }).populate('workspaceId');

  return memberships.map(m => ({
    workspace: m.workspaceId,
    role: m.role,
    membershipId: m._id.toString(),
  }));
};

export const getWorkspaceById = async (workspaceId: string, userId: string) => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  });

  if (!membership) {
    throw new AppError('Workspace not found or access denied', 404);
  }

  const workspace = await WorkspaceModel.findById(workspaceId);

  if (!workspace) {
    throw new AppError('Workspace not found', 404);
  }

  return {
    workspace,
    role: membership.role,
  };
};

export const updateWorkspace = async (
  workspaceId: string,
  userId: string,
  input: UpdateWorkspaceInput
) => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  if (!membership) {
    throw new AppError('Only workspace owners can update workspace', 403);
  }

  const workspace = await WorkspaceModel.findByIdAndUpdate(
    workspaceId,
    { name: input.name },
    { new: true }
  );

  if (!workspace) {
    throw new AppError('Workspace not found', 404);
  }

  return workspace;
};

export const deleteWorkspace = async (workspaceId: string, userId: string) => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  if (!membership) {
    throw new AppError('Only workspace owners can delete workspace', 403);
  }

  await WorkspaceModel.findByIdAndDelete(workspaceId);
  await MembershipModel.deleteMany({ workspaceId: new Types.ObjectId(workspaceId) });
};

export const getWorkspaceMembers = async (workspaceId: string, userId: string) => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  }).lean();

  if (!membership) {
    throw new AppError('Access denied', 403);
  }

  const members = await MembershipModel.find({
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .populate({
      path: 'userId',
      select: 'email firstName lastName'
    })
    .lean();

  return members.map((member: any) => {
    const userData = member.userId;
    return {
      _id: member._id,
      role: member.role,
      user: userData && typeof userData === 'object' ? {
        ...userData,
        _id: userData._id?.toString()
      } : null,
      createdAt: member.createdAt,
    };
  });
};

export const inviteMember = async (
  workspaceId: string,
  userId: string,
  input: InviteMemberInput
) => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  if (!membership) {
    throw new AppError('Only workspace owners can invite members', 403);
  }

  const invitedUser = await UserModel.findOne({ email: input.email });

  if (!invitedUser) {
    throw new AppError('User not found', 404);
  }

  const existingMembership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: invitedUser._id,
  });

  if (existingMembership) {
    throw new AppError('User is already a member', 409);
  }

  const newMembership = await MembershipModel.create({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: invitedUser._id,
    role: input.role,
  });

  return newMembership;
};

export const updateMemberRole = async (
  workspaceId: string,
  membershipId: string,
  userId: string,
  input: UpdateMemberRoleInput
) => {
  const ownerMembership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  if (!ownerMembership) {
    throw new AppError('Only workspace owners can update member roles', 403);
  }

  const membership = await MembershipModel.findOneAndUpdate(
    {
      _id: new Types.ObjectId(membershipId),
      workspaceId: new Types.ObjectId(workspaceId),
    },
    { role: input.role },
    { new: true }
  );

  if (!membership) {
    throw new AppError('Membership not found', 404);
  }

  return membership;
};

export const removeMember = async (
  workspaceId: string,
  membershipId: string,
  userId: string
) => {
  const ownerMembership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    role: MemberRole.OWNER,
  });

  if (!ownerMembership) {
    throw new AppError('Only workspace owners can remove members', 403);
  }

  const membership = await MembershipModel.findById(membershipId);

  if (!membership || membership.workspaceId.toString() !== workspaceId) {
    throw new AppError('Membership not found', 404);
  }

  if (membership.userId.toString() === userId) {
    throw new AppError('Cannot remove yourself from workspace', 400);
  }

  await MembershipModel.findByIdAndDelete(membershipId);
};

export const checkWorkspaceAccess = async (
  workspaceId: string,
  userId: string,
  minimumRole?: MemberRole
): Promise<MemberRole> => {
  const membership = await MembershipModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  });

  if (!membership) {
    throw new AppError('Access denied', 403);
  }

  if (minimumRole) {
    const roleHierarchy = {
      [MemberRole.VIEWER]: 1,
      [MemberRole.EDITOR]: 2,
      [MemberRole.OWNER]: 3,
    };

    if (roleHierarchy[membership.role] < roleHierarchy[minimumRole]) {
      throw new AppError('Insufficient permissions', 403);
    }
  }

  return membership.role;
};

export const checkPageAccess = async (
  workspaceId: string,
  pageId: string,
  userId: string,
  minimumRole: 'VIEWER' | 'EDITOR' = 'VIEWER'
) => {
  const globalRole = await checkWorkspaceAccess(workspaceId, userId);

  if (globalRole === MemberRole.OWNER) return;

  const page = await (require('../page/page.schema').PageModel).findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const userPermission = page.permissions?.find((p: any) => p.userId.toString() === userId);

  if (userPermission) {
    if (minimumRole === 'EDITOR' && userPermission.role !== 'EDITOR') {
      throw new AppError('Insufficient page permissions', 403);
    }
    return;
  }

  if (minimumRole === 'EDITOR' && globalRole === MemberRole.VIEWER) {
    throw new AppError('Insufficient workspace permissions to edit this page', 403);
  }
};

export const checkFolderAccess = async (
  workspaceId: string,
  folderId: string,
  userId: string,
  minimumRole: 'VIEWER' | 'EDITOR' = 'VIEWER'
) => {
  const globalRole = await checkWorkspaceAccess(workspaceId, userId);

  if (globalRole === MemberRole.OWNER) return;

  const folder = await (require('../folder/folder.schema').FolderModel).findOne({
    _id: new Types.ObjectId(folderId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!folder) {
    throw new AppError('Folder not found', 404);
  }

  const userPermission = folder.permissions?.find((p: any) => p.userId.toString() === userId);

  if (userPermission) {
    if (minimumRole === 'EDITOR' && userPermission.role !== 'EDITOR') {
      throw new AppError('Insufficient folder permissions', 403);
    }
    return;
  }

  if (minimumRole === 'EDITOR' && globalRole === MemberRole.VIEWER) {
    throw new AppError('Insufficient workspace permissions to manage this folder', 403);
  }
};
