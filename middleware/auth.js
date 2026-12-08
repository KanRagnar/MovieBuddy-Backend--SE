import { AppError } from '../utils/validators.js';
import { getSession } from '../services/sessionService.js';

/**
 * Resolves a bearer token into its authenticated user context.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  if (!authHeader.startsWith('Bearer ') || authHeader.length <= 7) {
    return next(new AppError('Invalid authentication credentials', 401));
  }

  const token = authHeader.slice(7);
  return getSession(token)
    .then((session) => {
      if (!session) throw new AppError('Invalid or expired authentication token', 401);
      req.currentUser = { ...session, token };
      next();
    })
    .catch(next);
};

/**
 * Strict authentication guard for protected actions when explicitly enforced.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const requireAuth = (req, res, next) => {
  if (!req.currentUser) {
    return next(new AppError('Unauthorized: Missing authentication credentials', 401));
  }
  return next();
};
