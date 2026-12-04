import { Bot, User, ThumbsUp, ThumbsDown } from 'lucide-react';
import type { ChatMessage } from '../types/chat';

interface ChatBubbleProps {
  message: ChatMessage;
  onRate?: (messageId: string, rating: 1 | -1 | 0) => void;
}

const ChatBubble = ({ message, onRate }: ChatBubbleProps) => {
  const isUser = message.sender === 'user';

  const handleRatingClick = (value: 1 | -1) => {
    if (!message._id || !onRate) return;
    const nextRating = message.rating === value ? 0 : value;
    onRate(message._id, nextRating);
  };

  return (
    <div
      className={`flex items-start gap-3 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-[#2a2040] flex items-center justify-center text-primary shrink-0 border border-violet-200 dark:border-[#3d2e6e]">
          <Bot size={16} />
        </div>
      )}

      <div className="max-w-[85%] md:max-w-[70%]">
        <div
          className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
            isUser
              ? 'bg-primary text-white rounded-tr-none'
              : 'bg-slate-50 dark:bg-[#1e1e2a] text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-[#2e2e40] rounded-tl-none'
          }`}
        >
          <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>

        {!isUser && message._id && onRate && (
          <div className="flex items-center gap-1.5 mt-1.5 ml-1">
            <button
              onClick={() => handleRatingClick(1)}
              className={`p-1 rounded-md transition-colors cursor-pointer ${
                message.rating === 1
                  ? 'text-primary bg-violet-50 dark:bg-[#2a2040]'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Helpful"
            >
              <ThumbsUp size={13} />
            </button>
            <button
              onClick={() => handleRatingClick(-1)}
              className={`p-1 rounded-md transition-colors cursor-pointer ${
                message.rating === -1
                  ? 'text-red-500 bg-red-50 dark:bg-red-950/40'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Not helpful"
            >
              <ThumbsDown size={13} />
            </button>
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#252532] flex items-center justify-center text-slate-500 dark:text-slate-300 shrink-0 border border-slate-200 dark:border-[#2e2e40]">
          <User size={16} />
        </div>
      )}
    </div>
  );
};

export default ChatBubble;
