import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";

interface Chat {
  _id: string;
  title: string;
  updatedAt: string;
}

export default function Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    fetchChats();
  }, [id]);

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChats(data);
      }
    } catch (err) {
      console.error("Failed to fetch chats", err);
    }
  };

  const handleNewChat = async () => {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const newChat = await res.json();
        setChats([newChat, ...chats]);
        navigate(`/chat/${newChat._id}`);
        setIsSidebarOpen(false);
      }
    } catch (err) {
      console.error("Failed to create chat", err);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chats/${chatId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setChats(chats.filter(c => c._id !== chatId));
        if (id === chatId) {
          navigate("/");
        }
      }
    } catch (err) {
      console.error("Failed to delete chat", err);
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden">
      <Sidebar 
        chats={chats} 
        currentChatId={id} 
        onNewChat={handleNewChat} 
        onDeleteChat={handleDeleteChat}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <ChatArea 
          chatId={id} 
          onChatUpdated={fetchChats}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onNavigateToChat={(newId) => navigate(`/chat/${newId}`)}
        />
      </div>
    </div>
  );
}
