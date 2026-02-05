import { Types } from 'mongoose';
import crypto from 'crypto';
import { InvitationModel } from './invitation.schema';
import { WorkspaceModel, MembershipModel } from './workspace.schema';
import { UserModel } from '../user/user.schema';
import { MemberRole } from './workspace.types';
import { AppError } from '../../common/helpers/AppError';
import { sendMail } from '../../common/helpers/sendMail';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export const createInvitation = async (
    workspaceId: string,
    userId: string,
    email: string,
    role: 'VIEWER' | 'EDITOR'
) => {
    const ownerMembership = await MembershipModel.findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        userId: new Types.ObjectId(userId),
        role: MemberRole.OWNER,
    });

    if (!ownerMembership) {
        throw new AppError('Only workspace owners can send invitations', 403);
    }

    const workspace = await WorkspaceModel.findById(workspaceId);
    if (!workspace) {
        throw new AppError('Workspace not found', 404);
    }

    const inviter = await UserModel.findById(userId);
    if (!inviter) {
        throw new AppError('Inviter not found', 404);
    }

    const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        const existingMembership = await MembershipModel.findOne({
            workspaceId: new Types.ObjectId(workspaceId),
            userId: existingUser._id,
        });

        if (existingMembership) {
            throw new AppError('User is already a member of this workspace', 409);
        }
    }

    const existingInvitation = await InvitationModel.findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        email: email.toLowerCase(),
        acceptedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
    });

    if (existingInvitation) {
        throw new AppError('An invitation has already been sent to this email', 409);
    }

    const token = crypto.randomBytes(32).toString('hex');

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await InvitationModel.create({
        workspaceId: new Types.ObjectId(workspaceId),
        email: email.toLowerCase(),
        role,
        token,
        expiresAt,
        createdBy: new Types.ObjectId(userId),
    });

    const invitationLink = `${FRONTEND_URL}/invite/${token}`;

    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #334155; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px; border-radius: 16px 16px 0 0; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 800; }
        .content { background: white; padding: 40px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 16px 16px; }
        .workspace-badge { display: inline-block; background: #f1f5f9; padding: 8px 16px; border-radius: 8px; font-weight: 700; color: #475569; margin: 20px 0; }
        .button { display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 12px; font-weight: 700; margin: 24px 0; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
        .footer { text-align: center; margin-top: 32px; color: #94a3b8; font-size: 14px; }
        .role-badge { display: inline-block; background: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✨ WikiHub Invitation</h1>
        </div>
        <div class="content">
          <p style="font-size: 18px; margin-bottom: 8px;"><strong>${inviter.firstName} ${inviter.lastName}</strong> has invited you to collaborate!</p>
          
          <div class="workspace-badge">
            📁 ${workspace.name}
          </div>
          
          <p>You've been granted <span class="role-badge">${role}</span> access to this workspace.</p>
          
          <p style="margin-top: 24px;">Click the button below to accept the invitation and start collaborating:</p>
          
          <div style="text-align: center;">
            <a href="${invitationLink}" class="button">Accept Invitation</a>
          </div>
          
          <p style="margin-top: 32px; font-size: 14px; color: #64748b;">
            <strong>Note:</strong> This invitation will expire in 7 days. If you don't have an account yet, you'll be able to create one after clicking the link.
          </p>
          
          <div class="footer">
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
            <p style="margin-top: 8px; font-size: 12px;">This link will expire on ${expiresAt.toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

    await sendMail({
        to: email,
        subject: `You're invited to join "${workspace.name}" on WikiHub`,
        html: emailHtml,
    });

    return {
        invitation,
        invitationLink,
    };
};

export const getInvitationByToken = async (token: string) => {
    const invitation = await InvitationModel.findOne({ token }).populate('workspaceId', 'name');

    if (!invitation) {
        throw new AppError('Invitation not found', 404);
    }

    if (invitation.acceptedAt) {
        throw new AppError('This invitation has already been accepted', 400);
    }

    if (invitation.expiresAt < new Date()) {
        throw new AppError('This invitation has expired', 400);
    }

    return invitation;
};

export const acceptInvitation = async (token: string, userId: string) => {
    const invitation = await InvitationModel.findOne({
        token,
        acceptedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
        throw new AppError('Invalid or expired invitation', 404);
    }

    const existingMembership = await MembershipModel.findOne({
        workspaceId: invitation.workspaceId,
        userId: new Types.ObjectId(userId),
    });

    if (existingMembership) {
        throw new AppError('You are already a member of this workspace', 409);
    }

    const membership = await MembershipModel.create({
        workspaceId: invitation.workspaceId,
        userId: new Types.ObjectId(userId),
        role: invitation.role === 'EDITOR' ? MemberRole.EDITOR : MemberRole.VIEWER,
    });

    invitation.acceptedAt = new Date();
    await invitation.save();

    const user = await UserModel.findById(userId);
    const workspace = await WorkspaceModel.findById(invitation.workspaceId);

    return {
        membership,
        workspace,
        user,
        invitationId: invitation._id.toString(),
    };
};

export const getPendingInvitations = async (workspaceId: string, userId: string) => {
    const ownerMembership = await MembershipModel.findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        userId: new Types.ObjectId(userId),
        role: MemberRole.OWNER,
    });

    if (!ownerMembership) {
        throw new AppError('Only workspace owners can view invitations', 403);
    }

    const invitations = await InvitationModel.find({
        workspaceId: new Types.ObjectId(workspaceId),
        acceptedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
    }).populate('createdBy', 'firstName lastName email');

    return invitations;
};

export const cancelInvitation = async (invitationId: string, userId: string) => {
    const invitation = await InvitationModel.findById(invitationId);

    if (!invitation) {
        throw new AppError('Invitation not found', 404);
    }

    const ownerMembership = await MembershipModel.findOne({
        workspaceId: invitation.workspaceId,
        userId: new Types.ObjectId(userId),
        role: MemberRole.OWNER,
    });

    if (!ownerMembership) {
        throw new AppError('Only workspace owners can cancel invitations', 403);
    }

    await InvitationModel.findByIdAndDelete(invitationId);
};
