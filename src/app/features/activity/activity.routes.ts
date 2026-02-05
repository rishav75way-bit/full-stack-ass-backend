import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as activityController from './activity.controller';
import * as validators from './activity.validators';

export const activityRoutes = Router();

activityRoutes.use(requireAuth);

activityRoutes.get(
  '/:workspaceId/activities',
  validate(validators.getActivitiesSchema),
  activityController.getActivities
);
