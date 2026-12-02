import { Plus, MessageSquare, Trash2, X } from 'lucide-react';
import type { Conversation } from '../types/chat';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
}

const Sidebar = ({
  conversations,
  activeId,
  isOpen,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteChat,
}: SidebarProps) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-30 w-72 bg-slate-50 border-r border-slate-200 flex flex-col transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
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
            className="p-2 text-slate-500 hover:text-slate-800 md:hidden cursor-pointer"
            title="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">
            Recent Chats
          </p>

          {conversations.length === 0 ? (
            <p className="text-xs text-slate-400 px-3 py-4">
              No past conversations yet.
            </p>
          ) : (
            conversations.map((conv) => {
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
                      ? 'bg-violet-100 text-primary font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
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
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity cursor-pointer"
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
