import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as recentlyViewedController from './recentlyViewed.controller';
import * as validators from './recentlyViewed.validators';

export const recentlyViewedRoutes = Router();

recentlyViewedRoutes.use(requireAuth);

recentlyViewedRoutes.post(
  '/:workspaceId/pages/:pageId/view',
  validate(validators.trackViewSchema),
  recentlyViewedController.trackPageView
);

recentlyViewedRoutes.get(
  '/:workspaceId/recently-viewed',
  validate(validators.getRecentlyViewedSchema),
  recentlyViewedController.getRecentlyViewed
);
