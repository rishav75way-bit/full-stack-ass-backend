import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as searchService from './search.service';

export const searchPages = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const q = req.query.q as string;
    const pages = await searchService.searchPages(
      workspaceId,
      q,
      req.userId as string
    );
    res.status(200).json(pages);
  }
);
