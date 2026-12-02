export interface ChatMessage {
  _id?: string;
  sender: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export interface Conversation {
  _id: string;
  title: string;
  category: 'General' | 'Coding' | 'Creative' | 'Work';
  isPinned: boolean;
  updatedAt: string;
}
