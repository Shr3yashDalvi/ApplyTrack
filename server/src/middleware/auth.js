import { AUTH_COOKIE_NAME } from '../config/constants.js';
import { User } from '../models/User.js';
import { unauthorized } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/tokens.js';

export async function authenticate(req, _res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;
    const token = req.cookies?.[AUTH_COOKIE_NAME] || bearer;

    if (!token) {
      throw unauthorized();
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw unauthorized('Account no longer exists');
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    next(error.statusCode ? error : unauthorized('Invalid or expired session'));
  }
}
