import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as recentlyViewedService from './recentlyViewed.service';

export const trackPageView = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    await recentlyViewedService.trackPageView(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(204).send();
  }
);

export const getRecentlyViewed = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const recent = await recentlyViewedService.getRecentlyViewed(
      workspaceId,
      req.userId as string
    );
    res.status(200).json(recent);
  }
);
