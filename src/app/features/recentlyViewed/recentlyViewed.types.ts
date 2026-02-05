import { Document, Types } from 'mongoose';

export interface RecentlyViewed {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  pageId: Types.ObjectId;
  viewedAt: Date;
}

export interface RecentlyViewedDocument extends RecentlyViewed, Document<Types.ObjectId> {}
