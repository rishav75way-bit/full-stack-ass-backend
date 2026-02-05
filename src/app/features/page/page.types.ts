import { Document, Types } from 'mongoose';

export enum PageStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

export interface PagePermission {
  userId: Types.ObjectId;
  role: 'EDITOR' | 'VIEWER';
}

export interface Page {
  workspaceId: Types.ObjectId;
  folderId?: Types.ObjectId;
  title: string;
  contentMarkdown: string;
  status: PageStatus;
  publishedAt?: Date;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  permissions?: PagePermission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PageDocument extends Page, Document<Types.ObjectId> { }
