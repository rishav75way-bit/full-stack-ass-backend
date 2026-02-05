import { Schema, model } from 'mongoose';
import { FavoriteDocument } from './favorite.types';

const favoriteSchema = new Schema<FavoriteDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pageId: {
      type: Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

favoriteSchema.index({ workspaceId: 1, userId: 1, pageId: 1 }, { unique: true });
favoriteSchema.index({ userId: 1, workspaceId: 1 });

export const FavoriteModel = model<FavoriteDocument>('Favorite', favoriteSchema);
