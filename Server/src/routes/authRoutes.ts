import { Router } from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  updatePreferences,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.patch('/preferences', protect, updatePreferences);

export default router;
