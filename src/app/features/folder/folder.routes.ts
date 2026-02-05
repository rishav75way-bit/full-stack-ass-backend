import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as folderController from './folder.controller';
import * as validators from './folder.validators';

export const folderRoutes = Router();

folderRoutes.use(requireAuth);

folderRoutes.post(
  '/:workspaceId/folders',
  validate(validators.createFolderSchema),
  folderController.createFolder
);

folderRoutes.patch(
  '/:workspaceId/folders/:folderId/permissions',
  folderController.updateFolderPermissions
);

folderRoutes.get(
  '/:workspaceId/folders',
  validate(validators.getFoldersSchema),
  folderController.getFolders
);

folderRoutes.get(
  '/:workspaceId/folders/tree',
  folderController.getFolderTree
);

folderRoutes.get(
  '/:workspaceId/folders/:folderId',
  validate(validators.folderParamSchema),
  folderController.getFolderById
);

folderRoutes.patch(
  '/:workspaceId/folders/:folderId',
  validate(validators.updateFolderSchema),
  folderController.updateFolder
);

folderRoutes.delete(
  '/:workspaceId/folders/:folderId',
  validate(validators.folderParamSchema),
  folderController.deleteFolder
);
