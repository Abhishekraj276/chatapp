import React, { useContext, useEffect, useRef, useState } from "react";
import assets from "../assets/assets";
import { formatMessageTime, formatDate } from "../lib/utils";
import { ChatContext } from "../../context/ChatContext";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";
import EmojiPicker from "emoji-picker-react";

const ChatContainer = () => {
  const {
    messages,
    selectedUser,
    setSelectedUser,
    sendMessage,
    getMessages,
  } = useContext(ChatContext);
  const { authUser, onlineUsers } = useContext(AuthContext);

  const scrollEnd = useRef();
  const fileInputRef = useRef();
  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() === "") return;
    await sendMessage({ text: input.trim() });
    setInput("");
    setShowEmojiPicker(false);
  };

  const handleSendImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    
   
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      await sendMessage({ image: reader.result });
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleEmojiClick = (emojiData) => {
    setInput(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    
 
    if (!isTyping) {
      setIsTyping(true);
    }
    

    if (typingTimeout) clearTimeout(typingTimeout);
    
   
    const timeout = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
    
    setTypingTimeout(timeout);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };


  const groupMessagesByDate = () => {
    const groups = {};
    messages.forEach((message) => {
      const date = new Date(message.createdAt).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    return groups;
  };

  useEffect(() => {
    if (selectedUser) {
      getMessages(selectedUser._id);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (scrollEnd.current && messages) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showEmojiPicker && !event.target.closest('.emoji-picker-container')) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  const messageGroups = groupMessagesByDate();

  return selectedUser ? (
    <div className="h-full overflow-hidden relative backdrop-blur-lg flex flex-col bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
 
      <div className="flex items-center justify-between py-4 px-6 bg-black/30 border-b border-purple-500/30 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={selectedUser.profilePic || assets.avatar_icon}
              alt={selectedUser.fullName}
              className="w-12 h-12 rounded-full border-2 border-purple-500 shadow-lg"
            />
            {onlineUsers.includes(selectedUser._id) && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-gray-900"></span>
            )}
          </div>
          <div className="flex flex-col">
            <p className="text-white font-semibold text-lg flex items-center gap-2">
              {selectedUser.fullName}
              {onlineUsers.includes(selectedUser._id) ? (
                <span className="text-xs text-green-400 font-normal">Online</span>
              ) : (
                <span className="text-xs text-gray-400 font-normal">Offline</span>
              )}
            </p>
            {isTyping && (
              <p className="text-xs text-purple-300 animate-pulse">typing...</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectedUser(null)}
            className="md:hidden p-2 hover:bg-white/10 rounded-full transition-all duration-200"
          >
            <img src={assets.arrow_icon} alt="back" className="w-6" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-full transition-all duration-200">
            <img src={assets.help_icon} alt="more options" className="w-6 opacity-80" />
          </button>
        </div>
      </div>

    
      <div className="flex-1 flex flex-col overflow-y-auto p-4 pb-24 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent">
        {Object.entries(messageGroups).map(([date, dateMessages]) => (
          <div key={date} className="flex flex-col">
        
            <div className="flex justify-center my-6">
              <span className="bg-black/30 text-gray-300 text-xs px-3 py-1 rounded-full border border-purple-500/30">
                {formatDate(date)}
              </span>
            </div>
            
            {dateMessages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-end gap-3 mb-4 group ${
                  msg.senderId === authUser._id ? "justify-end" : "justify-start"
                }`}
              >
         
                {msg.senderId !== authUser._id && (
                  <div className="flex flex-col items-center min-w-[40px]">
                    <img
                      src={selectedUser?.profilePic || assets.avatar_icon}
                      alt="avatar"
                      className="w-8 h-8 rounded-full border border-gray-600"
                    />
                  </div>
                )}

             
                <div className={`flex flex-col max-w-[70%] ${
                  msg.senderId === authUser._id ? "items-end" : "items-start"
                }`}>
                  {msg.image ? (
                    <div className="relative group/image">
                      <img
                        src={msg.image}
                        alt="message"
                        className="max-w-[280px] rounded-2xl border border-gray-700 shadow-lg cursor-pointer transition-transform duration-200 hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className={`relative px-4 py-3 rounded-3xl shadow-lg ${
                      msg.senderId === authUser._id
                        ? "bg-gradient-to-br from-purple-600 to-violet-600 text-white rounded-br-md"
                        : "bg-gray-800/60 text-white rounded-bl-md border border-gray-700/50"
                    }`}>
                      <p className="text-sm leading-relaxed break-words">{msg.text}</p>
                   
                      {msg.senderId === authUser._id && (
                        <div className="absolute -bottom-5 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            {formatMessageTime(msg.createdAt)}
                            <span className="text-blue-400">✓✓</span>
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  
         
                  {msg.senderId !== authUser._id && (
                    <span className="text-xs text-gray-400 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  )}
                </div>

            
                {msg.senderId === authUser._id && (
                  <div className="flex flex-col items-center min-w-[40px]">
                    <img
                      src={authUser?.profilePic || assets.avatar_icon}
                      alt="avatar"
                      className="w-8 h-8 rounded-full border border-purple-500"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
        <div ref={scrollEnd}></div>
      </div>

     
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
        <form
          onSubmit={handleSendMessage}
          className="flex items-end gap-3"
        >
    
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-white/10 rounded-full transition-all duration-200"
            >
              <img src={assets.gallery_icon} alt="gallery" className="w-6 opacity-80" />
            </button>
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 hover:bg-white/10 rounded-full transition-all duration-200 emoji-picker-container"
            >
              <span className="text-xl">😊</span>
            </button>
          </div>

          <div className="flex-1 relative">
          <input
            onChange={(e) => setInput(e.target.value)}
            value={input}
            type="text"
            placeholder="Send a message"
            className="w-full text-sm p-4 pr-12 border-none rounded-2xl outline-none text-white placeholder-gray-400 bg-gray-800/60 border border-gray-700/50 resize-none scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent"
          />
            {showEmojiPicker && (
              <div className="absolute bottom-full mb-2 left-0 z-10 emoji-picker-container">
                <EmojiPicker 
                  onEmojiClick={handleEmojiClick}
                  width={300}
                  height={400}
                  searchDisabled={true}
                  skinTonesDisabled={true}
                  previewConfig={{
                    showPreview: false
                  }}
                />
              </div>
            )}
          </div>

    
          <button 
            type="submit"
            disabled={!input.trim()}
            className={`p-3 rounded-full transition-all duration-200 ${
              input.trim() 
                ? 'bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 shadow-lg' 
                : 'bg-gray-600 cursor-not-allowed'
            }`}
          >
            <img src={assets.send_button} alt="send" className="w-6 filter  invert" />
          </button>
        </form>

     
        <input
          ref={fileInputRef}
          onChange={handleSendImage}
          type="file"
          accept="image/png, image/jpeg, image/gif, image/webp"
          hidden
        />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center gap-6 text-gray-500 bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 max-md:hidden h-full">
      <div className="relative">
        <img src={assets.logo_icon} alt="logo" className="max-w-20 animate-bounce" />
        <div className="absolute -inset-4 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
      </div>
      <div className="text-center space-y-2">
        <p className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
          Chat anytime and anywhere
        </p>
        <p className="text-gray-400 text-sm max-w-md">
          Start a conversation by selecting a contact from your list. 
          Send messages, share images, and stay connected with your friends.
        </p>
      </div>
      <div className="flex gap-4 mt-4">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          Online Contacts
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          Group Chats
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;