import { Document, Types } from 'mongoose';

export enum MemberRole {
  OWNER = 'OWNER',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

export interface Workspace {
  name: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceDocument extends Workspace, Document<Types.ObjectId> {}

export interface Membership {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  role: MemberRole;
  createdAt: Date;
}

export interface MembershipDocument extends Membership, Document<Types.ObjectId> {}
