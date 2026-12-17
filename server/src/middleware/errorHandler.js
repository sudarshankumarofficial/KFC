import { ApiError } from '../utils/ApiError.js';
import { isProduction } from '../config/env.js';

/** 404 handler for any route that didn't match. */
export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler. Every error response has the same shape:
 * { message: string, details?: array }.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  // Malformed JSON request body (from express.json)
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  // Mongoose: bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid id';
  }

  // Mongoose: schema validation failed
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)[0]?.message || 'Validation failed';
  }

  // MongoDB: duplicate unique field
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `That ${field} is already in use`;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired. Please log in again';
  }

  if (statusCode >= 500) {
    console.error(err);
    if (isProduction) message = 'Internal server error';
  }

  res.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
  });
}
