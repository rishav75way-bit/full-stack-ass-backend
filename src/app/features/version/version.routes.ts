import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as versionController from './version.controller';
import * as validators from './version.validators';

export const versionRoutes = Router();

versionRoutes.use(requireAuth);

versionRoutes.get(
  '/:workspaceId/pages/:pageId/versions',
  validate(validators.getVersionsSchema),
  versionController.getVersions
);

versionRoutes.get(
  '/:workspaceId/pages/:pageId/versions/compare',
  validate(validators.compareVersionsSchema),
  versionController.compareVersions
);

versionRoutes.get(
  '/:workspaceId/pages/:pageId/versions/:versionNumber',
  validate(validators.getVersionSchema),
  versionController.getVersionByNumber
);
