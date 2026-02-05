import { Document, Types } from 'mongoose';

export interface RefreshToken {
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  isEmailVerified: boolean;
  emailVerificationTokenHash?: string;
  emailVerificationTokenExpiresAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  refreshTokens: RefreshToken[];
}

export interface UserDocument extends User, Document<Types.ObjectId> {}
