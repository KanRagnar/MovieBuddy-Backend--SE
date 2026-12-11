import { sendError } from '../utils/responses.js';

/**
 * Centralized error-handling middleware differentiating error types.
 * @param {Error} err - Caught error object.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
<<<<<<< HEAD
export const errorHandler = (err, req, res, next) => {
=======
export const errorHandler = (err, req, res, _next) => {
  if (res.headersSent) return _next(err);
>>>>>>> main
  console.error(`[ErrorHandler] ${err.name}: ${err.message}`);

  if (err.name === 'AppError') {
    return sendError(res, err.statusCode, err.message, 'Request error');
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((val) => val.message).join(', ');
    return sendError(res, 400, messages || err.message, 'Validation failed');
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid value for ${err.path}: ${err.value}`, 'Invalid parameter');
  }

  if (err.code === 11000) {
    return sendError(res, 409, 'Duplicate field value entered', 'Conflict error');
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Malformed JSON request body', 'Bad request');
  }

<<<<<<< HEAD
  const statusCode = err.statusCode || 500;
  return sendError(res, statusCode, err.message || 'Internal Server Error', 'Server error');
=======
  const candidateStatus = err.statusCode || err.status;
  const statusCode = candidateStatus >= 400 && candidateStatus < 600 ? candidateStatus : 500;
  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'Request body exceeds the allowed size', 'Payload too large');
  }
  const exposeMessage = statusCode < 500 || process.env.NODE_ENV !== 'production';
  return sendError(
    res,
    statusCode,
    exposeMessage ? err.message : 'Internal Server Error',
    statusCode < 500 ? 'Request failed' : 'Server error'
  );
>>>>>>> main
};
