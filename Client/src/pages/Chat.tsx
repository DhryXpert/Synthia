import { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Send,
  Trash2,
  Sparkles,
  MessageSquare,
  LogOut,
} from 'lucide-react';
import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';
import type { ChatMessage } from '../types/chat';
import ChatBubble from '../components/ChatBubble';
import { UserContext } from '../context/UserContext';

const INITIAL_MESSAGE: ChatMessage = {
  sender: 'assistant',
  content: "Hello! I'm Synthia, your AI Assistant. How can I help you today?",
};

const SUGGESTIONS = [
  'Explain REST APIs simply',
  'Write a React useEffect example',
  'Give me 3 productivity tips',
  'Help me debug a TypeScript error',
];

const Chat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = { sender: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await axiosInstance.post(API_PATHS.CHAT.SEND_MESSAGE, {
        message: trimmed,
        ...(conversationId && { conversationId }),
      });

      if (response.data.conversationId) {
        setConversationId(response.data.conversationId);
      }

      const assistantMsg: ChatMessage = response.data.assistantMessage;
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message ||
        'Something went wrong. Please try again.';

      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', content: errorMsg },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = () => {
    setConversationId(null);
    setMessages([INITIAL_MESSAGE]);
  };

  const handleLogout = () => {
    clearUser();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-primary border border-violet-200">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 leading-none">
              Synthia AI
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-slate-500 font-medium">
                Online &amp; Ready
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden sm:inline text-xs font-medium text-slate-500 mr-2">
              Hi, {user.fullName}
            </span>
          )}
          <button
            onClick={handleClear}
            className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
            title="Clear Chat"
          >
            <Trash2 size={20} />
          </button>
          <button
            onClick={handleLogout}
            className="p-2.5 text-slate-400 hover:text-primary hover:bg-violet-50 rounded-xl transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Message List */}
      <main className="flex-1 overflow-y-auto p-6 bg-white">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.map((msg, index) => (
            <ChatBubble key={msg._id || index} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-5 bg-white border-t border-slate-100">
        {messages.length < 3 && (
          <div className="flex flex-wrap gap-2 mb-4 justify-center">
            {SUGGESTIONS.map((text, index) => (
              <button
                key={index}
                onClick={() => setInput(text)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-50 text-slate-600 text-xs font-medium rounded-full border border-slate-200 hover:border-primary hover:text-primary hover:bg-violet-50 transition-colors cursor-pointer"
              >
                <Sparkles size={12} className="text-violet-400" />
                {text}
              </button>
            ))}
          </div>
        )}

        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="relative flex-1">
            <MessageSquare
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Synthia anything..."
              disabled={isSending}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-700 focus:outline-none focus:border-primary focus:bg-white transition-all disabled:opacity-50"
            />
          </div>

          <button
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              input.trim() && !isSending
                ? 'bg-primary text-white shadow-md hover:opacity-90'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
            title="Send Message"
          >
            <Send size={20} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Chat;
