import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as versionService from './version.service';

export const getVersions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const versions = await versionService.getVersions(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(versions);
  }
);

export const getVersionByNumber = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const versionNumber = req.params.versionNumber as string;
    const version = await versionService.getVersionByNumber(
      workspaceId,
      pageId,
      parseInt(versionNumber),
      req.userId as string
    );
    res.status(200).json(version);
  }
);

export const compareVersions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const from = req.query.from as string;
    const to = req.query.to as string;
    const comparison = await versionService.compareVersions(
      workspaceId,
      pageId,
      parseInt(from),
      parseInt(to),
      req.userId as string
    );
    res.status(200).json(comparison);
  }
);
