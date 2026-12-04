import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';
import { streamGeminiReply } from '../services/geminiService.js';

interface SendMessagePayload {
  message: string;
  conversationId?: string;
  category?: string;
}

export const setupChatSocket = (io: SocketIOServer): void => {
  // Verify JWT on socket connection
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token;
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      next(new Error('Authentication error'));
      return;
    }

    try {
      const decoded = jwt.verify(token, secret) as { id: string };
      socket.data.userId = decoded.id;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId as string;

    socket.on('send_message', async (payload: SendMessagePayload) => {
      try {
        const trimmedMessage = payload?.message?.trim();
        if (!trimmedMessage) {
          socket.emit('chat_error', { message: 'Message content is required.' });
          return;
        }

        let conversation;
        if (payload.conversationId) {
          conversation = await Conversation.findOne({
            _id: payload.conversationId,
            userId,
          });
          if (!conversation) {
            socket.emit('chat_error', { message: 'Conversation not found.' });
            return;
          }
        } else {
          const title =
            trimmedMessage.length > 40
              ? `${trimmedMessage.slice(0, 40)}...`
              : trimmedMessage;

          conversation = await Conversation.create({
            userId,
            title,
            category: payload.category || 'General',
          });
        }

        const recentMessages = await Message.find({
          conversationId: conversation._id,
        })
          .sort({ createdAt: -1 })
          .limit(20)
          .lean();

        const previousMessages = recentMessages.reverse();

        const userMessage = await Message.create({
          conversationId: conversation._id,
          sender: 'user',
          content: trimmedMessage,
        });

        socket.emit('chat_started', {
          conversationId: String(conversation._id),
          userMessage,
        });

        const user = await User.findById(userId).select('botName').lean();
        const botName = user?.botName || 'Synthia';

        const fullReply = await streamGeminiReply(
          trimmedMessage,
          previousMessages.map((m) => ({ sender: m.sender, content: m.content })),
          botName,
          (chunk) => {
            socket.emit('stream_chunk', {
              conversationId: String(conversation._id),
              chunk,
            });
          }
        );

        const assistantMessage = await Message.create({
          conversationId: conversation._id,
          sender: 'assistant',
          content: fullReply,
        });

        conversation.updatedAt = new Date();
        await conversation.save();

        socket.emit('stream_end', {
          conversationId: String(conversation._id),
          assistantMessage,
        });
      } catch (error: any) {
        socket.emit('chat_error', {
          message: error.message || 'Failed to generate AI response.',
        });
      }
    });
  });
};
