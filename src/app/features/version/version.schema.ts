import { Schema, model } from 'mongoose';
import { VersionDocument } from './version.types';

const versionSchema = new Schema<VersionDocument>(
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
    versionNumber: {
      type: Number,
      required: true,
    },
    titleSnapshot: {
      type: String,
      required: true,
    },
    contentSnapshot: {
      type: String,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

versionSchema.index({ pageId: 1, versionNumber: 1 }, { unique: true });
versionSchema.index({ workspaceId: 1, pageId: 1 });

export const VersionModel = model<VersionDocument>('Version', versionSchema);
