import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as favoriteService from './favorite.service';

export const addFavorite = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const favorite = await favoriteService.addFavorite(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(201).json(favorite);
  }
);

export const removeFavorite = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    await favoriteService.removeFavorite(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(204).send();
  }
);

export const getFavorites = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const favorites = await favoriteService.getFavorites(
      workspaceId,
      req.userId as string
    );
    res.status(200).json(favorites);
  }
);
