import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

export const validate =
  (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstError = result.error.errors[0]?.message || 'Invalid input';
      res.status(400).json({ message: firstError });
      return;
    }
    req.body = result.data;
    next();
  };

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  profileImageUrl: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark']).optional(),
  botName: z.string().trim().min(1).max(30).optional(),
});

export const sendMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message content is required'),
  conversationId: z.string().optional(),
});

export const rateMessageSchema = z.object({
  rating: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});
