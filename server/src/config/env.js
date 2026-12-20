import dotenv from 'dotenv';
import { z } from 'zod';
import { parseExpiryToMs } from '../utils/expiry.js';

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    CLIENT_URL: z.string().url().default('http://localhost:5173'),
    COOKIE_SECURE: z
      .enum(['true', 'false'])
      .optional()
      .transform((value) => value === 'true'),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === 'production' && value.JWT_SECRET.includes('change-me')) {
      context.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET must be replaced with a strong secret in production',
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${issues}`);
}

const raw = parsed.data;
const isProduction = raw.NODE_ENV === 'production';

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction,
  isTest: raw.NODE_ENV === 'test',
  port: raw.PORT,
  mongoUri: raw.MONGODB_URI,
  jwtSecret: raw.JWT_SECRET,
  jwtExpiresIn: raw.JWT_EXPIRES_IN,
  clientUrl: raw.CLIENT_URL,
  cookieSecure: raw.COOKIE_SECURE ?? isProduction,
  cookieSameSite: raw.COOKIE_SAME_SITE ?? (isProduction ? 'none' : 'lax'),
  cookieMaxAgeMs: parseExpiryToMs(raw.JWT_EXPIRES_IN),
};
