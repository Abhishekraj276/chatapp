import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [existingChats, setExistingChats] = useState([]); // Renamed from 'users'
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMessages, setUnseenMessages] = useState({});
  const [isSearching, setIsSearching] = useState(false); // Add this state

  const { socket, axios } = useContext(AuthContext);

  const searchUsers = async (query) => {
    try {
      if (!query || query.trim() === '') {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      const { data } = await axios.get(`/api/auth/search?query=${encodeURIComponent(query)}`);
      if (data.success) {
        setSearchResults(data.users);
      }
    } catch (error) {
      toast.error(error.message);
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchResults([]);
    setIsSearching(false);
  };

  const startNewChat = (user) => {
    setSelectedUser(user);
    setSearchResults([]);
    setIsSearching(false);
    getMessages(user._id);
  };

  // Rename this function to be more descriptive
  const getExistingChats = async () => {
    try {
      const { data } = await axios.get("/api/messages/users");
      if (data.success) {
        setExistingChats(data.users);
        setUnseenMessages(data.unseenMessages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getMessages = async (userId) => {
    try {
      const { data } = await axios.get(`/api/messages/${userId}`);
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const sendMessage = async (messageData) => {
    try {
      const { data } = await axios.post(
        `/api/messages/send/${selectedUser._id}`,
        messageData
      );
      if (data.success) {
        setMessages((prevMessages) => [...prevMessages, data.newMessage]);
        // Refresh existing chats when sending a new message
        if (!existingChats.some(chat => chat._id === selectedUser._id)) {
          getExistingChats();
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const subscribeToMessages = async () => {
    if (!socket) return;

    socket.on("newMessage", (newMessage) => {
      if (selectedUser && newMessage.senderId === selectedUser._id) {
        newMessage.seen = true;
        setMessages((prevMessages) => [...prevMessages, newMessage]);
        axios.put(`/api/messages/mark/${newMessage._id}`);
      } else {
        setUnseenMessages((prevUnseenMessages) => ({
          ...prevUnseenMessages,
          [newMessage.senderId]: prevUnseenMessages[newMessage.senderId]
            ? prevUnseenMessages[newMessage.senderId] + 1
            : 1,
        }));
        // Refresh existing chats to show new conversation
        getExistingChats();
      }
    });
  };

  const unsubscribeFromMessages = () => {
    if (socket) socket.off("newMessage");
  };

  useEffect(() => {
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [socket, selectedUser]);

  const value = {
    messages,
    existingChats, // Changed from 'users'
    selectedUser,
    searchResults,
    isSearching, // Add this
    getUsers: getExistingChats, // Keep alias for compatibility
    getMessages,
    sendMessage,
    searchUsers,
    clearSearch,
    startNewChat,
    setSelectedUser,
    unseenMessages,
    setUnseenMessages,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
