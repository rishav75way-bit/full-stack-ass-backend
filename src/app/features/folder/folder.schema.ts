import { Schema, model } from 'mongoose';
import { FolderDocument } from './folder.types';

const folderSchema = new Schema<FolderDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    createdBy: {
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

folderSchema.index({ workspaceId: 1, parentId: 1 });
folderSchema.index({ workspaceId: 1, name: 1 });

export const FolderModel = model<FolderDocument>('Folder', folderSchema);
