import { describe, expect, it, vi } from 'vitest';
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler.js';

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('error handler', () => {
  it('hides internal server error details from clients', () => {
    const res = createResponse();
    const error = new Error('MongoServerError: connection string leaked');
    error.details = { uri: 'mongodb://secret' };

    errorHandler(error, {}, res, vi.fn());

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe('An unexpected error occurred');
    expect(res.body.details).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain('MongoServerError');
    expect(JSON.stringify(res.body)).not.toContain('mongodb://secret');
  });

  it('does not include the request path in not-found errors', () => {
    const next = vi.fn();
    notFoundHandler({ method: 'GET', originalUrl: '/secret-admin' }, {}, next);
    expect(next.mock.calls[0][0].message).toBe('Route not found');
  });
});
