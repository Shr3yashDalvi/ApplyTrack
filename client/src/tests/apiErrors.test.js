import { describe, expect, it } from 'vitest';
import { parseErrorPayload } from '../api/client.js';
import { expireSession, isSessionExpired, resetSessionExpiry, setSessionExpiredHandler } from '../api/session.js';
import { getErrorMessage } from '../lib/utils.js';

describe('API error helpers', () => {
  it('parses JSON blob error responses', async () => {
    const blob = new Blob([JSON.stringify({ message: 'Unable to export applications', code: 'EXPORT_FAILED' })], {
      type: 'application/json',
    });

    await expect(parseErrorPayload(blob)).resolves.toEqual({
      message: 'Unable to export applications',
      code: 'EXPORT_FAILED',
    });
  });

  it('returns null for malformed blob errors', async () => {
    const blob = new Blob(['not-json'], { type: 'application/json' });
    await expect(parseErrorPayload(blob)).resolves.toBeNull();
  });

  it('reads parsed API messages and ignores raw blobs', () => {
    expect(getErrorMessage({ response: { data: { message: 'Export failed' } } })).toBe('Export failed');
    expect(getErrorMessage({ response: { data: new Blob(['{}']) }, message: 'Request failed' })).toBe('Request failed');
  });

  it('notifies a session expiry handler only once until reset', () => {
    resetSessionExpiry();
    let calls = 0;
    setSessionExpiredHandler(() => {
      calls += 1;
    });

    expect(expireSession()).toBe(true);
    expect(expireSession()).toBe(false);
    expect(calls).toBe(1);
    expect(isSessionExpired()).toBe(true);

    resetSessionExpiry();
    expect(expireSession()).toBe(true);
    expect(calls).toBe(2);
    setSessionExpiredHandler(null);
    resetSessionExpiry();
  });
});
