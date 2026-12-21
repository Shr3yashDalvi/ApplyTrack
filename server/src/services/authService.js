import bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from '../config/constants.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { createCsrfToken, setAuthCookies, signAccessToken } from '../utils/tokens.js';

let dummyPasswordHashPromise;

function getDummyPasswordHash() {
  if (!dummyPasswordHashPromise) {
    dummyPasswordHashPromise = bcrypt.hash('TimingSafeDummy1', BCRYPT_ROUNDS);
  }
  return dummyPasswordHashPromise;
}

function sessionUser(user) {
  return {
    ...publicUser(user),
    tokenVersion: user.tokenVersion ?? 0,
  };
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    preferences: user.preferences,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  return sessionUser(user);
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    await bcrypt.compare(password, await getDummyPasswordHash());
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  return sessionUser(user);
}

export function issueSession(res, user) {
  const token = signAccessToken({
    _id: user.id,
    email: user.email,
    tokenVersion: user.tokenVersion ?? 0,
  });
  const csrfToken = createCsrfToken();
  setAuthCookies(res, token, csrfToken);
  const safeUser = { ...user };
  delete safeUser.tokenVersion;
  return { user: safeUser, csrfToken };
}

export async function updateProfile(userId, payload) {
  const updates = {};
  if (payload.name !== undefined) updates.name = payload.name;
  if (payload.preferences?.theme !== undefined) {
    updates['preferences.theme'] = payload.preferences.theme;
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  return publicUser(user);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  const matches = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!matches) {
    throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  return sessionUser(user);
}

export async function revokeUserSessions(userId) {
  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
}

export { publicUser };
