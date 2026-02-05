import { Schema, model } from 'mongoose';
import { Types } from 'mongoose';

export interface InvitationDocument {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    email: string;
    role: 'VIEWER' | 'EDITOR';
    token: string;
    expiresAt: Date;
    acceptedAt?: Date;
    createdBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const invitationSchema = new Schema<InvitationDocument>(
    {
        workspaceId: {
            type: Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        role: {
            type: String,
            enum: ['VIEWER', 'EDITOR'],
            required: true,
        },
        token: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        expiresAt: {
            type: Date,
            required: true,
            index: true,
        },
        acceptedAt: {
            type: Date,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

invitationSchema.index({ email: 1, workspaceId: 1 });
invitationSchema.index({ token: 1 });

export const InvitationModel = model<InvitationDocument>('Invitation', invitationSchema);
