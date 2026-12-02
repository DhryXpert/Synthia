export interface ChatMessage {
  _id?: string;
  sender: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}
