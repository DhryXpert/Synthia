import { Response } from 'express';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getConversations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const conversations = await Conversation.find({ userId: req.userId })
      .sort({ isPinned: -1, updatedAt: -1 })
      .lean();

    res.status(200).json({ conversations });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching conversations', error: error.message });
  }
};

export const createConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { title, category } = req.body;

    const conversation = await Conversation.create({
      userId: req.userId,
      title: title || 'New Chat',
      category: category || 'General',
    });

    res.status(201).json({ conversation });
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating conversation', error: error.message });
  }
};

export const getConversationMessages = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const conversation = await Conversation.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!conversation) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }

    const messages = await Message.find({ conversationId: id })
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({ messages });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching messages', error: error.message });
  }
};

export const updateConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, category, isPinned } = req.body;

    const conversation = await Conversation.findOneAndUpdate(
      { _id: id, userId: req.userId },
      {
        ...(title !== undefined && { title }),
        ...(category !== undefined && { category }),
        ...(isPinned !== undefined && { isPinned }),
      },
      { new: true }
    );

    if (!conversation) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }

    res.status(200).json({ conversation });
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating conversation', error: error.message });
  }
};

export const deleteConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const conversation = await Conversation.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });

    if (!conversation) {
      res.status(404).json({ message: 'Conversation not found' });
      return;
    }

    await Message.deleteMany({ conversationId: id });

    res.status(200).json({ message: 'Conversation deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting conversation', error: error.message });
  }
};
