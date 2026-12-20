import { AppError } from '../utils/AppError.js';
import { formatZodError } from '../validators/common.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const error = new AppError('Validation failed', 400, 'VALIDATION_ERROR');
      error.details = formatZodError(result.error);
      return next(error);
    }

    req.validated = req.validated || {};
    req.validated[source] = result.data;

    // Express 5 exposes req.query as a getter, so validated query values stay on req.validated.
    if (source !== 'query') {
      req[source] = result.data;
    }

    next();
  };
}
