import { Schema, model } from 'mongoose';
import { RecentlyViewedDocument } from './recentlyViewed.types';

const recentlyViewedSchema = new Schema<RecentlyViewedDocument>(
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
    viewedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

recentlyViewedSchema.index({ workspaceId: 1, userId: 1, viewedAt: -1 });
recentlyViewedSchema.index({ userId: 1, workspaceId: 1, pageId: 1 });

export const RecentlyViewedModel = model<RecentlyViewedDocument>('RecentlyViewed', recentlyViewedSchema);
