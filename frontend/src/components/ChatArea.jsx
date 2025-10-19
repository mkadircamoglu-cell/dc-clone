import { useState, useEffect, useRef } from 'react';
import { Send, Image, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { messageApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const ChatArea = ({ channel, server }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const { socket } = useSocket();

  const isOwner = server.owner._id === user._id || server.owner === user._id;

  useEffect(() => {
    if (channel) {
      loadMessages();
    }
  }, [channel]);

  useEffect(() => {
    if (socket && channel) {
      socket.emit('join-channel', channel._id);

      socket.on('new-message', (message) => {
        if (message.channel === channel._id) {
          setMessages((prev) => [...prev, message]);
        }
      });

      socket.on('message-deleted', (data) => {
        if (data.channel === channel._id) {
          setMessages((prev) => prev.filter((m) => m._id !== data.messageId));
        }
      });

      return () => {
        socket.emit('leave-channel', channel._id);
        socket.off('new-message');
        socket.off('message-deleted');
      };
    }
  }, [socket, channel]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const response = await messageApi.getByChannel(channel._id);
      setMessages(response.data);
    } catch (error) {
      console.error('Mesajlar yüklenemedi:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedImage) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', newMessage);
      formData.append('channelId', channel._id);
      if (selectedImage) {
        formData.append('image', selectedImage);
      }

      const response = await messageApi.send(formData);
      console.log('✅ Mesaj gönderildi:', response.data);
      
      // Socket ile mesajı yayınla
      if (socket) {
        socket.emit('send-message', { ...response.data, channel: channel._id });
      }

      setNewMessage('');
      setSelectedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('❌ Frontend Hata:', error);
      console.error('Hata detayı:', error.response?.data);
      console.error('Status:', error.response?.status);
      alert('Mesaj gönderilemedi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await messageApi.delete(messageId);
      if (socket) {
        socket.emit('delete-message', { messageId, channel: channel._id });
      }
    } catch (error) {
      alert('Mesaj silinemedi');
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-discord-darkest">
      <div className="h-12 px-4 flex items-center border-b border-discord-dark shadow-md">
        <Hash className="text-discord-lightGray mr-2" size={24} />
        <h3 className="text-white font-semibold">{channel.name}</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 group hover:bg-discord-dark/30 px-2 py-1 rounded"
            >
              <div className="w-10 h-10 rounded-full bg-discord-blue flex items-center justify-center text-white font-semibold flex-shrink-0">
                {message.author.username[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{message.author.username}</span>
                  <span className="text-discord-lightGray text-xs">
                    {new Date(message.createdAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                {message.content && (
                  <p className="text-discord-lightGray break-words">{message.content}</p>
                )}
                {message.imageUrl && (
                  <img
                    src={message.imageUrl}
                    alt="Message attachment"
                    className="mt-2 max-w-md rounded-lg"
                  />
                )}
              </div>
              {(message.author._id === user._id || isOwner) && (
                <button
                  onClick={() => handleDeleteMessage(message._id)}
                  className="opacity-0 group-hover:opacity-100 text-discord-red hover:text-red-500 text-sm transition-opacity"
                >
                  Sil
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2 text-discord-lightGray text-sm">
            <Image size={16} />
            <span>{selectedImage.name}</span>
            <button
              onClick={() => {
                setSelectedImage(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              className="text-discord-red hover:text-red-500"
            >
              ✕
            </button>
          </div>
        )}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-discord-gray hover:bg-discord-dark text-white rounded transition-colors"
          >
            <Image size={20} />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`#${channel.name} kanalına mesaj gönder`}
            className="flex-1 bg-discord-gray text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-discord-blue"
          />
          <button
            type="submit"
            disabled={loading || (!newMessage.trim() && !selectedImage)}
            className="px-6 py-2 bg-discord-blue hover:bg-discord-blueHover text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatArea;
