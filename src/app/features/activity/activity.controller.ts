import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as activityService from './activity.service';

export const getActivities = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const limit = req.query.limit as string | undefined;
    const activities = await activityService.getActivities(
      workspaceId,
      req.userId as string,
      limit ? parseInt(limit) : 50
    );
    res.status(200).json(activities);
  }
);
