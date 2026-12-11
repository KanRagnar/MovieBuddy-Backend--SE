import { Router } from 'express';
import * as textController from '../controllers/textController.js';
import { validateTextPayload } from '../middleware/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, validateTextPayload, textController.createText);
router.get('/:textId', requireAuth, textController.getTextById);
router.delete('/:textId', requireAuth, textController.deleteText);

export default router;
