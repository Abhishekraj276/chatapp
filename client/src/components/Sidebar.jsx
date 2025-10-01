import React, { useContext, useEffect, useState } from "react";
import assets from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { ChatContext } from "../../context/ChatContext";

const Sidebar = () => {
  const {
    existingChats,
    selectedUser,
    setSelectedUser,
    unseenMessages,
    setUnseenMessages,
    searchUsers,
    searchResults,
    clearSearch,
    startNewChat,
    isSearching,
    getUsers,
  } = useContext(ChatContext);

  const { logout, onlineUsers } = useContext(AuthContext);

  const [input, setInput] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchUsers(input);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [input]);

  useEffect(() => {
    if (input === "") {
      clearSearch();
    }
  }, [input]);

  useEffect(() => {
    if (!isSearching) {
      getUsers();
    }
  }, [onlineUsers, isSearching]);

  const displayUsers = isSearching ? searchResults : existingChats;

  return (
    <div
      className={`bg-[#8185B2]/10 h-full p-5 rounded-r-xl overflow-y-scroll text-white ${
        selectedUser ? "max-md:hidden" : ""
      }`}
    >
      <div className="pb-5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-3 rounded-xl">
            <span className="text-xl">💬</span>
            <h1 className="text-xl font-bold text-white">ChatBox</h1>

          </div>
          <div className="relative py-2 group">
            <img
              src={assets.menu_icon}
              alt="menu"
              className="max-h-5 cursor-pointer"
            />
            <div className="absolute top-full right-0 z-20 w-32 p-5 rounded-md bg-[#282142] border border-gray-600 text-gray-100 hidden group-hover:block">
              <p
                onClick={() => navigate("/profile")}
                className="cursor-pointer text-sm"
              >
                Edit Profile
              </p>
              <hr className="my-2 border-t border-gray-500" />
              <p onClick={() => logout()} className="cursor-pointer text-sm">
                Logout
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#282142] rounded-full flex items-center gap-2 py-3 px-4 mt-5">
          <img src={assets.search_icon} alt="search" className="w-3" />
          <input
            onChange={(e) => setInput(e.target.value)}
            value={input}
            type="text"
            className="bg-transparent border-none outline-none text-white text-xs placeholder-[#c8c8c8] flex-1"
            placeholder={
              isSearching ? "Search users..." : "Search or start new chat"
            }
          />
          {input && (
            <button
              onClick={() => {
                setInput("");
                clearSearch();
              }}
              className="text-gray-400 hover:text-white text-sm"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col">
        {isSearching && input && (
          <div className="text-xs text-gray-400 mb-2 px-4">
            {searchResults.length > 0
              ? `Search results (${searchResults.length})`
              : `No users found for "${input}"`}
          </div>
        )}

        {!isSearching && existingChats.length > 0 && (
          <div className="text-xs text-gray-400 mb-2 px-4">
            Your chats ({existingChats.length})
          </div>
        )}

        {!isSearching && existingChats.length === 0 && input === "" && (
          <div className="text-center text-gray-400 mt-8 p-4">
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs mt-2">Search for users to start chatting</p>
          </div>
        )}

        {displayUsers.map((user, index) => (
          <div
            onClick={() => {
              if (isSearching) {
                startNewChat(user);
                setInput("");
              } else {
                setSelectedUser(user);
                setUnseenMessages((prev) => ({
                  ...prev,
                  [user._id]: 0,
                }));
              }
            }}
            key={user._id}
            className={`relative flex items-center gap-2 p-2 pl-4 rounded cursor-pointer max-sm:text-sm ${
              selectedUser?._id === user._id && "bg-[#282142]/50"
            } ${isSearching ? "hover:bg-[#282142]/30" : ""}`}
          >
            <img
              src={user?.profilePic || assets.avatar_icon}
              alt=""
              className="w-[35px] aspect-[1/1] rounded-full"
            />

            <div className="flex flex-col leading flex-1">
              <p className="font-medium">{user.fullName}</p>
              {!isSearching ? (
                onlineUsers.includes(user._id) ? (
                  <span className="text-green-400 text-xs">online</span>
                ) : (
                  <span className="text-neutral-400 text-xs">offline</span>
                )
              ) : (
                <span className="text-neutral-400 text-xs">{user.email}</span>
              )}
            </div>

            {!isSearching && unseenMessages[user._id] > 0 && (
              <div className="flex items-center justify-center min-w-5 h-5 rounded-full bg-violet-500 text-white text-xs">
                {unseenMessages[user._id]}
              </div>
            )}

            {isSearching && (
              <div className="text-xs text-violet-400 bg-violet-400/10 px-2 py-1 rounded">
                New chat
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
