import { Document, Types } from 'mongoose';

export enum ActivityType {
  PAGE_CREATED = 'PAGE_CREATED',
  PAGE_UPDATED = 'PAGE_UPDATED',
  PAGE_PUBLISHED = 'PAGE_PUBLISHED',
  PAGE_UNPUBLISHED = 'PAGE_UNPUBLISHED',
  PAGE_DELETED = 'PAGE_DELETED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  FOLDER_CREATED = 'FOLDER_CREATED',
  FOLDER_UPDATED = 'FOLDER_UPDATED',
  FOLDER_DELETED = 'FOLDER_DELETED',
}

export interface Activity {
  workspaceId: Types.ObjectId;
  actorId: Types.ObjectId;
  type: ActivityType;
  entityId: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface ActivityDocument extends Activity, Document<Types.ObjectId> {}
