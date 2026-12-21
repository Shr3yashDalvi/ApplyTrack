import { describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import { csrfTokensMatch, signAccessToken, verifyAccessToken } from '../../src/utils/tokens.js';

describe('token helpers', () => {
  it('signs and verifies HS256 access tokens', () => {
    const token = signAccessToken({
      _id: { toString: () => '507f1f77bcf86cd799439011' },
      email: 'alex@example.com',
      tokenVersion: 2,
    });
    const decoded = jwt.decode(token, { complete: true });
    expect(decoded.header.alg).toBe('HS256');
    expect(verifyAccessToken(token).tv).toBe(2);
  });

  it('compares CSRF tokens in constant time for equal-length values', () => {
    expect(csrfTokensMatch('abc123', 'abc123')).toBe(true);
    expect(csrfTokensMatch('abc123', 'abc124')).toBe(false);
    expect(csrfTokensMatch('abc123', 'short')).toBe(false);
    expect(csrfTokensMatch(null, 'abc123')).toBe(false);
  });
});
