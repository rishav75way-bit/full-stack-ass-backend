import { Schema, model } from 'mongoose';
import { CommentDocument } from './comment.types';

const commentSchema = new Schema<CommentDocument>(
  {
    pageId: {
      type: Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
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
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
      index: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 5000,
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ pageId: 1, createdAt: -1 });
commentSchema.index({ workspaceId: 1, pageId: 1 });

export const CommentModel = model<CommentDocument>('Comment', commentSchema);
