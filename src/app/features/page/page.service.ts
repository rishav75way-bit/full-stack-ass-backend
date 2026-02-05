import { Types } from 'mongoose';
import { PageModel } from './page.schema';
import { FolderModel } from '../folder/folder.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess, checkPageAccess } from '../workspace/workspace.service';
import { MemberRole } from '../workspace/workspace.types';
import { PageStatus } from './page.types';
import { createVersion } from '../version/version.service';
import { createActivity } from '../activity/activity.service';
import { ActivityType } from '../activity/activity.types';
import type { CreatePageInput, UpdatePageInput } from './page.validators';

export const createPage = async (
  workspaceId: string,
  userId: string,
  input: CreatePageInput
) => {
  await checkWorkspaceAccess(workspaceId, userId, MemberRole.EDITOR);

  if (input.folderId) {
    const folder = await FolderModel.findOne({
      _id: new Types.ObjectId(input.folderId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!folder) {
      throw new AppError('Folder not found', 404);
    }
  }

  const pageData: {
    workspaceId: Types.ObjectId;
    folderId?: Types.ObjectId;
    title: string;
    contentMarkdown: string;
    status: PageStatus;
    createdBy: Types.ObjectId;
    updatedBy: Types.ObjectId;
  } = {
    workspaceId: new Types.ObjectId(workspaceId),
    title: input.title,
    contentMarkdown: input.contentMarkdown || '',
    status: PageStatus.DRAFT,
    createdBy: new Types.ObjectId(userId),
    updatedBy: new Types.ObjectId(userId),
  };

  if (input.folderId) {
    pageData.folderId = new Types.ObjectId(input.folderId);
  }

  const page = await PageModel.create(pageData);

  await createActivity(workspaceId, userId, ActivityType.PAGE_CREATED, page._id.toString(), {
    pageTitle: page.title,
  });

  return page;
};

export const getPages = async (
  workspaceId: string,
  userId: string,
  folderId?: string,
  status?: PageStatus
) => {
  const userRole = await checkWorkspaceAccess(workspaceId, userId);

  const query: Record<string, unknown> = {
    workspaceId: new Types.ObjectId(workspaceId),
  };

  if (folderId !== undefined) {
    query.folderId = folderId ? new Types.ObjectId(folderId) : null;
  }

  if (userRole === MemberRole.VIEWER) {
    query.$or = [
      { status: PageStatus.PUBLISHED },
      { permissions: { $elemMatch: { userId: new Types.ObjectId(userId) } } }
    ];
  } else if (status) {
    query.status = status;
  }

  const pages = await PageModel.find(query)
    .sort({ updatedAt: -1 })
    .populate('createdBy', 'firstName lastName email')
    .populate('updatedBy', 'firstName lastName email');

  return pages;
};

export const getPageById = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkPageAccess(workspaceId, pageId, userId, 'VIEWER');

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .populate('createdBy', 'firstName lastName email')
    .populate('updatedBy', 'firstName lastName email');

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  return page;
};

export const updatePage = async (
  workspaceId: string,
  pageId: string,
  userId: string,
  input: UpdatePageInput
) => {
  await checkPageAccess(workspaceId, pageId, userId, 'EDITOR');

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  if (input.folderId !== undefined) {
    if (input.folderId) {
      const folder = await FolderModel.findOne({
        _id: new Types.ObjectId(input.folderId),
        workspaceId: new Types.ObjectId(workspaceId),
      });

      if (!folder) {
        throw new AppError('Folder not found', 404);
      }
      page.folderId = new Types.ObjectId(input.folderId);
    } else if (input.folderId === null) {
      page.set('folderId', undefined);
    }
  }

  if (input.title !== undefined) {
    page.title = input.title;
  }

  if (input.contentMarkdown !== undefined) {
    page.contentMarkdown = input.contentMarkdown;
    if (page.status === PageStatus.PUBLISHED) {
      page.status = PageStatus.DRAFT;
    }
  }

  page.updatedBy = new Types.ObjectId(userId);

  await page.save();

  return page;
};

export const publishPage = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkPageAccess(workspaceId, pageId, userId, 'EDITOR');

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const shouldCreateVersion = page.status === PageStatus.DRAFT;

  page.status = PageStatus.PUBLISHED;
  page.publishedAt = new Date();
  page.updatedBy = new Types.ObjectId(userId);

  await page.save();

  await createActivity(workspaceId, userId, ActivityType.PAGE_PUBLISHED, page._id.toString(), {
    pageTitle: page.title,
  });

  if (shouldCreateVersion) {
    await createVersion(pageId, workspaceId, userId);
  }

  return page;
};

export const unpublishPage = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId, MemberRole.EDITOR);

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  page.status = PageStatus.DRAFT;
  page.updatedBy = new Types.ObjectId(userId);

  await page.save();

  return page;
};

export const deletePage = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkPageAccess(workspaceId, pageId, userId, 'EDITOR');

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  await PageModel.findByIdAndDelete(pageId);

  await createActivity(workspaceId, userId, ActivityType.PAGE_DELETED, pageId, {
    pageTitle: page.title,
  });
};

export const updatePagePermissions = async (
  workspaceId: string,
  pageId: string,
  userId: string,
  permissions: { userId: string; role: 'EDITOR' | 'VIEWER' }[]
) => {
  await checkPageAccess(workspaceId, pageId, userId, 'EDITOR');

  const page = await PageModel.findOneAndUpdate(
    { _id: new Types.ObjectId(pageId), workspaceId: new Types.ObjectId(workspaceId) },
    {
      permissions: permissions.map(p => ({
        userId: new Types.ObjectId(p.userId),
        role: p.role
      }))
    },
    { new: true }
  );

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  return page;
};
