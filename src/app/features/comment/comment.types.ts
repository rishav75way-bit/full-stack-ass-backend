import { Document, Types } from 'mongoose';

export interface Comment {
  pageId: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  parentId?: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentDocument extends Comment, Document<Types.ObjectId> {}
