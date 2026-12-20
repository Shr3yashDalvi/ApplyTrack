const FORBIDDEN_KEY_PATTERN = /^\$|\./;

export function stripUnsafeKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.entries(value).reduce((accumulator, [key, nestedValue]) => {
      if (!FORBIDDEN_KEY_PATTERN.test(key)) {
        accumulator[key] = stripUnsafeKeys(nestedValue);
      }
      return accumulator;
    }, {});
  }

  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body) {
    req.body = stripUnsafeKeys(req.body);
  }

  if (req.params) {
    req.params = stripUnsafeKeys(req.params);
  }

  next();
}
