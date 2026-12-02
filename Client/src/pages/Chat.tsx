import { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  MessageSquare,
  LogOut,
  Menu,
} from 'lucide-react';
import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';
import type { ChatMessage, Conversation } from '../types/chat';
import ChatBubble from '../components/ChatBubble';
import Sidebar from '../components/Sidebar';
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
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Automatically focus input box when AI finishes responding or chat is ready
  useEffect(() => {
    if (!isSending && !isLoadingChat) {
      inputRef.current?.focus();
    }
  }, [isSending, isLoadingChat, conversationId]);

  const handleSelectChat = async (id: string) => {
    if (id === conversationId || isSending) return;
    setIsLoadingChat(true);
    setConversationId(id);

    try {
      const response = await axiosInstance.get(
        API_PATHS.CONVERSATIONS.MESSAGES(id)
      );
      const loaded: ChatMessage[] = response.data.messages || [];
      setMessages(loaded.length > 0 ? loaded : [INITIAL_MESSAGE]);
    } catch {
      setMessages([
        { sender: 'assistant', content: 'Failed to load chat history.' },
      ]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleNewChat = () => {
    setConversationId(null);
    setMessages([INITIAL_MESSAGE]);
  };

  const handleDeleteChat = async (id: string) => {
    try {
      await axiosInstance.delete(API_PATHS.CONVERSATIONS.DELETE(id));
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (conversationId === id) {
        handleNewChat();
      }
    } catch {
      // Keep UI state if delete fails
    }
  };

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

      if (!conversationId && response.data.conversationId) {
        setConversationId(response.data.conversationId);
      }
      fetchConversations();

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

  const handleLogout = () => {
    clearUser();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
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
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl md:hidden cursor-pointer"
              title="Open chats"
            >
              <Menu size={20} />
            </button>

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
            {isLoadingChat ? (
              <p className="text-center text-sm text-slate-400 py-8">
                Loading conversation...
              </p>
            ) : (
              messages.map((msg, index) => (
                <ChatBubble key={msg._id || index} message={msg} />
              ))
            )}

            {/* Typing / Loading Indicator */}
            {isSending && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-primary shrink-0 border border-violet-200">
                  <Bot size={16} />
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Area */}
        <footer className="p-5 bg-white border-t border-slate-100">
          {messages.length < 3 && !isLoadingChat && (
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
                ref={inputRef}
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
    </div>
  );
};

export default Chat;
