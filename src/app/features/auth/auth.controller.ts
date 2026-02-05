import { Response, Request } from 'express';
import { asyncHandler } from '../../common/helpers/asyncHandler';
import {
  registerUser,
  verifyEmail,
  loginUser,
  refreshAccessToken,
  logoutUser,
} from './auth.service';
import { RegisterInput, LoginInput } from './auth.validators';
import { REFRESH_TOKEN_COOKIE } from '../../common/constants/cookies';

export const register = asyncHandler(async (req, res: Response) => {
  const input = req.body as RegisterInput;
  await registerUser(input);
  res.status(201).json({
    message: 'Registration successful. Please verify your email.',
  });
});

export const verifyEmailController = asyncHandler(
  async (req: Request, res: Response) => {
    const { token, email } = req.query;

    if (typeof token !== 'string' || typeof email !== 'string') {
      throw new Error('Invalid verification request');
    }

    await verifyEmail(email, token);

    res.status(200).json({
      message: 'Email verified successfully',
    });
  }
);

export const login = asyncHandler(async (req, res: Response) => {
  const input = req.body as LoginInput;

  const { accessToken, refreshToken, user } = await loginUser(input);

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({ accessToken, user });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (!token) {
    throw new Error('Unauthorized');
  }

  const accessToken = await refreshAccessToken(token);

  res.status(200).json({ accessToken });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (token) {
    await logoutUser(token);
  }

  res.clearCookie(REFRESH_TOKEN_COOKIE);
  res.status(204).send();
});