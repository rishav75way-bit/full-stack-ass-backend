import { Schema, model } from 'mongoose';
import { AttachmentDocument } from './attachment.types';

const attachmentSchema = new Schema<AttachmentDocument>(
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
    filename: {
      type: String,
      required: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

attachmentSchema.index({ workspaceId: 1, pageId: 1 });

export const AttachmentModel = model<AttachmentDocument>('Attachment', attachmentSchema);
