import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { validateReviewPayload } from '../middleware/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', reviewController.getReviews);
router.get('/:reviewId', reviewController.getReviewById);
router.put('/:reviewId', requireAuth, validateReviewPayload, reviewController.updateReview);
router.delete('/:reviewId', requireAuth, reviewController.deleteReview);

export default router;
