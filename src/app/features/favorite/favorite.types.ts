import { Document, Types } from 'mongoose';

export interface Favorite {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  pageId: Types.ObjectId;
  createdAt: Date;
}

export interface FavoriteDocument extends Favorite, Document<Types.ObjectId> {}
