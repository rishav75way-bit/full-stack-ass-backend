import { Schema, model } from 'mongoose';
import { PageDocument, PageStatus } from './page.types';

const pageSchema = new Schema<PageDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    folderId: {
      type: Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    contentMarkdown: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(PageStatus),
      default: PageStatus.DRAFT,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    permissions: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['EDITOR', 'VIEWER'] },
      },
    ],
  },
  {
    timestamps: true,
  }
);

pageSchema.index({ workspaceId: 1, status: 1 });
pageSchema.index({ workspaceId: 1, folderId: 1 });
pageSchema.index({ workspaceId: 1, title: 'text', contentMarkdown: 'text' });

export const PageModel = model<PageDocument>('Page', pageSchema);
