import { ApiError } from '../lib/ApiError.js';

/** Validates params and query together and exposes the result as `req.input`. */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({ ...req.query, ...req.params });
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new ApiError(400, 'VALIDATION_ERROR', 'Some parameters are invalid', details));
  }
  req.input = result.data;
  return next();
};
