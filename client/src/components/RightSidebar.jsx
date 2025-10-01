import React, {useState, useContext, useEffect } from 'react'
import assets from '../assets/assets'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext';

const RightSidebar = () => {
  const {selectedUser, messages} = useContext(ChatContext)
  const {logout, onlineUsers} = useContext(AuthContext)

  const [msgImages, setMsgImages] = useState([])
  const [selectedImage, setSelectedImage] = useState(null)

  useEffect(() => {
    setMsgImages(
      messages.filter(msg => msg.image).map(msg => msg.image)
    )
  }, [messages])

  const handleImageClick = (url) => {
    setSelectedImage(url)
  }

  const closeImageModal = () => {
    setSelectedImage(null)
  }

  const handleDownload = (url) => {
    const link = document.createElement('a')
    link.href = url
    link.download = `chat-image-${Date.now()}.jpg`
    link.click()
  }

  return selectedUser && (
    <div className={`bg-gradient-to-b from-gray-900/80 to-purple-900/60 backdrop-blur-lg text-white w-full relative overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent ${selectedUser ? "max-md:hidden" : ""}`}>


      <div className="pt-12 flex flex-col items-center gap-4 text-center px-6">
        <div className="relative">
          <img 
            src={selectedUser?.profilePic || assets.avatar_icon} 
            alt={selectedUser.fullName} 
            className="w-24 h-24 rounded-full border-4 border-purple-500/50 shadow-2xl"
          />
          <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-3 border-gray-900 ${
            onlineUsers.includes(selectedUser._id) ? 'bg-green-500' : 'bg-gray-500'
          }`}></div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-violet-300 bg-clip-text text-transparent flex items-center justify-center gap-2">
            {selectedUser.fullName}
            {onlineUsers.includes(selectedUser._id) && (
              <span className="text-xs font-normal text-green-400 bg-green-500/20 px-2 py-1 rounded-full">
                Online
              </span>
            )}
          </h1>
          
          {selectedUser.bio && (
            <p className="text-gray-300 text-sm leading-relaxed max-w-md bg-black/20 rounded-lg p-3 border border-purple-500/20">
              {selectedUser.bio}
            </p>
          )}
          
          <div className="flex items-center justify-center gap-6 text-xs text-gray-400 mt-3">
            <div className="text-center">
              <p className="text-white font-semibold text-lg">{messages.length}</p>
              <p>Messages</p>
            </div>
            <div className="w-px h-6 bg-purple-500/30"></div>
            <div className="text-center">
              <p className="text-white font-semibold text-lg">{msgImages.length}</p>
              <p>Media</p>
            </div>
          </div>
        </div>
      </div>

      <hr className="border-purple-500/30 my-6 mx-6" />
      

      <div className="px-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            Shared Media
            <span className="text-purple-300 text-sm bg-purple-500/20 px-2 py-1 rounded-full">
              {msgImages.length}
            </span>
          </h3>
        </div>
        
        {msgImages.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent">
            {msgImages.map((url, index) => (
              <div 
                key={index} 
                onClick={() => handleImageClick(url)}
                className="group relative cursor-pointer transform transition-all duration-300 hover:scale-105 hover:z-10"
              >
                <img 
                  src={url} 
                  alt={`Shared media ${index + 1}`}
                  className="w-full h-20 object-cover rounded-lg border border-purple-500/30 shadow-lg transition-all duration-300 group-hover:border-purple-400"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 rounded-lg transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="text-white text-xs bg-black/50 rounded-full p-1">
                    👁️
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <div className="w-16 h-16 mx-auto mb-3 bg-purple-500/10 rounded-full flex items-center justify-center">
              <span className="text-2xl">📷</span>
            </div>
            <p className="text-sm">No media shared yet</p>
            <p className="text-xs mt-1">Images you share will appear here</p>
          </div>
        )}
      </div>

      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-full">
            <div className="absolute -top-16 right-0 flex gap-2">
              <button
                onClick={() => handleDownload(selectedImage)}
                className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full transition-all duration-200 shadow-lg"
              >
                <span className="text-sm">📥</span>
              </button>
              <button
                onClick={closeImageModal}
                className="bg-gray-600 hover:bg-gray-700 text-white p-3 rounded-full transition-all duration-200 shadow-lg"
              >
                <span className="text-sm">✕</span>
              </button>
            </div>
            <img 
              src={selectedImage} 
              alt="Preview" 
              className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain"
            />
          </div>
        </div>
      )}

      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full px-6">
        <button 
          onClick={logout} 
          className="w-full bg-gradient-to-r from-purple-600 to-violet-700 hover:from-purple-700 hover:to-violet-800 text-white font-medium py-3 px-6 rounded-xl cursor-pointer transition-all duration-300 shadow-lg hover:shadow-purple-500/25 hover:scale-105 flex items-center justify-center gap-2"
        >
          <span className="text-sm">🚪</span>
          Logout
        </button>
      </div>
    </div>
  )
}

export default RightSidebar