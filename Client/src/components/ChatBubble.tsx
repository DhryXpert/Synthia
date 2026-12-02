import { Bot, User } from 'lucide-react';
import type { ChatMessage } from '../types/chat';

interface ChatBubbleProps {
  message: ChatMessage;
}

const ChatBubble = ({ message }: ChatBubbleProps) => {
  const isUser = message.sender === 'user';

  return (
    <div
      className={`flex items-start gap-3 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-primary shrink-0 border border-violet-200">
          <Bot size={16} />
        </div>
      )}

      <div
        className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
          isUser
            ? 'bg-primary text-white rounded-tr-none'
            : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none'
        }`}
      >
        <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 border border-slate-200">
          <User size={16} />
        </div>
      )}
    </div>
  );
};

export default ChatBubble;
