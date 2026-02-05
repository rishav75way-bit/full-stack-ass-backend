import { Document, Types } from 'mongoose';

export interface FolderPermission {
  userId: Types.ObjectId;
  role: 'EDITOR' | 'VIEWER';
}

export interface Folder {
  workspaceId: Types.ObjectId;
  parentId?: Types.ObjectId;
  name: string;
  createdBy: Types.ObjectId;
  permissions?: FolderPermission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FolderDocument extends Folder, Document<Types.ObjectId> { }
