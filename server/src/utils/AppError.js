export class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export function notFound(resource = 'Resource') {
  return new AppError(`${resource} not found`, 404, 'NOT_FOUND');
}

export function forbidden(message = 'You do not have access to this resource') {
  return new AppError(message, 403, 'FORBIDDEN');
}

export function unauthorized(message = 'Authentication required') {
  return new AppError(message, 401, 'UNAUTHORIZED');
}
