export type ChatCategory =
  | 'General'
  | 'Casual'
  | 'Professional'
  | 'Creative'
  | 'Coding';

export interface ChatMessage {
  _id?: string;
  sender: 'user' | 'assistant';
  content: string;
  rating?: 1 | -1 | 0;
  createdAt?: string;
}

export interface Conversation {
  _id: string;
  title: string;
  category: ChatCategory;
  isPinned: boolean;
  updatedAt: string;
}
