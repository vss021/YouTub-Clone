import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../lib/ApiError.js';

export const createLimiter = ({ windowMs, limit, message, skip }) =>
  rateLimit({
    windowMs,
    limit,
    skip,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, 'RATE_LIMITED', message)),
  });
