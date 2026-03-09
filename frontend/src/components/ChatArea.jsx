import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, MicOff, Loader2, Bot, User, Trash2, X, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';

const ChatArea = ({ messages, onSend, isTyping, currentTitle }) => {
    const [input, setInput] = useState('');
    const [files, setFiles] = useState([]);
    const [isRecording, setIsRecording] = useState(false);
    const scrollRef = useRef();
    const fileInputRef = useRef();

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleSend = () => {
        if (input.trim() || files.length > 0) {
            onSend(input, files);
            setInput('');
            setFiles([]);
        }
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles([...files, ...selectedFiles]);
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    // Voice Input Logic
    const startRecording = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.onstart = () => setIsRecording(true);
        recognition.onend = () => setIsRecording(false);
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + ' ' + transcript);
        };
        recognition.start();
    };

    return (
        <main className="flex-1 flex flex-col h-screen relative bg-background">
            {/* Header */}
            <header className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50 bg-background/80 backdrop-blur-md z-10">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg">
                        <Bot size={20} className="text-primary" />
                    </div>
                    <h2 className="font-semibold text-slate-200 truncate max-w-xs">{currentTitle || 'New Chat'}</h2>
                </div>
                <div className="flex items-center gap-4">
                    {/* Settings or other icons can go here */}
                    <button className="text-slate-400 hover:text-white transition-colors">
                        <Download size={20} />
                    </button>
                </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-8 space-y-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    {messages.length === 0 && !isTyping && (
                        <div className="h-full flex flex-col items-center justify-center text-center pt-20">
                            <div className="bg-slate-800/50 p-6 rounded-3xl mb-6">
                                <Bot size={48} className="text-primary mx-auto mb-4" />
                                <h3 className="text-2xl font-bold mb-2">How can I help you today?</h3>
                                <p className="text-slate-400 max-w-sm">AnythingAI can assist you with coding, writing, learning, and much more.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                                {['Summarize a PDF', 'Write a React hook', 'Help me study', 'Explain quantum physics'].map(text => (
                                    <button
                                        key={text}
                                        onClick={() => setInput(text)}
                                        className="p-4 bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 rounded-2xl text-sm font-medium transition-all text-left"
                                    >
                                        {text}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-slate-700'
                                }`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`max-w-[80%] p-4 ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'
                                }`}>
                                <div className="prose prose-invert prose-sm max-w-none">
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                                {msg.attachments?.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                                        {msg.attachments.map((att, i) => (
                                            <div key={i} className="flex items-center gap-2 bg-black/20 px-2 py-1 rounded text-[10px] font-medium">
                                                <Paperclip size={12} />
                                                <span>{att.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}

                    {isTyping && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                                <Bot size={16} />
                            </div>
                            <div className="chat-bubble-ai p-4 flex gap-1">
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full typing-dot" />
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full typing-dot [animation-delay:0.2s]" />
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full typing-dot [animation-delay:0.4s]" />
                            </div>
                        </motion.div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="p-4 bg-background/80 backdrop-blur-md">
                <div className="max-w-4xl mx-auto glass rounded-2xl p-2 shadow-2xl border-slate-700/50">
                    {/* File Previews */}
                    {files.length > 0 && (
                        <div className="flex flex-wrap gap-2 p-2 mb-2 border-b border-slate-700/50">
                            {files.map((f, i) => (
                                <div key={i} className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl text-xs group">
                                    <Paperclip size={14} className="text-primary" />
                                    <span className="truncate max-w-[150px]">{f.name}</span>
                                    <button onClick={() => removeFile(i)} className="text-slate-500 hover:text-red-500">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fileInputRef.current.click()}
                            className="p-3 text-slate-400 hover:text-primary hover:bg-slate-800 rounded-xl transition-all"
                        >
                            <Paperclip size={22} />
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            multiple
                            onChange={handleFileChange}
                            accept=".pdf,.txt,.docx"
                        />

                        <textarea
                            rows="1"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Message AnythingAI..."
                            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-500 py-3 px-2 resize-none max-h-32 scrollbar-none"
                        />

                        <button
                            onClick={startRecording}
                            className={`p-3 rounded-xl transition-all ${isRecording ? 'bg-red-500/10 text-red-500 animate-pulse' : 'text-slate-400 hover:text-primary hover:bg-slate-800'
                                }`}
                        >
                            {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
                        </button>

                        <button
                            onClick={handleSend}
                            disabled={!input.trim() && files.length === 0}
                            className="p-3 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary shadow-lg shadow-primary/20 transition-all"
                        >
                            <Send size={22} />
                        </button>
                    </div>
                </div>
                <p className="text-[10px] text-center text-slate-500 mt-4 uppercase tracking-widest font-bold">
                    Developed by Sravani Gorentla
                </p>
            </div>
        </main>
    );
};

export default ChatArea;
