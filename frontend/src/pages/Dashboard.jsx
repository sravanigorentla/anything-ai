import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import api from '../services/api';

const Dashboard = () => {
    const [conversations, setConversations] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (currentChatId) {
            fetchMessages(currentChatId);
        } else {
            setMessages([]);
        }
    }, [currentChatId]);

    const fetchConversations = async () => {
        try {
            const { data } = await api.get('/chat/conversations');
            setConversations(data);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        }
    };

    const fetchMessages = async (id) => {
        try {
            const { data } = await api.get(`/chat/messages/${id}`);
            setMessages(data);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSend = async (content, files) => {
        setIsTyping(true);

        // UI Update for user message
        const tempUserMsg = {
            role: 'user',
            content,
            attachments: files.map(f => ({ name: f.name }))
        };
        setMessages(prev => [...prev, tempUserMsg]);

        const formData = new FormData();
        formData.append('content', content);
        if (currentChatId) {
            formData.append('conversationId', currentChatId);
        }
        files.forEach(file => {
            formData.append('files', file);
        });

        try {
            const { data } = await api.post('/chat/send', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (!currentChatId) {
                setCurrentChatId(data.userMessage.conversation);
                fetchConversations();
            }

            setMessages(prev => {
                const withoutTemp = prev.slice(0, -1);
                return [...withoutTemp, data.userMessage, data.aiMessage];
            });
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setIsTyping(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/chat/conversations/${id}`);
            setConversations(prev => prev.filter(c => c._id !== id));
            if (currentChatId === id) {
                setCurrentChatId(null);
                setMessages([]);
            }
        } catch (error) {
            console.error('Error deleting conversation:', error);
        }
    };

    const handleNewChat = () => {
        setCurrentChatId(null);
        setMessages([]);
    };

    const currentChatTitle = conversations.find(c => c._id === currentChatId)?.title;

    return (
        <div className="flex bg-background h-screen overflow-hidden text-foreground">
            <Sidebar
                conversations={conversations}
                currentId={currentChatId}
                onSelect={setCurrentChatId}
                onDelete={handleDelete}
                onNewChat={handleNewChat}
            />
            <ChatArea
                messages={messages}
                onSend={handleSend}
                isTyping={isTyping}
                currentTitle={currentChatTitle}
            />
        </div>
    );
};

export default Dashboard;
