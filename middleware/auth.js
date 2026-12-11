import { AppError } from '../utils/validators.js';
<<<<<<< HEAD

/**
 * Basic authentication middleware checking for Bearer token or x-user-id header.
 * Allows public routes while attaching user context when credentials are supplied.
=======
import { getSession } from '../services/sessionService.js';

/**
 * Resolves a bearer token into its authenticated user context.
>>>>>>> main
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
<<<<<<< HEAD
  const userIdHeader = req.headers['x-user-id'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    req.currentUser = { token, userId: userIdHeader || 'sampleuser', id: 1 };
  } else if (userIdHeader) {
    req.currentUser = { userId: userIdHeader, id: Number(userIdHeader) || 1 };
  } else {
    // Default demo user context so frontend/Swagger calls work out-of-the-box
    req.currentUser = { id: 1, userId: 'sampleuser' };
  }
  next();
=======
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
>>>>>>> main
};

/**
 * Strict authentication guard for protected actions when explicitly enforced.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const requireAuth = (req, res, next) => {
<<<<<<< HEAD
  const authHeader = req.headers.authorization;
  const userIdHeader = req.headers['x-user-id'];

  if (!authHeader && !userIdHeader) {
    return next(new AppError('Unauthorized: Missing authentication credentials', 401));
  }
  return optionalAuth(req, res, next);
=======
  if (!req.currentUser) {
    return next(new AppError('Unauthorized: Missing authentication credentials', 401));
  }
  return next();
>>>>>>> main
};
