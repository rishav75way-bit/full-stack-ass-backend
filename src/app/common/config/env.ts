import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.string().transform(Number),

  MONGO_URI: z.string().min(1, {
    message: 'MONGO_URI is required',
  }),

  JWT_ACCESS_SECRET: z.string().min(1, {
    message: 'JWT_ACCESS_SECRET is required',
  }),

  JWT_REFRESH_SECRET: z.string().min(1, {
    message: 'JWT_REFRESH_SECRET is required',
  }),

  CLIENT_URL: z.string().url({
    message: 'CLIENT_URL must be a valid URL',
  }),
  GOOGLE_CLIENT_ID: z.string().min(1),


  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.string().transform(Number),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const { fieldErrors, formErrors } = parsedEnv.error.flatten();

  console.error('Invalid environment variables', {
    fieldErrors,
    formErrors,
  });

  process.exit(1);
}

export const env = parsedEnv.data;
