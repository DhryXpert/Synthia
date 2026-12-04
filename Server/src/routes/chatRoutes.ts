import { Router } from 'express';
import { sendMessage, rateMessage } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validate,
  sendMessageSchema,
  rateMessageSchema,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);
router.post('/message', validate(sendMessageSchema), sendMessage);
router.patch('/messages/:id/rating', validate(rateMessageSchema), rateMessage);

export default router;
