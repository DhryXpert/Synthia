import { Router } from 'express';
import {
  getConversations,
  createConversation,
  getConversationMessages,
  updateConversation,
  deleteConversation,
} from '../controllers/conversationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getConversations);
router.post('/', createConversation);
router.get('/:id/messages', getConversationMessages);
router.patch('/:id', updateConversation);
router.delete('/:id', deleteConversation);

export default router;
