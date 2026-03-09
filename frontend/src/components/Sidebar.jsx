import { Plus, MessageSquare, Trash2, LogOut, User, Bot, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ conversations, currentId, onSelect, onDelete, onNewChat }) => {
    const { user, logout } = useAuth();

    return (
        <aside className="w-80 h-screen flex flex-col bg-accent border-r border-slate-800/50">
            <div className="p-4">
                <div className="flex items-center gap-3 mb-8 px-2">
                    <div className="bg-primary p-2 rounded-lg">
                        <Bot className="text-white" size={24} />
                    </div>
                    <h1 className="text-xl font-bold">AnythingAI</h1>
                </div>

                <button
                    onClick={onNewChat}
                    className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl py-3 px-4 transition-all border border-slate-700/50 group"
                >
                    <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                    <span className="font-medium">New Chat</span>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">History</h3>
                <AnimatePresence>
                    {conversations.map((chat) => (
                        <motion.div
                            key={chat._id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${currentId === chat._id ? 'bg-slate-800 border border-slate-700' : 'hover:bg-slate-800/50'
                                }`}
                            onClick={() => onSelect(chat._id)}
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <MessageSquare size={18} className={currentId === chat._id ? 'text-primary' : 'text-slate-400'} />
                                <span className="truncate text-sm font-medium">{chat.title}</span>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(chat._id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-all"
                            >
                                <Trash2 size={16} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div className="p-4 border-t border-slate-800/50 bg-accent/50">
                <div className="flex items-center gap-3 p-2 mb-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-semibold truncate">{user?.username}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <button onClick={logout} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-500 transition-all">
                        <LogOut size={18} />
                    </button>
                </div>

                <div className="text-center px-2">
                    <a
                        href="https://www.linkedin.com/in/sravani-gorentla-196925345/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-slate-500 hover:text-primary transition-colors font-medium flex items-center justify-center gap-1"
                    >
                        Developed by <span className="text-slate-400">Sravani Gorentla</span>
                    </a>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
