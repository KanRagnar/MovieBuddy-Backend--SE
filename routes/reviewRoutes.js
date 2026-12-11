import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { validateReviewPayload } from '../middleware/validation.js';
<<<<<<< HEAD
=======
import { requireAuth } from '../middleware/auth.js';
>>>>>>> main

const router = Router();

router.get('/', reviewController.getReviews);
router.get('/:reviewId', reviewController.getReviewById);
<<<<<<< HEAD
router.put('/:reviewId', validateReviewPayload, reviewController.updateReview);
router.delete('/:reviewId', reviewController.deleteReview);
=======
router.put('/:reviewId', requireAuth, validateReviewPayload, reviewController.updateReview);
router.delete('/:reviewId', requireAuth, reviewController.deleteReview);
>>>>>>> main

export default router;
