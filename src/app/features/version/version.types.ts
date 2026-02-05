import { Document, Types } from 'mongoose';

export interface Version {
  pageId: Types.ObjectId;
  workspaceId: Types.ObjectId;
  versionNumber: number;
  titleSnapshot: string;
  contentSnapshot: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
}

export interface VersionDocument extends Version, Document<Types.ObjectId> {}
