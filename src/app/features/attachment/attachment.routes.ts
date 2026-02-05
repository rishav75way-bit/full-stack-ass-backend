import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as attachmentController from './attachment.controller';
import * as validators from './attachment.validators';
import { upload } from '../../common/middlewares/upload.middleware';

export const attachmentRoutes = Router();

attachmentRoutes.use(requireAuth);

attachmentRoutes.post(
  '/:workspaceId/pages/:pageId/attachments',
  upload.single('file'),
  validate(validators.createAttachmentMetadataSchema),
  attachmentController.createAttachment
);

attachmentRoutes.get(
  '/:workspaceId/pages/:pageId/attachments',
  validate(validators.getAttachmentsSchema),
  attachmentController.getAttachments
);

attachmentRoutes.get(
  '/:workspaceId/pages/:pageId/attachments/:attachmentId',
  validate(validators.attachmentParamSchema),
  attachmentController.getAttachmentById
);

attachmentRoutes.delete(
  '/:workspaceId/pages/:pageId/attachments/:attachmentId',
  validate(validators.attachmentParamSchema),
  attachmentController.deleteAttachment
);
