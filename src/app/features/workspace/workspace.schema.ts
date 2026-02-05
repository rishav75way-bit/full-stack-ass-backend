import { Schema, model } from 'mongoose';
import { WorkspaceDocument, MembershipDocument, MemberRole } from './workspace.types';

const workspaceSchema = new Schema<WorkspaceDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

workspaceSchema.index({ createdBy: 1 });

const membershipSchema = new Schema<MembershipDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: Object.values(MemberRole),
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
membershipSchema.index({ userId: 1, workspaceId: 1 });

export const WorkspaceModel = model<WorkspaceDocument>('Workspace', workspaceSchema);
export const MembershipModel = model<MembershipDocument>('Membership', membershipSchema);
