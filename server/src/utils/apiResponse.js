export function sendSuccess(res, { data = {}, message = 'Operation successful', statusCode = 200 } = {}) {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
}

export function sendError(res, { message, code, statusCode = 500, details } = {}) {
  const payload = {
    success: false,
    message,
    code,
  };

  if (details) {
    payload.details = details;
  }

  return res.status(statusCode).json(payload);
}
