import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { Send, Paperclip, Mic, Bot, User, Menu, Loader2, FileText, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";
import { motion } from "framer-motion";

interface Attachment {
  filename: string;
  mimeType: string;
  data?: string;
}

interface Message {
  _id?: string;
  role: "user" | "model";
  content: string;
  attachments?: Attachment[];
  timestamp?: string;
}

interface ChatAreaProps {
  chatId?: string;
  onChatUpdated: () => void;
  toggleSidebar: () => void;
  onNavigateToChat?: (chatId: string) => void;
}

export default function ChatArea({ chatId, onChatUpdated, toggleSidebar, onNavigateToChat }: ChatAreaProps) {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (chatId) {
      fetchChat();
    } else {
      setMessages([]);
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, error]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setInput((prev) => prev + (prev ? " " : "") + text);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const fetchChat = async () => {
    try {
      const res = await fetch(`/api/chats/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Failed to fetch chat", err);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && files.length === 0) return;
    if (!chatId) {
      // Create new chat first
      try {
        const res = await fetch("/api/chats", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const newChat = await res.json();
          onChatUpdated();
          if (onNavigateToChat) {
            onNavigateToChat(newChat._id);
          }
          // We can't immediately navigate and send, so we'll just send to the new chat
          sendMessage(newChat._id);
        }
      } catch (err) {
        console.error("Failed to create chat", err);
      }
      return;
    }

    sendMessage(chatId);
  };

  const sendMessage = async (id: string) => {
    const messageContent = input;
    const currentFiles = [...files];
    
    setInput("");
    setFiles([]);
    setLoading(true);
    setError(null);

    // Optimistically add user message
    const tempMessage: Message = {
      _id: Date.now().toString(),
      role: "user",
      content: messageContent,
      attachments: currentFiles.map(f => ({ filename: f.name, mimeType: f.type }))
    };
    setMessages(prev => [...prev, tempMessage]);

    try {
      const formData = new FormData();
      formData.append("content", messageContent);
      currentFiles.forEach(file => {
        formData.append("files", file);
      });

      const res = await fetch(`/api/chats/${id}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        const updatedChat = await res.json();
        setMessages(updatedChat.messages);
        onChatUpdated();
      } else {
        const errorData = await res.json();
        console.error("Error from server:", errorData);
        setError(errorData.error || "Failed to send message");
        // Remove optimistic message on error
        setMessages(prev => prev.filter(m => m._id !== tempMessage._id));
      }
    } catch (err: any) {
      console.error("Failed to send message", err);
      setError(err.message || "Network error");
      setMessages(prev => prev.filter(m => m._id !== tempMessage._id));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-900">
      {/* Header */}
      <header className="h-14 border-b border-gray-800 flex items-center justify-between px-4 shrink-0 bg-gray-900/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <button onClick={toggleSidebar} className="md:hidden text-gray-400 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-white">AnythingAI</h1>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
              <Bot className="w-8 h-8 text-indigo-500" />
            </div>
            <h2 className="text-xl font-medium text-gray-300">How can I help you today?</h2>
            <p className="text-sm text-center max-w-md">
              Ask me anything, or upload a document (PDF, TXT, DOCX) and I'll analyze it for you.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              key={msg._id || idx}
              className={clsx(
                "flex gap-4 max-w-4xl mx-auto",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={clsx(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                msg.role === "user" ? "bg-indigo-600" : "bg-emerald-600"
              )}>
                {msg.role === "user" ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              
              <div className={clsx(
                "flex flex-col max-w-[80%]",
                msg.role === "user" ? "items-end" : "items-start"
              )}>
                <div className={clsx(
                  "px-4 py-3 rounded-2xl",
                  msg.role === "user" 
                    ? "bg-indigo-600 text-white rounded-tr-sm" 
                    : "bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700"
                )}>
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {msg.attachments?.map((att: Attachment, i: number) => (
                        <div key={i} className="flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded text-xs">
                          <FileText className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{att.filename}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-gray-900 prose-pre:border prose-pre:border-gray-700 text-sm sm:text-base">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
                <span className="text-xs text-gray-500 mt-1 px-1">
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                </span>
              </div>
            </motion.div>
          ))
        )}
        
        {loading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4 max-w-4xl mx-auto"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shrink-0 mt-1">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-gray-800 border border-gray-700 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
              <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
              <span className="text-gray-400 text-sm">Thinking...</span>
            </div>
          </motion.div>
        )}
        
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4 max-w-4xl mx-auto"
          >
            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shrink-0 mt-1">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-red-900/20 border border-red-800 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
              <span className="text-red-400 text-sm">{error}</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-900 border-t border-gray-800 shrink-0">
        <div className="max-w-4xl mx-auto">
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-300">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <span className="truncate max-w-[150px]">{file.name}</span>
                  <button onClick={() => removeFile(idx)} className="text-gray-500 hover:text-red-400 ml-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="relative flex items-end gap-2 bg-gray-800 border border-gray-700 rounded-2xl p-2 focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
              accept=".pdf,.txt,.docx"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-xl transition-colors shrink-0"
              title="Attach file"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message AnythingAI..."
              className="w-full max-h-32 min-h-[44px] bg-transparent border-0 focus:ring-0 resize-none py-2.5 px-2 text-white placeholder-gray-500 scrollbar-thin"
              rows={1}
              style={{ height: "auto" }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
              }}
            />
            
            <button 
              onClick={handleVoiceInput}
              className={clsx(
                "p-2 rounded-xl transition-colors shrink-0",
                isListening ? "text-red-400 bg-red-400/10" : "text-gray-400 hover:text-white hover:bg-gray-700"
              )}
              title="Voice input"
            >
              <Mic className={clsx("w-5 h-5", isListening && "animate-pulse")} />
            </button>
            
            <button
              onClick={handleSend}
              disabled={(!input.trim() && files.length === 0) || loading}
              className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          
          <div className="text-center mt-3 text-xs text-gray-500">
            Developed by <a href="https://www.linkedin.com/in/sravani-gorentla-196925345/" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Sravani Gorentla</a>
          </div>
        </div>
      </div>
    </div>
  );
}
