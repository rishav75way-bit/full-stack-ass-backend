import { Types } from 'mongoose';
import { CommentModel } from './comment.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess } from '../workspace/workspace.service';
import type { CreateCommentInput, UpdateCommentInput } from './comment.validators';

export const createComment = async (
  workspaceId: string,
  pageId: string,
  userId: string,
  input: CreateCommentInput
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  if (input.parentId) {
    const parentComment = await CommentModel.findOne({
      _id: new Types.ObjectId(input.parentId),
      pageId: new Types.ObjectId(pageId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!parentComment) {
      throw new AppError('Parent comment not found', 404);
    }
  }

  const commentData: {
    pageId: Types.ObjectId;
    workspaceId: Types.ObjectId;
    userId: Types.ObjectId;
    parentId?: Types.ObjectId;
    content: string;
  } = {
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    content: input.content,
  };

  if (input.parentId) {
    commentData.parentId = new Types.ObjectId(input.parentId);
  }

  const comment = await CommentModel.create(commentData);

  await comment.populate('userId', 'firstName lastName email');

  return comment;
};

export const getComments = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const comments = await CommentModel.find({
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .sort({ createdAt: 1 })
    .populate('userId', 'firstName lastName email');

  return comments;
};

export const updateComment = async (
  workspaceId: string,
  pageId: string,
  commentId: string,
  userId: string,
  input: UpdateCommentInput
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const comment = await CommentModel.findOne({
    _id: new Types.ObjectId(commentId),
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  });

  if (!comment) {
    throw new AppError('Comment not found or unauthorized', 404);
  }

  comment.content = input.content;
  await comment.save();

  await comment.populate('userId', 'firstName lastName email');

  return comment;
};

export const deleteComment = async (
  workspaceId: string,
  pageId: string,
  commentId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const comment = await CommentModel.findOne({
    _id: new Types.ObjectId(commentId),
    pageId: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  });

  if (!comment) {
    throw new AppError('Comment not found or unauthorized', 404);
  }

  await CommentModel.deleteMany({
    parentId: comment._id,
  });

  await CommentModel.findByIdAndDelete(commentId);
};
