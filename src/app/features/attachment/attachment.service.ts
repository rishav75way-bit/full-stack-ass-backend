import { Types } from 'mongoose';
import { AttachmentModel } from './attachment.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess } from '../workspace/workspace.service';
import { MemberRole } from '../workspace/workspace.types';

export const createAttachment = async (
  workspaceId: string,
  pageId: string,
  userId: string,
  filename: string,
  mimeType: string,
  size: number,
  path: string
) => {
  await checkWorkspaceAccess(workspaceId, userId, MemberRole.EDITOR);

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const attachment = await AttachmentModel.create({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    filename,
    mimeType,
    size,
    path,
  });

  await attachment.populate('userId', 'firstName lastName email');

  return attachment;
};

export const getAttachments = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const attachments = await AttachmentModel.find({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .sort({ createdAt: -1 })
    .populate('userId', 'firstName lastName email');

  return attachments;
};

export const getAttachmentById = async (
  workspaceId: string,
  pageId: string,
  attachmentId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const attachment = await AttachmentModel.findOne({
    _id: new Types.ObjectId(attachmentId),
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!attachment) {
    throw new AppError('Attachment not found', 404);
  }

  return attachment;
};

export const deleteAttachment = async (
  workspaceId: string,
  pageId: string,
  attachmentId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId, MemberRole.EDITOR);

  const attachment = await AttachmentModel.findOne({
    _id: new Types.ObjectId(attachmentId),
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!attachment) {
    throw new AppError('Attachment not found', 404);
  }

  await AttachmentModel.findByIdAndDelete(attachmentId);

  return attachment;
};
