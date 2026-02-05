import { Response } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import { AuthRequest } from '../../common/types/express';
import * as invitationService from './invitation.service';
import { io } from '../../server';
import { SocketEvent } from '../../common/sockets/socket.types';
import { emitToWorkspace } from '../../common/sockets/socket.handler';

export const createInvitation = asyncHandler(
    async (req: AuthRequest, res: Response) => {
        const workspaceId = req.params.workspaceId as string;
        const { email, role } = req.body;

        const result = await invitationService.createInvitation(
            workspaceId,
            req.userId as string,
            email,
            role
        );

        res.status(201).json(result);
    }
);

export const getInvitationByToken = asyncHandler(
    async (req: AuthRequest, res: Response) => {
        const token = req.params.token as string;
        if (!token) {
            return res.status(400).json({ message: 'Token is required' });
        }
        const invitation = await invitationService.getInvitationByToken(token);
        res.status(200).json(invitation);
    }
);

export const acceptInvitation = asyncHandler(
    async (req: AuthRequest, res: Response) => {
        const token = req.params.token as string;
        if (!token) {
            return res.status(400).json({ message: 'Token is required' });
        }

        const result = await invitationService.acceptInvitation(
            token,
            req.userId as string
        );

        
        if (result.workspace && result.user) {
            emitToWorkspace(io, result.workspace._id.toString(), SocketEvent.INVITATION_ACCEPTED, {
                user: {
                    _id: result.user._id,
                    firstName: result.user.firstName,
                    lastName: result.user.lastName,
                    email: result.user.email,
                },
                workspace: {
                    _id: result.workspace._id,
                    name: result.workspace.name,
                },
                role: result.membership.role,
                timestamp: new Date(),
            });
        }

        res.status(200).json(result);
    }
);

export const getPendingInvitations = asyncHandler(
    async (req: AuthRequest, res: Response) => {
        const workspaceId = req.params.workspaceId as string;
        const invitations = await invitationService.getPendingInvitations(
            workspaceId,
            req.userId as string
        );
        res.status(200).json(invitations);
    }
);

export const cancelInvitation = asyncHandler(
    async (req: AuthRequest, res: Response) => {
        const invitationId = req.params.invitationId as string;
        if (!invitationId) {
            return res.status(400).json({ message: 'Invitation ID is required' });
        }

        await invitationService.cancelInvitation(
            invitationId,
            req.userId as string
        );
        res.status(204).send();
    }
);
