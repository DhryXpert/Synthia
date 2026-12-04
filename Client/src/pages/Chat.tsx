import { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import {
  Bot,
  Send,
  Sparkles,
  MessageSquare,
  LogOut,
  Menu,
  Code,
  GraduationCap,
  Palette,
  PenTool,
  Coffee,
  Settings,
} from 'lucide-react';
import axiosInstance from '../utils/axiosInstance';
import { API_PATHS, BASE_URL } from '../utils/apiPaths';
import type { ChatCategory, ChatMessage, Conversation } from '../types/chat';
import ChatBubble from '../components/ChatBubble';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import SettingsModal from '../components/SettingsModal';
import { UserContext } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';

const QUICK_TOPICS: {
  label: string;
  category: ChatCategory;
  prompt: string;
  icon: typeof Code;
}[] = [
  { label: 'Code', category: 'Coding', prompt: 'Help me write or debug code for ', icon: Code },
  { label: 'Learn', category: 'General', prompt: 'Explain how this works simply: ', icon: GraduationCap },
  { label: 'Create', category: 'Creative', prompt: 'Brainstorm creative ideas for ', icon: Palette },
  { label: 'Write', category: 'Professional', prompt: 'Help me write a clear ', icon: PenTool },
  { label: 'Life stuff', category: 'Casual', prompt: 'Give me practical advice on ', icon: Coffee },
];

const CHAT_CATEGORIES: ChatCategory[] = [
  'General',
  'Casual',
  'Professional',
  'Creative',
  'Coding',
];

const Chat = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [category, setCategory] = useState<ChatCategory>('General');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingContent, setStreamingContent] = useState('');
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { user, clearUser } = useContext(UserContext);
  const { setTheme } = useTheme();
  const navigate = useNavigate();

  const botName = user?.botName || 'Synthia';
  const firstName = user?.fullName?.split(' ')[0] || 'there';
  const isWelcomeScreen = messages.length === 0 && !isLoadingChat;

  // Sync user's saved theme preference once loaded
  useEffect(() => {
    if (user?.theme) {
      setTheme(user.theme);
    }
  }, [user?.theme, setTheme]);

  const fetchConversations = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.CONVERSATIONS.LIST);
      setConversations(response.data.conversations || []);
    } catch {
      // Ignore silent sidebar refresh errors
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Connect to Socket.IO for real-time token streaming
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = io(BASE_URL, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on('chat_started', (data: { conversationId: string }) => {
      setConversationId(data.conversationId);
    });

    socket.on('stream_chunk', (data: { chunk: string }) => {
      setStreamingContent((prev) => prev + data.chunk);
    });

    socket.on(
      'stream_end',
      (data: { conversationId: string; assistantMessage: ChatMessage }) => {
        setStreamingContent('');
        setIsSending(false);
        setMessages((prev) => [...prev, data.assistantMessage]);
        fetchConversations();
      }
    );

    socket.on('chat_error', (data: { message: string }) => {
      setStreamingContent('');
      setIsSending(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          content: data.message || 'Something went wrong. Please try again.',
        },
      ]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent, isSending]);

  // Automatically focus input box when AI finishes responding or chat is ready
  useEffect(() => {
    if (!isSending && !isLoadingChat && !settingsOpen) {
      inputRef.current?.focus();
    }
  }, [isSending, isLoadingChat, conversationId, settingsOpen]);

  const handleSelectChat = async (id: string) => {
    if (id === conversationId || isSending) return;
    setIsLoadingChat(true);
    setConversationId(id);

    try {
      const response = await axiosInstance.get(
        API_PATHS.CONVERSATIONS.MESSAGES(id)
      );
      setMessages(response.data.messages || []);
    } catch {
      setMessages([
        { sender: 'assistant', content: 'Failed to load chat history.' },
      ]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleNewChat = () => {
    if (isSending) return;
    setConversationId(null);
    setMessages([]);
  };

  const handleDeleteChat = async (id: string) => {
    try {
      await axiosInstance.delete(API_PATHS.CONVERSATIONS.DELETE(id));
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (conversationId === id) {
        setConversationId(null);
        setMessages([]);
      }
    } catch {
      // Keep UI state if delete fails
    }
  };

  const handleRateMessage = async (messageId: string, rating: 1 | -1 | 0) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, rating } : m))
    );

    try {
      await axiosInstance.patch(API_PATHS.CHAT.RATE_MESSAGE(messageId), {
        rating,
      });
    } catch {
      // Ignore silent rating error
    }
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isSending || !socketRef.current) return;

    setMessages((prev) => [...prev, { sender: 'user', content: trimmed }]);
    setInput('');
    setStreamingContent('');
    setIsSending(true);

    socketRef.current.emit('send_message', {
      message: trimmed,
      category,
      ...(conversationId && { conversationId }),
    });
  };

  const handleLogout = () => {
    clearUser();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-white dark:bg-[#0f0f14] overflow-hidden">
      <Sidebar
        conversations={conversations}
        activeId={conversationId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-[#252538] bg-white dark:bg-[#1a1a24]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252532] rounded-xl md:hidden cursor-pointer"
              title="Open chats"
            >
              <Menu size={20} />
            </button>

            <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-[#2a2040] flex items-center justify-center text-primary border border-violet-200 dark:border-[#3d2e6e]">
              <Bot size={22} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100 leading-none">
                {botName} AI
              </h1>
              <div className="flex items-center gap-1.5 mt-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500' : 'bg-amber-400'
                  }`}
                />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {isConnected ? 'Online & Ready' : 'Connecting...'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Hi, {user.fullName}
              </span>
            )}
            <ThemeToggle />
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2.5 text-slate-400 hover:text-primary hover:bg-violet-50 dark:hover:bg-[#252532] rounded-xl transition-colors cursor-pointer"
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2.5 text-slate-400 hover:text-primary hover:bg-violet-50 dark:hover:bg-[#252532] rounded-xl transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Centered Welcome Screen OR Active Chat Feed */}
        {isWelcomeScreen ? (
          <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12 bg-white dark:bg-[#0f0f14]">
            <div className="flex items-center gap-3 mb-7">
              <Sparkles size={30} className="text-primary" />
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100">
                Welcome, {firstName}
              </h2>
            </div>

            <div className="w-full max-w-2xl bg-slate-50 dark:bg-[#1a1a24] border border-slate-200 dark:border-[#2e2e40] rounded-2xl p-4 shadow-sm focus-within:border-primary focus-within:bg-white dark:focus-within:bg-[#1e1e2a] transition-all">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="How can I help you today?"
                disabled={isSending}
                className="w-full bg-transparent text-sm sm:text-base text-slate-700 dark:text-slate-100 placeholder-slate-400 outline-none mb-4"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ChatCategory)}
                    className="text-xs font-medium bg-slate-200/70 dark:bg-[#252532] text-slate-600 dark:text-slate-300 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
                  >
                    {CHAT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs font-medium text-slate-400">
                    Gemini 3.5
                  </span>
                </div>

                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isSending || !isConnected}
                  className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                    input.trim() && !isSending && isConnected
                      ? 'bg-primary text-white shadow-sm hover:opacity-90'
                      : 'bg-slate-200 dark:bg-[#252532] text-slate-400 cursor-not-allowed'
                  }`}
                  title="Send Message"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
              {QUICK_TOPICS.map(({ label, category: cat, prompt, icon: Icon }) => (
                <button
                  key={label}
                  onClick={() => {
                    setCategory(cat);
                    setInput(prompt);
                    inputRef.current?.focus();
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 dark:bg-[#1a1a24] text-slate-600 dark:text-slate-300 text-xs font-medium rounded-xl border border-slate-200 dark:border-[#2e2e40] hover:border-primary hover:text-primary hover:bg-violet-50 dark:hover:bg-[#2a2040] transition-colors cursor-pointer"
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </main>
        ) : (
          <>
            {/* Message List */}
            <main className="flex-1 overflow-y-auto p-6 bg-white dark:bg-[#0f0f14]">
              <div className="max-w-3xl mx-auto space-y-5">
                {isLoadingChat ? (
                  <p className="text-center text-sm text-slate-400 py-8">
                    Loading conversation...
                  </p>
                ) : (
                  messages.map((msg, index) => (
                    <ChatBubble
                      key={msg._id || index}
                      message={msg}
                      onRate={handleRateMessage}
                    />
                  ))
                )}

                {/* Live Streaming AI Response */}
                {streamingContent && (
                  <ChatBubble
                    message={{ sender: 'assistant', content: streamingContent }}
                  />
                )}

                {/* Typing Indicator before first chunk arrives */}
                {isSending && !streamingContent && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-[#2a2040] flex items-center justify-center text-primary shrink-0 border border-violet-200 dark:border-[#3d2e6e]">
                      <Bot size={16} />
                    </div>
                    <div className="bg-slate-50 dark:bg-[#1e1e2a] border border-slate-100 dark:border-[#2e2e40] rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex gap-1.5">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </main>

            {/* Bottom Input Area */}
            <footer className="p-5 bg-white dark:bg-[#1a1a24] border-t border-slate-100 dark:border-[#252538]">
              <div className="max-w-3xl mx-auto flex items-center gap-3">
                <div className="relative flex-1">
                  <MessageSquare
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={`Ask ${botName} anything...`}
                    disabled={isSending}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-[#252532] border border-slate-200 dark:border-[#2e2e40] rounded-2xl text-sm text-slate-700 dark:text-slate-100 focus:outline-none focus:border-primary focus:bg-white dark:focus:bg-[#1e1e2a] transition-all disabled:opacity-50"
                  />
                </div>

                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isSending || !isConnected}
                  className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
                    input.trim() && !isSending && isConnected
                      ? 'bg-primary text-white shadow-md hover:opacity-90'
                      : 'bg-slate-100 dark:bg-[#252532] text-slate-400 cursor-not-allowed'
                  }`}
                  title="Send Message"
                >
                  <Send size={20} />
                </button>
              </div>
            </footer>
          </>
        )}
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};

export default Chat;
