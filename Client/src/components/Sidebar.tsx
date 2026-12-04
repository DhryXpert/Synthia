import { useState } from 'react';
import { Plus, MessageSquare, Trash2, X } from 'lucide-react';
import type { Conversation, ChatCategory } from '../types/chat';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
}

const CATEGORIES: ('All' | ChatCategory)[] = [
  'All',
  'General',
  'Casual',
  'Professional',
  'Creative',
  'Coding',
];

const Sidebar = ({
  conversations,
  activeId,
  isOpen,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteChat,
}: SidebarProps) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ChatCategory>('All');

  const filteredConversations =
    selectedCategory === 'All'
      ? conversations
      : conversations.filter((c) => c.category === selectedCategory);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-30 w-72 bg-slate-50 dark:bg-[#14141c] border-r border-slate-200 dark:border-[#252538] flex flex-col transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-[#252538] flex items-center justify-between gap-2">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white text-sm font-medium py-2.5 px-4 rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={18} />
            <span>New Chat</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 md:hidden cursor-pointer"
            title="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Category Filter */}
        <div className="px-3 pt-3 pb-1 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary text-white'
                  : 'bg-slate-200/60 dark:bg-[#252532] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#2e2e40]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">
            Recent Chats
          </p>

          {filteredConversations.length === 0 ? (
            <p className="text-xs text-slate-400 px-3 py-4">
              No conversations found.
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = conv._id === activeId;
              return (
                <div
                  key={conv._id}
                  onClick={() => {
                    onSelectChat(conv._id);
                    onClose();
                  }}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-violet-100 dark:bg-[#2a2040] text-primary font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1e1e2a]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare size={15} className="shrink-0" />
                    <span className="truncate">{conv.title}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(conv._id);
                    }}
                    className="opacity-100 md:opacity-0 md:group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity cursor-pointer"
                    title="Delete chat"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
