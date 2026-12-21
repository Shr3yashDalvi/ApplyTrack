import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME } from '../config/constants.js';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      tv: user.tokenVersion ?? 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
}

export function csrfTokensMatch(cookieToken, headerToken) {
  if (typeof cookieToken !== 'string' || typeof headerToken !== 'string') {
    return false;
  }

  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);
  if (cookieBuffer.length !== headerBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(cookieBuffer, headerBuffer);
}

export function createCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function cookieBaseOptions() {
  return {
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  };
}

export function setAuthCookies(res, token, csrfToken) {
  const maxAge = env.cookieMaxAgeMs;

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...cookieBaseOptions(),
    httpOnly: true,
    maxAge,
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...cookieBaseOptions(),
    httpOnly: false,
    maxAge,
  });
}

export function clearAuthCookies(res) {
  const options = cookieBaseOptions();
  res.clearCookie(AUTH_COOKIE_NAME, { ...options, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...options, httpOnly: false });
}
