import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import * as textController from '../controllers/textController.js';
<<<<<<< HEAD
import { validateUserPayload, validateTextPayload } from '../middleware/validation.js';

const router = Router();

router.get('/', userController.getUsers);
router.post('/', validateUserPayload, userController.createUser);
router.get('/login', userController.loginUser);
router.get('/logout', userController.logoutUser);
router.get('/:userId', userController.getUserById);
router.put('/:userId', validateUserPayload, userController.updateUser);
router.delete('/:userId', userController.deleteUser);
router.put('/:userId/password', userController.updatePassword);
router.put('/:userId/email', userController.updateEmail);
router.post('/:userId/swipe', userController.swipeUserProfile);

// Nested user text routes from OpenAPI specification
router.get('/:senderId/text', textController.getUserTexts);
router.post('/:senderId/text', validateTextPayload, textController.createUserText);
=======
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from 'express-rate-limit';
import {
  validateEmailPayload,
  validateLoginPayload,
  validatePasswordPayload,
  validateTextPayload,
  validateUserPayload
} from '../middleware/validation.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, data: null, error: 'Too many login attempts', message: 'Try again later' }
});
const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, data: null, error: 'Too many registration attempts', message: 'Try again later' }
});

router.get('/', requireAuth, userController.getUsers);
router.post('/', registrationLimiter, validateUserPayload, userController.createUser);
router.post('/login', loginLimiter, validateLoginPayload, userController.loginUser);
router.post('/logout', requireAuth, userController.logoutUser);
router.get('/:userId', requireAuth, userController.getUserById);
router.put('/:userId', requireAuth, validateUserPayload, userController.updateUser);
router.delete('/:userId', requireAuth, userController.deleteUser);
router.put('/:userId/password', requireAuth, validatePasswordPayload, userController.updatePassword);
router.put('/:userId/email', requireAuth, validateEmailPayload, userController.updateEmail);
router.post('/:userId/swipe', requireAuth, userController.swipeUserProfile);

// Nested user text routes from OpenAPI specification
router.get('/:senderId/text', requireAuth, textController.getUserTexts);
router.post('/:senderId/text', requireAuth, validateTextPayload, textController.createUserText);
>>>>>>> main

export default router;
