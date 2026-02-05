import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import { AppError } from '../../common/helpers/AppError';
import * as attachmentService from './attachment.service';
import fs from 'fs';
import path from 'path';

export const createAttachment = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;

    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }

    const attachment = await attachmentService.createAttachment(
      workspaceId,
      pageId,
      req.userId as string,
      req.file.originalname,
      req.file.mimetype,
      req.file.size,
      `/uploads/${req.file.filename}`
    );

    res.status(201).json(attachment);
  }
);

export const getAttachments = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const attachments = await attachmentService.getAttachments(
      workspaceId,
      pageId,
      req.userId as string
    );
    res.status(200).json(attachments);
  }
);

export const getAttachmentById = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const attachmentId = req.params.attachmentId as string;
    const attachment = await attachmentService.getAttachmentById(
      workspaceId,
      pageId,
      attachmentId,
      req.userId as string
    );
    res.status(200).json(attachment);
  }
);

export const deleteAttachment = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const workspaceId = req.params.workspaceId as string;
    const pageId = req.params.pageId as string;
    const attachmentId = req.params.attachmentId as string;
    const attachment = await attachmentService.deleteAttachment(
      workspaceId,
      pageId,
      attachmentId,
      req.userId as string
    );

    const filePath = path.join(process.cwd(), attachment.path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(204).send();
  }
);
