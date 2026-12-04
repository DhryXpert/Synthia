import { Router } from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  updatePreferences,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validate,
  registerSchema,
  loginSchema,
  preferencesSchema,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/register', validate(registerSchema), registerUser);
router.post('/login', validate(loginSchema), loginUser);
router.get('/me', protect, getMe);
router.patch('/preferences', protect, validate(preferencesSchema), updatePreferences);

export default router;
