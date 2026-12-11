import { AppError } from '../utils/validators.js';

/**
 * Validates review creation/update request payloads according to OpenAPI & User Stories (max 80 chars, rate 1-10).
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const validateReviewPayload = (req, res, next) => {
<<<<<<< HEAD
  const { comment, rate } = req.body;
=======
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('A JSON request body is required', 400));
  }
  const { comment, rate } = body;
>>>>>>> main

  if (comment === undefined || typeof comment !== 'string' || comment.trim() === '') {
    return next(new AppError('Review comment is required and must be a non-empty string', 400));
  }
  if (comment.length > 80) {
    return next(new AppError('Review comment must not exceed 80 characters', 400));
  }
  const numericRate = Number(rate);
<<<<<<< HEAD
  if (rate === undefined || Number.isNaN(numericRate) || numericRate < 1 || numericRate > 10) {
    return next(new AppError('Review rate is required and must be a number between 1 and 10', 400));
=======
  if (rate === undefined || !Number.isInteger(numericRate) || numericRate < 1 || numericRate > 10) {
    return next(new AppError('Review rate is required and must be an integer between 1 and 10', 400));
>>>>>>> main
  }
  next();
};

/**
 * Validates user creation/update request payloads.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const validateUserPayload = (req, res, next) => {
<<<<<<< HEAD
  const { name, age } = req.body;
  if (req.method === 'POST') {
    if (!req.body.userId || !name || age === undefined) {
      return next(new AppError('Fields userId, name, and age are required', 400));
    }
  }
  if (age !== undefined && (Number.isNaN(Number(age)) || Number(age) < 18)) {
    return next(new AppError('Age must be a valid number of at least 18', 400));
  }
=======
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('A JSON request body is required', 400));
  }
  const { name, age } = body;
  if (req.method === 'POST') {
    if (typeof body.userId !== 'string' || body.userId.trim().length < 3 || body.userId.trim().length > 32) {
      return next(new AppError('userId must be between 3 and 32 characters', 400));
    }
    if (typeof name !== 'string' || name.trim() === '' || name.length > 80 ||
        age === undefined || body.password === undefined) {
      return next(new AppError('Fields name, age, and password are required', 400));
    }
    if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
      return next(new AppError('Password must be between 8 and 128 characters', 400));
    }
  } else {
    const editableFields = [
      'name', 'age', 'email', 'favoriteMovies', 'madeIn', 'job', 'into',
      'education', 'sex', 'isVisible', 'images'
    ];
    const fields = Object.keys(body);
    if (fields.length === 0 || fields.some((field) => !editableFields.includes(field))) {
      return next(new AppError('The request contains no editable fields or includes restricted fields', 400));
    }
    if (name !== undefined && (typeof name !== 'string' || name.trim() === '' || name.length > 80)) {
      return next(new AppError('Name must be a non-empty string', 400));
    }
  }
  if (age !== undefined && (!Number.isInteger(Number(age)) || Number(age) < 18)) {
    return next(new AppError('Age must be a valid number of at least 18', 400));
  }
  if (body.email !== undefined &&
      (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))) {
    return next(new AppError('A valid email address is required', 400));
  }
  if (body.email !== undefined && body.email.length > 254) {
    return next(new AppError('Email address is too long', 400));
  }
  if (body.isVisible !== undefined && typeof body.isVisible !== 'boolean') {
    return next(new AppError('isVisible must be a boolean', 400));
  }
  if (body.favoriteMovies !== undefined &&
      (!Array.isArray(body.favoriteMovies) || body.favoriteMovies.some((id) => !Number.isInteger(Number(id)) || Number(id) < 1))) {
    return next(new AppError('favoriteMovies must be an array of positive integer IDs', 400));
  }
  if (body.images !== undefined &&
      (!Array.isArray(body.images) || body.images.some((image) => typeof image !== 'string'))) {
    return next(new AppError('images must be an array of strings', 400));
  }
  const stringFields = ['madeIn', 'job', 'into', 'education', 'sex'];
  if (stringFields.some((field) => body[field] !== undefined &&
      (typeof body[field] !== 'string' || body[field].length > 200))) {
    return next(new AppError('Profile text fields must be strings of at most 200 characters', 400));
  }
>>>>>>> main
  next();
};

/**
 * Validates text/chat message payload.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next callback.
 */
export const validateTextPayload = (req, res, next) => {
<<<<<<< HEAD
  const { script, receiver } = req.body;
  if (!script || typeof script !== 'string' || script.trim() === '') {
    return next(new AppError('Message script is required', 400));
  }
  if (!receiver) {
=======
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('A JSON request body is required', 400));
  }
  const { script, receiver } = body;
  if (typeof script !== 'string' || script.trim() === '' || script.length > 2000) {
    return next(new AppError('Message script must contain 1 to 2000 characters', 400));
  }
  if (typeof receiver !== 'string' || receiver.trim() === '') {
>>>>>>> main
    return next(new AppError('Receiver user identifier is required', 400));
  }
  next();
};
<<<<<<< HEAD
=======

export const validateLoginPayload = (req, res, next) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || username.trim() === '' || username.length > 32 ||
      typeof password !== 'string' || password === '' || password.length > 128) {
    return next(new AppError('Username and password are required', 400));
  }
  next();
};

export const validatePasswordPayload = (req, res, next) => {
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return next(new AppError('Password must be between 8 and 128 characters', 400));
  }
  next();
};

export const validateEmailPayload = (req, res, next) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return next(new AppError('A valid email address is required', 400));
  }
  next();
};
>>>>>>> main
