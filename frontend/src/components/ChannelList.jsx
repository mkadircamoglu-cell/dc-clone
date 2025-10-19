import { useState } from 'react';
import { Hash, Plus, Settings, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { channelApi } from '../api';
import { useAuth } from '../context/AuthContext';

const ChannelList = ({ server, channels, selectedChannel, onSelectChannel, onChannelsUpdate }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const { user } = useAuth();

  const isOwner = server.owner._id === user._id || server.owner === user._id;

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    try {
      await channelApi.create(channelName, server._id);
      setChannelName('');
      setShowCreateModal(false);
      onChannelsUpdate();
    } catch (error) {
      alert('Kanal oluşturulamadı');
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(server.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-60 bg-discord-darker flex flex-col">
      <div className="h-12 px-4 flex items-center justify-between border-b border-discord-darkest shadow-md">
        <h2 className="text-white font-semibold truncate">{server.name}</h2>
        {isOwner && (
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-discord-lightGray hover:text-white"
          >
            <Settings size={18} />
          </button>
        )}
      </div>

      {showSettings && isOwner && (
        <div className="px-4 py-2 bg-discord-dark border-b border-discord-darkest">
          <button
            onClick={copyInviteCode}
            className="flex items-center gap-2 text-sm text-discord-lightGray hover:text-white w-full"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Kopyalandı!' : 'Davet Kodu Kopyala'}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        <div className="flex items-center justify-between px-2 mb-1">
          <span className="text-discord-lightGray text-xs font-semibold">KANALLAR</span>
          {isOwner && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-discord-lightGray hover:text-white"
            >
              <Plus size={16} />
            </button>
          )}
        </div>

        {channels.map((channel) => (
          <motion.button
            key={channel._id}
            whileHover={{ x: 2 }}
            onClick={() => onSelectChannel(channel)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${
              selectedChannel?._id === channel._id
                ? 'bg-discord-gray text-white'
                : 'text-discord-lightGray hover:bg-discord-darkest hover:text-white'
            }`}
          >
            <Hash size={18} />
            <span className="truncate">{channel.name}</span>
          </motion.button>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCreateModal(false)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-discord-darker rounded-lg p-6 w-96"
          >
            <h2 className="text-white text-2xl font-bold mb-4">Kanal Oluştur</h2>
            <form onSubmit={handleCreateChannel}>
              <input
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="Kanal Adı"
                className="w-full bg-discord-dark text-white px-4 py-2 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-discord-blue"
                required
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-discord-gray hover:bg-discord-dark text-white py-2 rounded"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-discord-blue hover:bg-discord-blueHover text-white py-2 rounded"
                >
                  Oluştur
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ChannelList;
