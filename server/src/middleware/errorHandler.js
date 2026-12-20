import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, _res, next) {
  const error = new Error(`Route ${req.method} ${req.originalUrl} not found`);
  error.statusCode = 404;
  error.code = 'ROUTE_NOT_FOUND';
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues?.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, {
      statusCode: 401,
      message: err.name === 'TokenExpiredError' ? 'Session expired' : 'Invalid authentication token',
      code: err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
    });
  }

  if (err.name === 'CastError') {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid identifier',
      code: 'INVALID_OBJECT_ID',
    });
  }

  if (err.code === 11000) {
    return sendError(res, {
      statusCode: 409,
      message: 'A record with this value already exists',
      code: 'DUPLICATE_KEY',
    });
  }

  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || statusCode < 500;
  const message =
    statusCode >= 500 && env.isProduction && !isOperational
      ? 'An unexpected error occurred'
      : err.message || 'An unexpected error occurred';

  if (!env.isTest && statusCode >= 500) {
    console.error(err);
  }

  return sendError(res, {
    statusCode,
    message,
    code: err.code || (statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR'),
    details: err.details,
  });
}
