import { describe, expect, it } from 'vitest';
import { createEnv } from '../../src/config/env.js';

const productionBase = {
  NODE_ENV: 'production',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/applytrack',
  JWT_SECRET: 'a-sufficiently-long-production-secret-value',
  CLIENT_URL: 'https://applytrack.example',
  COOKIE_SECURE: 'true',
  COOKIE_SAME_SITE: 'none',
};

describe('environment configuration', () => {
  it('rejects the documented JWT placeholder in production', () => {
    expect(() =>
      createEnv({
        ...productionBase,
        JWT_SECRET: 'replace-with-a-long-random-secret-at-least-32-chars',
      }),
    ).toThrow(/JWT_SECRET/);
  });

  it('rejects insecure production cookie settings', () => {
    expect(() =>
      createEnv({
        ...productionBase,
        COOKIE_SECURE: 'false',
      }),
    ).toThrow(/COOKIE_SECURE/);
  });

  it('rejects SameSite=none without Secure cookies', () => {
    expect(() =>
      createEnv({
        NODE_ENV: 'development',
        MONGODB_URI: 'mongodb://127.0.0.1:27017/applytrack',
        JWT_SECRET: 'a-sufficiently-long-development-secret',
        CLIENT_URL: 'http://localhost:5173',
        COOKIE_SECURE: 'false',
        COOKIE_SAME_SITE: 'none',
      }),
    ).toThrow(/COOKIE_SAME_SITE/);
  });

  it('enables trust proxy by default only in production', () => {
    const production = createEnv(productionBase);
    const development = createEnv({
      NODE_ENV: 'development',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/applytrack',
      JWT_SECRET: 'a-sufficiently-long-development-secret',
      CLIENT_URL: 'http://localhost:5173',
    });

    expect(production.trustProxy).toBe(true);
    expect(development.trustProxy).toBe(false);
    expect(createEnv({ ...productionBase, TRUST_PROXY: 'false' }).trustProxy).toBe(false);
  });
});
