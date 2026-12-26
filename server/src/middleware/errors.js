import { ApiError } from '../lib/ApiError.js';

export function apiNotFound(req, res, next) {
  next(ApiError.notFound('No such endpoint'));
}

// Express identifies error handlers by their four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    if (error.status >= 500) {
      console.error(`${req.method} ${req.path} -> ${error.code}`, error.cause?.message ?? '');
    }
    const { code, message, details } = error;
    return res.status(error.status).json({ error: { code, message, ...(details && { details }) } });
  }

  // Malformed URLs and similar are raised by Express with a 4xx status.
  if (error.status >= 400 && error.status < 500) {
    return res
      .status(error.status)
      .json({ error: { code: 'BAD_REQUEST', message: 'The request could not be understood' } });
  }

  console.error(`${req.method} ${req.path} failed`, error);
  return res
    .status(500)
    .json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on the server' } });
}
