import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[source] against a Zod schema. On success the parsed (and
 * coerced/defaulted) value replaces the raw input. On failure returns 400
 * with the first readable message.
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(400, issues[0]?.message || 'Invalid request', issues));
    }
    req[source] = result.data;
    next();
  };
}
