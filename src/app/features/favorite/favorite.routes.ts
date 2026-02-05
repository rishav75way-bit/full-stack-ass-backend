import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as favoriteController from './favorite.controller';
import * as validators from './favorite.validators';

export const favoriteRoutes = Router();

favoriteRoutes.use(requireAuth);

favoriteRoutes.post(
  '/:workspaceId/favorites/:pageId',
  validate(validators.favoriteParamSchema),
  favoriteController.addFavorite
);

favoriteRoutes.delete(
  '/:workspaceId/favorites/:pageId',
  validate(validators.favoriteParamSchema),
  favoriteController.removeFavorite
);

favoriteRoutes.get(
  '/:workspaceId/favorites',
  validate(validators.getFavoritesSchema),
  favoriteController.getFavorites
);
