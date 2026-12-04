import { Router } from 'express';
import { sendMessage, rateMessage } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.post('/message', sendMessage);
router.patch('/messages/:id/rating', rateMessage);

export default router;
