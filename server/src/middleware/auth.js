import { AUTH_COOKIE_NAME } from '../config/constants.js';
import { User } from '../models/User.js';
import { unauthorized } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/tokens.js';

export async function authenticate(req, _res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] || null;
    // Cookie sessions take precedence so a caller cannot swap identity by adding a Bearer header.
    const token = cookieToken || bearer;

    if (!token) {
      throw unauthorized();
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw unauthorized('Session expired');
      }
      throw unauthorized('Invalid or expired session');
    }

    const user = await User.findById(payload.sub);

    if (!user) {
      throw unauthorized('Account no longer exists');
    }

    if ((payload.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      throw unauthorized('Session is no longer valid');
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    next(error);
  }
}
