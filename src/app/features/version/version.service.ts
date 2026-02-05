import { Types } from 'mongoose';
import { VersionModel } from './version.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess } from '../workspace/workspace.service';

export const createVersion = async (
  pageId: string,
  workspaceId: string,
  userId: string
) => {
  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const latestVersion = await VersionModel.findOne({
    pageId: new Types.ObjectId(pageId),
  }).sort({ versionNumber: -1 });

  const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

  const version = await VersionModel.create({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    versionNumber,
    titleSnapshot: page.title,
    contentSnapshot: page.contentMarkdown,
    createdBy: new Types.ObjectId(userId),
  });

  return version;
};

export const getVersions = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const versions = await VersionModel.find({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .sort({ versionNumber: -1 })
    .populate('createdBy', 'firstName lastName email');

  return versions;
};

export const getVersionByNumber = async (
  workspaceId: string,
  pageId: string,
  versionNumber: number,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const version = await VersionModel.findOne({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    versionNumber,
  }).populate('createdBy', 'firstName lastName email');

  if (!version) {
    throw new AppError('Version not found', 404);
  }

  return version;
};

export const compareVersions = async (
  workspaceId: string,
  pageId: string,
  fromVersion: number,
  toVersion: number,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const [from, to] = await Promise.all([
    VersionModel.findOne({
      pageId: new Types.ObjectId(pageId),
      workspaceId: new Types.ObjectId(workspaceId),
      versionNumber: fromVersion,
    }),
    VersionModel.findOne({
      pageId: new Types.ObjectId(pageId),
      workspaceId: new Types.ObjectId(workspaceId),
      versionNumber: toVersion,
    }),
  ]);

  if (!from || !to) {
    throw new AppError('One or both versions not found', 404);
  }

  return {
    from: {
      versionNumber: from.versionNumber,
      title: from.titleSnapshot,
      content: from.contentSnapshot,
      createdAt: from.createdAt,
    },
    to: {
      versionNumber: to.versionNumber,
      title: to.titleSnapshot,
      content: to.contentSnapshot,
      createdAt: to.createdAt,
    },
  };
};
