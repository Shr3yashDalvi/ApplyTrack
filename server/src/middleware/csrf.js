import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';
import { csrfTokensMatch } from '../utils/tokens.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const hasSessionCookie = Boolean(req.cookies?.[AUTH_COOKIE_NAME]);
  const hasBearer = req.headers.authorization?.startsWith('Bearer ');

  // Skip CSRF only for bearer-only API clients. A dummy Authorization header
  // must not bypass CSRF when the browser also sends the session cookie.
  if (hasBearer && !hasSessionCookie) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME];

  if (!cookieToken || !headerToken || !csrfTokensMatch(cookieToken, headerToken)) {
    return next(new AppError('Invalid CSRF token', 403, 'CSRF_INVALID'));
  }

  next();
}
