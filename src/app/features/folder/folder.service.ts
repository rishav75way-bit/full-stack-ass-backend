import { Types } from 'mongoose';
import { FolderModel } from './folder.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess, checkFolderAccess } from '../workspace/workspace.service';
import { MemberRole } from '../workspace/workspace.types';
import { createActivity } from '../activity/activity.service';
import { ActivityType } from '../activity/activity.types';
import type { CreateFolderInput, UpdateFolderInput } from './folder.validators';

export const createFolder = async (
  workspaceId: string,
  userId: string,
  input: CreateFolderInput
) => {
  await checkWorkspaceAccess(workspaceId, userId, MemberRole.EDITOR);

  if (input.parentId) {
    const parentFolder = await FolderModel.findOne({
      _id: new Types.ObjectId(input.parentId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!parentFolder) {
      throw new AppError('Parent folder not found', 404);
    }
  }

  const folderData: {
    workspaceId: Types.ObjectId;
    parentId?: Types.ObjectId;
    name: string;
    createdBy: Types.ObjectId;
  } = {
    workspaceId: new Types.ObjectId(workspaceId),
    name: input.name,
    createdBy: new Types.ObjectId(userId),
  };

  if (input.parentId) {
    folderData.parentId = new Types.ObjectId(input.parentId);
  }

  const folder = await FolderModel.create(folderData);

  await createActivity(workspaceId, userId, ActivityType.FOLDER_CREATED, folder._id.toString(), {
    folderName: folder.name,
  });

  return folder;
};

export const getFolders = async (
  workspaceId: string,
  userId: string,
  parentId?: string
) => {
  const userRole = await checkWorkspaceAccess(workspaceId, userId);

  const query: Record<string, unknown> = {
    workspaceId: new Types.ObjectId(workspaceId),
  };

  if (parentId) {
    query.parentId = new Types.ObjectId(parentId);
  } else {
    query.parentId = { $exists: false };
  }

  if (userRole === MemberRole.VIEWER) {
    query.permissions = { $elemMatch: { userId: new Types.ObjectId(userId) } };
  }

  const folders = await FolderModel.find(query).sort({ name: 1 });

  return folders;
};

export const getFolderById = async (
  workspaceId: string,
  folderId: string,
  userId: string
) => {
  await checkFolderAccess(workspaceId, folderId, userId, 'VIEWER');

  const folder = await FolderModel.findOne({
    _id: new Types.ObjectId(folderId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!folder) {
    throw new AppError('Folder not found', 404);
  }

  return folder;
};

export const updateFolder = async (
  workspaceId: string,
  folderId: string,
  userId: string,
  input: UpdateFolderInput
) => {
  await checkFolderAccess(workspaceId, folderId, userId, 'EDITOR');

  const folder = await FolderModel.findOneAndUpdate(
    {
      _id: new Types.ObjectId(folderId),
      workspaceId: new Types.ObjectId(workspaceId),
    },
    { name: input.name },
    { new: true }
  );

  if (!folder) {
    throw new AppError('Folder not found', 404);
  }

  return folder;
};

export const deleteFolder = async (
  workspaceId: string,
  folderId: string,
  userId: string
) => {
  await checkFolderAccess(workspaceId, folderId, userId, 'EDITOR');

  const folder = await FolderModel.findOne({
    _id: new Types.ObjectId(folderId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!folder) {
    throw new AppError('Folder not found', 404);
  }

  const childFolders = await FolderModel.find({
    parentId: folder._id,
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (childFolders.length > 0) {
    throw new AppError('Cannot delete folder with subfolders', 400);
  }

  const pagesInFolder = await PageModel.find({
    folderId: folder._id,
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (pagesInFolder.length > 0) {
    throw new AppError('Cannot delete folder with pages', 400);
  }

  await FolderModel.findByIdAndDelete(folderId);

  await createActivity(workspaceId, userId, ActivityType.FOLDER_DELETED, folderId, {
    folderName: folder.name,
  });
};

export const getFolderTree = async (workspaceId: string, userId: string) => {
  const userRole = await checkWorkspaceAccess(workspaceId, userId);

  const query: Record<string, any> = {
    workspaceId: new Types.ObjectId(workspaceId),
  };

  if (userRole === MemberRole.VIEWER) {
    query.permissions = { $elemMatch: { userId: new Types.ObjectId(userId) } };
  }

  const folders = await FolderModel.find(query).sort({ name: 1 });

  const folderMap = new Map();
  const tree: unknown[] = [];

  folders.forEach(folder => {
    folderMap.set(folder._id.toString(), {
      ...folder.toObject(),
      children: [],
    });
  });

  folders.forEach(folder => {
    const folderNode = folderMap.get(folder._id.toString());
    if (folder.parentId) {
      const parent = folderMap.get(folder.parentId.toString());
      if (parent) {
        parent.children.push(folderNode);
      }
    } else {
      tree.push(folderNode);
    }
  });

  return tree;
};

export const updateFolderPermissions = async (
  workspaceId: string,
  folderId: string,
  userId: string,
  permissions: { userId: string; role: 'EDITOR' | 'VIEWER' }[]
) => {
  await checkFolderAccess(workspaceId, folderId, userId, 'EDITOR');

  const folder = await FolderModel.findOneAndUpdate(
    { _id: new Types.ObjectId(folderId), workspaceId: new Types.ObjectId(workspaceId) },
    {
      permissions: permissions.map(p => ({
        userId: new Types.ObjectId(p.userId),
        role: p.role
      }))
    },
    { new: true }
  );

  if (!folder) {
    throw new AppError('Folder not found', 404);
  }

  return folder;
};
