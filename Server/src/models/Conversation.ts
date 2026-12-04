import mongoose, { Document, Schema } from 'mongoose';

export type ChatCategory =
  | 'General'
  | 'Casual'
  | 'Professional'
  | 'Creative'
  | 'Coding';

export interface IConversation extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  category: ChatCategory;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Chat',
      trim: true,
    },
    category: {
      type: String,
      enum: ['General', 'Casual', 'Professional', 'Creative', 'Coding'],
      default: 'General',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

conversationSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });
conversationSchema.index({ userId: 1, category: 1, updatedAt: -1 });

export const Conversation = mongoose.model<IConversation>(
  'Conversation',
  conversationSchema
);
