import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as commentService from './comment.service';
import type { CreateCommentInput, UpdateCommentInput } from './comment.validators';

export const createComment = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const input = req.body as CreateCommentInput;
    const comment = await commentService.createComment(
      workspaceId,
      pageId,
      req.userId as string,
      input
    );
    res.status(201).json(comment);
  }
);

export const getComments = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const comments = await commentService.getComments(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(comments);
  }
);

export const updateComment = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const commentId = req.params.commentId as string;
    const input = req.body as UpdateCommentInput;
    const comment = await commentService.updateComment(
      workspaceId,
      pageId,
      commentId,
      req.userId as string,
      input
    );
    res.status(200).json(comment);
  }
);

export const deleteComment = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const commentId = req.params.commentId as string;
    await commentService.deleteComment(
      workspaceId,
      pageId,
      commentId,
      req.userId as string
    );
    res.status(204).send();
  }
);
