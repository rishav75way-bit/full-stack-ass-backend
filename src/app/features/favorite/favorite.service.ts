import { Types } from 'mongoose';
import { FavoriteModel } from './favorite.schema';
import { PageModel } from '../page/page.schema';
import { AppError } from '../../common/helpers/AppError';
import { checkWorkspaceAccess } from '../workspace/workspace.service';

export const addFavorite = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const page = await PageModel.findOne({
    _id: new Types.ObjectId(pageId),
    workspaceId: new Types.ObjectId(workspaceId),
  });

  if (!page) {
    throw new AppError('Page not found', 404);
  }

  const existing = await FavoriteModel.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    pageId: new Types.ObjectId(pageId),
  });

  if (existing) {
    throw new AppError('Page already in favorites', 409);
  }

  const favorite = await FavoriteModel.create({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    pageId: new Types.ObjectId(pageId),
  });

  return favorite;
};

export const removeFavorite = async (
  workspaceId: string,
  pageId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const favorite = await FavoriteModel.findOneAndDelete({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
    pageId: new Types.ObjectId(pageId),
  });

  if (!favorite) {
    throw new AppError('Favorite not found', 404);
  }
};

export const getFavorites = async (
  workspaceId: string,
  userId: string
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const favorites = await FavoriteModel.find({
    workspaceId: new Types.ObjectId(workspaceId),
    userId: new Types.ObjectId(userId),
  })
    .sort({ createdAt: -1 })
    .populate('pageId');

  return favorites;
};
