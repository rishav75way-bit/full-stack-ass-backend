import { Document, Types } from 'mongoose';

export interface Attachment {
  pageId: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  filename: string;
  mimeType: string;
  size: number;
  path: string;
  createdAt: Date;
}

export interface AttachmentDocument extends Attachment, Document<Types.ObjectId> {}
