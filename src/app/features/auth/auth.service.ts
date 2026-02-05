import { UserModel } from '../user/user.schema';
import { RegisterInput, LoginInput } from './auth.validators';
import { AppError } from '../../common/helpers/AppError';
import { sendMail } from '../../common/helpers/sendMail';
import { env } from '../../common/config/env';

import {
  hashPassword,
  generateToken,
  hashToken,
  comparePassword,
} from '../../common/helpers/crypto';
import { signAccessToken } from '../../common/helpers/jwt';

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await UserModel.findOne({ email: input.email }).lean();

  if (existingUser) {
    throw new AppError('Email already in use', 409);
  }

  const passwordHash = await hashPassword(input.password);
  const verificationToken = generateToken();
  const verificationTokenHash = hashToken(verificationToken);

  const verificationExpiry = new Date(Date.now() + 1000 * 60 * 60 * 24);

  const user = await UserModel.create({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    passwordHash,
    isEmailVerified: false,
    emailVerificationTokenHash: verificationTokenHash,
    emailVerificationTokenExpiresAt: verificationExpiry,
    refreshTokens: [],
  });

  const verificationUrl = `${env.CLIENT_URL}/verify-email?token=${verificationToken}&email=${encodeURIComponent(user.email)}`;

  await sendMail({
    to: user.email,
    subject: 'Verify your email',
    html: `
      <h1>Welcome to WikiHub!</h1>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link will expire in 24 hours.</p>
      <p>If you didn't create an account, you can safely ignore this email.</p>
    `,
  });

  return user;
};

export const verifyEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const tokenHash = hashToken(token);

  const user = await UserModel.findOne({
    email,
    emailVerificationTokenHash: tokenHash,
    emailVerificationTokenExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: { isEmailVerified: true },
      $unset: {
        emailVerificationTokenHash: '',
        emailVerificationTokenExpiresAt: '',
      },
    }
  );
};

export const loginUser = async (input: LoginInput) => {
  const user = await UserModel.findOne({ email: input.email });

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isEmailVerified) {
    throw new AppError('Email not verified', 403);
  }

  const valid = await comparePassword(
    input.password,
    user.passwordHash
  );

  if (!valid) {
    throw new AppError('Invalid credentials', 401);
  }

  const accessToken = signAccessToken({
    userId: user._id.toString(),
  });

  const refreshToken = generateToken();
  const refreshTokenHash = hashToken(refreshToken);

  const refreshExpiry = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

  user.refreshTokens.push({
    tokenHash: refreshTokenHash,
    createdAt: new Date(),
    expiresAt: refreshExpiry,
  });

  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  };
};

export const refreshAccessToken = async (token: string) => {
  const tokenHash = hashToken(token);

  const user = await UserModel.findOne({
    refreshTokens: {
      $elemMatch: {
        tokenHash,
        expiresAt: { $gt: new Date() },
      },
    },
  });

  if (!user) {
    throw new AppError('Invalid refresh token', 401);
  }

  const accessToken = signAccessToken({
    userId: user._id.toString(),
  });

  return accessToken;
};

export const logoutUser = async (token: string): Promise<void> => {
  const tokenHash = hashToken(token);

  await UserModel.updateOne(
    {},
    {
      $pull: {
        refreshTokens: { tokenHash },
      },
    }
  );
};

