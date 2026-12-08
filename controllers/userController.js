import * as userService from '../services/userService.js';
import { sendSuccess } from '../utils/responses.js';
import { asyncHandler } from '../utils/helpers.js';
import { AppError, assertOwner, parseId } from '../utils/validators.js';
import { createSession, revokeSession } from '../services/sessionService.js';

/**
 * GET /user - Get all users.
 */
export const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers(req.currentUser.id);
  return sendSuccess(res, 200, users, 'Users retrieved successfully');
});

/**
 * POST /user - Create a new user account.
 */
export const createUser = asyncHandler(async (req, res) => {
  const created = await userService.createUser(req.body);
  return sendSuccess(res, 201, created, 'User successfully created');
});

/**
 * POST /user/login - Authenticate a user and create a session.
 */
export const loginUser = asyncHandler(async (req, res) => {
  const authResult = await userService.loginUser(req.body?.username, req.body?.password);
  const session = await createSession(authResult.session);
  return sendSuccess(res, 200, { user: authResult.user, ...session }, 'User successfully logged in');
});

/**
 * POST /user/logout - Revoke the current session.
 */
export const logoutUser = asyncHandler(async (req, res) => {
  await revokeSession(req.currentUser.token);
  return sendSuccess(res, 200, { loggedOut: true }, 'User successfully logged out');
});

/**
 * GET /user/:userId - Get a user by numeric ID.
 */
export const getUserById = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'userId');
  const user = await userService.getUserById(userId);
  if (user.isVisible === false && user.id !== req.currentUser.id) {
    throw new AppError(`User with ID ${userId} not found`, 404);
  }
  return sendSuccess(res, 200, user, 'User retrieved successfully');
});

/**
 * PUT /user/:userId - Update a user profile by ID.
 */
export const updateUser = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'userId');
  assertOwner(userId, req.currentUser.id);
  const updated = await userService.updateUserById(userId, req.body);
  return sendSuccess(res, 200, updated, 'Profile changed successfully');
});

/**
 * DELETE /user/:userId - Delete a user by ID.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'userId');
  assertOwner(userId, req.currentUser.id);
  await userService.deleteUserById(userId);
  return sendSuccess(res, 200, { id: userId }, 'User successfully deleted');
});

/**
 * PUT /user/:userId/password - Update user password.
 */
export const updatePassword = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'userId');
  assertOwner(userId, req.currentUser.id);
  await userService.updateUserPassword(userId, req.body.password);
  return sendSuccess(res, 200, { userId }, 'Password successfully updated');
});

/**
 * PUT /user/:userId/email - Update user email.
 */
export const updateEmail = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'userId');
  assertOwner(userId, req.currentUser.id);
  await userService.updateUserEmail(userId, req.body.email);
  return sendSuccess(res, 200, { userId }, 'Email successfully updated');
});

/**
 * POST /user/:userId/swipe - Swipe right/left on another user's profile.
 */
export const swipeUserProfile = asyncHandler(async (req, res) => {
  const userId = req.currentUser.id;
  assertOwner(parseId(req.params.userId, 'userId'), userId);
  const targetUserId = parseId(req.body.targetUserId, 'targetUserId');
  const result = await userService.swipeProfile(userId, targetUserId, req.body.direction);
  const msg = result.matched ? "It's a Match! You can now chat." : 'Swipe recorded';
  return sendSuccess(res, 200, result, msg);
});
