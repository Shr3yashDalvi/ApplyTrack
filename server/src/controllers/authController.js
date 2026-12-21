import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies, createCsrfToken } from '../utils/tokens.js';
import { CSRF_COOKIE_NAME } from '../config/constants.js';
import { env } from '../config/env.js';
import {
  changePassword,
  issueSession,
  loginUser,
  publicUser,
  registerUser,
  revokeUserSessions,
  updateProfile,
} from '../services/authService.js';

export const getCsrfToken = asyncHandler(async (req, res) => {
  const csrfToken = req.cookies?.[CSRF_COOKIE_NAME] || createCsrfToken();

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: env.cookieMaxAgeMs,
  });

  return sendSuccess(res, {
    data: { csrfToken },
    message: 'CSRF token issued',
  });
});

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  const session = issueSession(res, user);
  return sendSuccess(res, {
    statusCode: 201,
    data: session,
    message: 'Registration successful',
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body);
  const session = issueSession(res, user);
  return sendSuccess(res, {
    data: session,
    message: 'Login successful',
  });
});

export const logout = asyncHandler(async (req, res) => {
  // Logout revokes every outstanding JWT for this user, including other devices.
  await revokeUserSessions(req.userId);
  clearAuthCookies(res);
  return sendSuccess(res, {
    data: {},
    message: 'Logout successful',
  });
});

export const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    data: { user: publicUser(req.user) },
    message: 'Current user retrieved',
  });
});

export const patchProfile = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.userId, req.body);
  return sendSuccess(res, {
    data: { user },
    message: 'Profile updated',
  });
});

export const patchPassword = asyncHandler(async (req, res) => {
  const user = await changePassword(req.userId, req.body);
  const session = issueSession(res, user);
  return sendSuccess(res, {
    data: session,
    message: 'Password updated',
  });
});
