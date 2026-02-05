import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as pageService from './page.service';
import { PageStatus } from './page.types';
import type { CreatePageInput, UpdatePageInput } from './page.validators';

export const createPage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const input = req.body as CreatePageInput;
    const page = await pageService.createPage(
      workspaceId,
      req.userId as string,
      input
    );
    res.status(201).json(page);
  }
);

export const getPages = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const folderId = req.query.folderId as string | undefined;
    const status = req.query.status as PageStatus | undefined;
    const pages = await pageService.getPages(
      workspaceId,
      req.userId as string,
      folderId,
      status
    );
    res.status(200).json(pages);
  }
);

export const getPageById = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const page = await pageService.getPageById(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(page);
  }
);

export const updatePage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const input = req.body as UpdatePageInput;
    const page = await pageService.updatePage(
      workspaceId,
      pageId,
      req.userId as string,
      input
    );
    res.status(200).json(page);
  }
);

export const publishPage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const page = await pageService.publishPage(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(page);
  }
);

export const unpublishPage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const page = await pageService.unpublishPage(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(page);
  }
);

export const deletePage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    await pageService.deletePage(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(204).send();
  }
);

export const updatePagePermissions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const { permissions } = req.body;
    const page = await pageService.updatePagePermissions(
      workspaceId,
      pageId,
      req.userId as string,
      permissions
    );
    res.status(200).json(page);
  }
);
