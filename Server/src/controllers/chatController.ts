import { Response } from 'express';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { generateGeminiReply } from '../services/geminiService.js';

export const sendMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { message, conversationId } = req.body;

    if (!message || !message.trim()) {
      res.status(400).json({ message: 'Message content is required' });
      return;
    }

    const trimmedMessage = message.trim();
    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId: req.userId,
      });

      if (!conversation) {
        res.status(404).json({ message: 'Conversation not found' });
        return;
      }
    } else {
      const title =
        trimmedMessage.length > 40
          ? `${trimmedMessage.slice(0, 40)}...`
          : trimmedMessage;

      conversation = await Conversation.create({
        userId: req.userId,
        title,
      });
    }

    // Load the latest 20 messages for conversation context
    const recentMessages = await Message.find({
      conversationId: conversation._id,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const previousMessages = recentMessages.reverse();

    // Save user message
    const userMessage = await Message.create({
      conversationId: conversation._id,
      sender: 'user',
      content: trimmedMessage,
    });

    // Get user's preferred bot name
    const user = await User.findById(req.userId).select('botName');
    const botName = user?.botName || 'Synthia';

    // Generate AI reply from Gemini
    const aiReplyText = await generateGeminiReply(
      trimmedMessage,
      previousMessages.map((m) => ({ sender: m.sender, content: m.content })),
      botName
    );

    // Save assistant message
    const assistantMessage = await Message.create({
      conversationId: conversation._id,
      sender: 'assistant',
      content: aiReplyText,
    });

    // Update conversation title if it's still the default
    if (conversation.title === 'New Chat') {
      conversation.title =
        trimmedMessage.length > 40
          ? `${trimmedMessage.slice(0, 40)}...`
          : trimmedMessage;
    }
    conversation.updatedAt = new Date();
    await conversation.save();

    res.status(200).json({
      conversationId: conversation._id,
      userMessage,
      assistantMessage,
    });
  } catch (error: any) {
    res.status(500).json({
      message: 'Failed to generate AI response',
      error: error.message,
    });
  }
};

export const rateMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    if (![1, -1, 0].includes(rating)) {
      res.status(400).json({ message: 'Rating must be 1, -1, or 0' });
      return;
    }

    const message = await Message.findById(id);
    if (!message) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    const conversation = await Conversation.findOne({
      _id: message.conversationId,
      userId: req.userId,
    });

    if (!conversation) {
      res.status(403).json({ message: 'Not authorized to rate this message' });
      return;
    }

    message.rating = rating;
    await message.save();

    res.status(200).json({ message });
  } catch (error: any) {
    res.status(500).json({
      message: 'Failed to update rating',
      error: error.message,
    });
  }
};
