import dotenv from 'dotenv';
import { z } from 'zod';
import { parseExpiryToMs } from '../utils/expiry.js';

dotenv.config();

const INSECURE_JWT_MARKERS = [
  'change-me',
  'changeme',
  'replace-with',
  'your-secret',
  'jwt-secret',
  'secret-at-least',
];

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    CLIENT_URL: z.string().url().default('http://localhost:5173'),
    COOKIE_SECURE: z.enum(['true', 'false']).optional(),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
    TRUST_PROXY: z.enum(['true', 'false']).optional(),
  })
  .superRefine((value, context) => {
    const isProduction = value.NODE_ENV === 'production';
    const cookieSecure = value.COOKIE_SECURE === undefined ? isProduction : value.COOKIE_SECURE === 'true';
    const cookieSameSite = value.COOKIE_SAME_SITE ?? (isProduction ? 'none' : 'lax');
    const secret = value.JWT_SECRET.toLowerCase();

    if (isProduction && INSECURE_JWT_MARKERS.some((marker) => secret.includes(marker))) {
      context.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET must be replaced with a strong secret in production',
      });
    }

    if (isProduction && !cookieSecure) {
      context.addIssue({
        code: 'custom',
        path: ['COOKIE_SECURE'],
        message: 'COOKIE_SECURE must be true in production',
      });
    }

    if (cookieSameSite === 'none' && !cookieSecure) {
      context.addIssue({
        code: 'custom',
        path: ['COOKIE_SAME_SITE'],
        message: 'COOKIE_SAME_SITE=none requires COOKIE_SECURE=true',
      });
    }
  });

export function createEnv(source = process.env) {
  const parsed = envSchema.safeParse(source);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const raw = parsed.data;
  const isProduction = raw.NODE_ENV === 'production';

  return {
    nodeEnv: raw.NODE_ENV,
    isProduction,
    isTest: raw.NODE_ENV === 'test',
    port: raw.PORT,
    mongoUri: raw.MONGODB_URI,
    jwtSecret: raw.JWT_SECRET,
    jwtExpiresIn: raw.JWT_EXPIRES_IN,
    clientUrl: raw.CLIENT_URL,
    cookieSecure: raw.COOKIE_SECURE === undefined ? isProduction : raw.COOKIE_SECURE === 'true',
    cookieSameSite: raw.COOKIE_SAME_SITE ?? (isProduction ? 'none' : 'lax'),
    cookieMaxAgeMs: parseExpiryToMs(raw.JWT_EXPIRES_IN),
    trustProxy: raw.TRUST_PROXY === undefined ? isProduction : raw.TRUST_PROXY === 'true',
  };
}

export const env = createEnv();
