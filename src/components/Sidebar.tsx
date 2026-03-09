import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { MessageSquare, Plus, Trash2, LogOut, X, Settings, Bot } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";

interface Chat {
  _id: string;
  title: string;
  updatedAt: string;
}

interface SidebarProps {
  chats: Chat[];
  currentChatId?: string;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ chats, currentChatId, onNewChat, onDeleteChat, isOpen, setIsOpen }: SidebarProps) {
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={clsx(
        "fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-semibold text-lg" onClick={() => setIsOpen(false)}>
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            AnythingAI
          </Link>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-3 pb-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin px-3 space-y-1">
          {chats.length === 0 ? (
            <div className="text-center text-gray-500 text-sm mt-10">
              No chats yet
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat._id}
                className={clsx(
                  "group flex items-center justify-between px-3 py-3 rounded-lg transition-colors cursor-pointer",
                  currentChatId === chat._id ? "bg-gray-800 text-white" : "text-gray-300 hover:bg-gray-800/50 hover:text-white"
                )}
              >
                <Link 
                  to={`/chat/${chat._id}`} 
                  className="flex-1 flex items-center gap-3 truncate"
                  onClick={() => setIsOpen(false)}
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <div className="truncate">
                    <div className="text-sm font-medium truncate">{chat.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {formatDistanceToNow(new Date(chat.updatedAt), { addSuffix: true })}
                    </div>
                  </div>
                </Link>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDeleteChat(chat._id);
                  }}
                  className="p-1.5 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-md hover:bg-gray-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 truncate">
              <div className="w-8 h-8 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-400 font-medium shrink-0">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="truncate">
                <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                <div className="text-xs text-gray-400 truncate">{user?.email}</div>
              </div>
            </div>
            <button className="text-gray-400 hover:text-white p-1">
              <Settings className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </div>
    </>
  );
}
