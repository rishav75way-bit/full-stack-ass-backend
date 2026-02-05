import { Types } from 'mongoose';
import { ActivityModel } from './activity.schema';
import { ActivityType } from './activity.types';
import { checkWorkspaceAccess } from '../workspace/workspace.service';

export const createActivity = async (
  workspaceId: string,
  actorId: string,
  type: ActivityType,
  entityId: string,
  metadata?: Record<string, unknown>
) => {
  const activity = await ActivityModel.create({
    workspaceId: new Types.ObjectId(workspaceId),
    actorId: new Types.ObjectId(actorId),
    type,
    entityId: new Types.ObjectId(entityId),
    metadata: metadata || {},
  });

  return activity;
};

export const getActivities = async (
  workspaceId: string,
  userId: string,
  limit = 50
) => {
  await checkWorkspaceAccess(workspaceId, userId);

  const activities = await ActivityModel.find({
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('actorId', 'firstName lastName email');

  return activities;
};
