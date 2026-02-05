import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as searchController from './search.controller';
import * as validators from './search.validators';

export const searchRoutes = Router();

searchRoutes.use(requireAuth);

searchRoutes.get(
  '/:workspaceId/search',
  validate(validators.searchSchema),
  searchController.searchPages
);
