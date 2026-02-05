import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as commentController from './comment.controller';
import * as validators from './comment.validators';

export const commentRoutes = Router();

commentRoutes.use(requireAuth);

commentRoutes.post(
  '/:workspaceId/pages/:pageId/comments',
  validate(validators.createCommentSchema),
  commentController.createComment
);

commentRoutes.get(
  '/:workspaceId/pages/:pageId/comments',
  validate(validators.getCommentsSchema),
  commentController.getComments
);

commentRoutes.patch(
  '/:workspaceId/pages/:pageId/comments/:commentId',
  validate(validators.updateCommentSchema),
  commentController.updateComment
);

commentRoutes.delete(
  '/:workspaceId/pages/:pageId/comments/:commentId',
  validate(validators.commentParamSchema),
  commentController.deleteComment
);
