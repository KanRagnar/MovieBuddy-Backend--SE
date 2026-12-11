import { Router } from 'express';
import * as textController from '../controllers/textController.js';
import { validateTextPayload } from '../middleware/validation.js';
<<<<<<< HEAD

const router = Router();

router.post('/', validateTextPayload, textController.createText);
router.get('/:textId', textController.getTextById);
router.delete('/:textId', textController.deleteText);
=======
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, validateTextPayload, textController.createText);
router.get('/:textId', requireAuth, textController.getTextById);
router.delete('/:textId', requireAuth, textController.deleteText);
>>>>>>> main

export default router;
