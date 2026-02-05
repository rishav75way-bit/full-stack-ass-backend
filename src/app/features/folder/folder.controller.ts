import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as folderService from './folder.service';
import type { CreateFolderInput, UpdateFolderInput } from './folder.validators';

export const createFolder = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const input = req.body as CreateFolderInput;
    const folder = await folderService.createFolder(
      workspaceId,
      req.userId as string,
      input
    );
    res.status(201).json(folder);
  }
);

export const getFolders = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const parentId = req.query.parentId as string | undefined;
    const folders = await folderService.getFolders(
      workspaceId,
      req.userId as string,
      parentId
    );
    res.status(200).json(folders);
  }
);

export const getFolderTree = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const tree = await folderService.getFolderTree(
      workspaceId,
      req.userId as string
    );
    res.status(200).json(tree);
  }
);

export const getFolderById = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const folderId = req.params.folderId as string;
    const folder = await folderService.getFolderById(
      workspaceId,
      folderId,
      req.userId as string
    );
    res.status(200).json(folder);
  }
);

export const updateFolder = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const folderId = req.params.folderId as string;
    const input = req.body as UpdateFolderInput;
    const folder = await folderService.updateFolder(
      workspaceId,
      folderId,
      req.userId as string,
      input
    );
    res.status(200).json(folder);
  }
);

export const deleteFolder = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const folderId = req.params.folderId as string;
    await folderService.deleteFolder(
      workspaceId,
      folderId,
      req.userId as string
    );
    res.status(204).send();
  }
);

export const updateFolderPermissions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const folderId = req.params.folderId as string;
    const { permissions } = req.body;
    const folder = await folderService.updateFolderPermissions(
      workspaceId,
      folderId,
      req.userId as string,
      permissions
    );
    res.status(200).json(folder);
  }
);
