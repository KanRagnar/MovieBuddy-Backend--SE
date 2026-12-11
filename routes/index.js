import { Router } from 'express';
import titleRoutes from './titleRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import userRoutes from './userRoutes.js';
import textRoutes from './textRoutes.js';
import { sendSuccess } from '../utils/responses.js';
<<<<<<< HEAD

const router = Router();

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  return sendSuccess(res, 200, { status: 'UP', timestamp: new Date().toISOString() }, 'MovieBuddy API is running');
=======
import { sendError } from '../utils/responses.js';
import { getDbStatus } from '../config/database.js';

const router = Router();

router.get('/health', (req, res) => {
  return sendSuccess(res, 200, { status: 'UP' }, 'MovieBuddy API is running');
});

router.get('/ready', (req, res) => {
  const ready = !process.env.MONGODB_URI?.trim() || getDbStatus();
  if (!ready) {
    return sendError(res, 503, 'Required database is unavailable', 'Service not ready');
  }
  const mode = getDbStatus() ? 'mongodb' : 'mock';
  return sendSuccess(res, 200, { status: 'READY', mode }, 'MovieBuddy API is ready');
>>>>>>> main
});

router.use('/title', titleRoutes);
router.use('/review', reviewRoutes);
router.use('/user', userRoutes);
router.use('/text', textRoutes);

export default router;
