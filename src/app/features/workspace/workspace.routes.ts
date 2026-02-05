import { Router } from 'express';
import { requireAuth } from '../../common/middlewares/auth.middleware';
import { validate } from '../../common/middlewares/validate.middleware';
import * as workspaceController from './workspace.controller';
import * as invitationController from './invitation.controller';
import * as validators from './workspace.validators';

export const workspaceRoutes = Router();


workspaceRoutes.get(
  '/public/invitations/:token',
  invitationController.getInvitationByToken
);

workspaceRoutes.post(
  '/public/invitations/:token/accept',
  requireAuth,
  invitationController.acceptInvitation
);


workspaceRoutes.use(requireAuth);

workspaceRoutes.post(
  '/',
  validate(validators.createWorkspaceSchema),
  workspaceController.createWorkspace
);

workspaceRoutes.get('/', workspaceController.getUserWorkspaces);

workspaceRoutes.get(
  '/:workspaceId',
  validate(validators.workspaceParamSchema),
  workspaceController.getWorkspaceById
);

workspaceRoutes.patch(
  '/:workspaceId',
  validate(validators.updateWorkspaceSchema),
  workspaceController.updateWorkspace
);

workspaceRoutes.delete(
  '/:workspaceId',
  validate(validators.workspaceParamSchema),
  workspaceController.deleteWorkspace
);

workspaceRoutes.get(
  '/:workspaceId/members',
  validate(validators.workspaceParamSchema),
  workspaceController.getWorkspaceMembers
);

workspaceRoutes.post(
  '/:workspaceId/members',
  validate(validators.inviteMemberSchema),
  workspaceController.inviteMember
);

workspaceRoutes.patch(
  '/:workspaceId/members/:membershipId',
  validate(validators.updateMemberRoleSchema),
  workspaceController.updateMemberRole
);

workspaceRoutes.delete(
  '/:workspaceId/members/:membershipId',
  validate(validators.workspaceParamSchema),
  workspaceController.removeMember
);


workspaceRoutes.post(
  '/:workspaceId/invitations',
  invitationController.createInvitation
);

workspaceRoutes.get(
  '/:workspaceId/invitations',
  invitationController.getPendingInvitations
);

workspaceRoutes.delete(
  '/invitations/:invitationId',
  invitationController.cancelInvitation
);
