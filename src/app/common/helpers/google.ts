import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

interface GooglePayload {
  email: string;
  sub: string;
}

export const verifyGoogleToken = async (
  idToken: string
): Promise<GooglePayload> => {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email || !payload.sub) {
    throw new Error('Invalid Google token');
  }

  return {
    email: payload.email,
    sub: payload.sub,
  };
};
