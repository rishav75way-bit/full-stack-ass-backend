import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as pageController from './page.controller';
import * as validators from './page.validators';

export const pageRoutes = Router();

pageRoutes.use(requireAuth);

pageRoutes.post(
  '/:workspaceId/pages',
  validate(validators.createPageSchema),
  pageController.createPage
);

pageRoutes.get(
  '/:workspaceId/pages',
  validate(validators.getPagesSchema),
  pageController.getPages
);

pageRoutes.get(
  '/:workspaceId/pages/:pageId',
  validate(validators.pageParamSchema),
  pageController.getPageById
);

pageRoutes.patch(
  '/:workspaceId/pages/:pageId',
  validate(validators.updatePageSchema),
  pageController.updatePage
);

pageRoutes.post(
  '/:workspaceId/pages/:pageId/publish',
  validate(validators.publishPageSchema),
  pageController.publishPage
);

pageRoutes.post(
  '/:workspaceId/pages/:pageId/unpublish',
  validate(validators.publishPageSchema),
  pageController.unpublishPage
);

pageRoutes.patch(
  '/:workspaceId/pages/:pageId/permissions',
  pageController.updatePagePermissions
);

pageRoutes.delete(
  '/:workspaceId/pages/:pageId',
  validate(validators.pageParamSchema),
  pageController.deletePage
);
