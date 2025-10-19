import { useState } from 'react';
import { Plus, Hash, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { serverApi } from '../api';
import { useAuth } from '../context/AuthContext';

const ServerList = ({ servers, selectedServer, onSelectServer, onServersUpdate }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [serverName, setServerName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const { logout } = useAuth();

  const handleCreateServer = async (e) => {
    e.preventDefault();
    try {
      await serverApi.create(serverName);
      setServerName('');
      setShowCreateModal(false);
      onServersUpdate();
    } catch (error) {
      alert('Sunucu oluşturulamadı');
    }
  };

  const handleJoinServer = async (e) => {
    e.preventDefault();
    try {
      await serverApi.join(inviteCode);
      setInviteCode('');
      setShowJoinModal(false);
      onServersUpdate();
    } catch (error) {
      alert('Sunucuya katılınamadı');
    }
  };

  return (
    <div className="w-20 bg-discord-darkest flex flex-col items-center py-3 space-y-2">
      {servers.map((server) => (
        <motion.button
          key={server._id}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectServer(server)}
          className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all ${
            selectedServer?._id === server._id
              ? 'bg-discord-blue text-white'
              : 'bg-discord-gray hover:bg-discord-blue hover:rounded-2xl text-white'
          }`}
        >
          {server.name[0].toUpperCase()}
        </motion.button>
      ))}

      <div className="h-px w-8 bg-discord-gray my-2" />

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowCreateModal(true)}
        className="w-12 h-12 rounded-full bg-discord-gray hover:bg-discord-green hover:rounded-2xl flex items-center justify-center text-white transition-all"
        title="Sunucu Oluştur"
      >
        <Plus size={24} />
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowJoinModal(true)}
        className="w-12 h-12 rounded-full bg-discord-gray hover:bg-discord-blue hover:rounded-2xl flex items-center justify-center text-white transition-all"
        title="Sunucuya Katıl"
      >
        <Hash size={24} />
      </motion.button>

      <div className="flex-1" />

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={logout}
        className="w-12 h-12 rounded-full bg-discord-red hover:bg-red-600 flex items-center justify-center text-white transition-all"
        title="Çıkış Yap"
      >
        <LogOut size={20} />
      </motion.button>

      {/* Create Server Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCreateModal(false)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-discord-darker rounded-lg p-6 w-96"
          >
            <h2 className="text-white text-2xl font-bold mb-4">Sunucu Oluştur</h2>
            <form onSubmit={handleCreateServer}>
              <input
                type="text"
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                placeholder="Sunucu Adı"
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

      {/* Join Server Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowJoinModal(false)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-discord-darker rounded-lg p-6 w-96"
          >
            <h2 className="text-white text-2xl font-bold mb-4">Sunucuya Katıl</h2>
            <form onSubmit={handleJoinServer}>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Davet Kodu"
                className="w-full bg-discord-dark text-white px-4 py-2 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-discord-blue"
                required
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="flex-1 bg-discord-gray hover:bg-discord-dark text-white py-2 rounded"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-discord-blue hover:bg-discord-blueHover text-white py-2 rounded"
                >
                  Katıl
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ServerList;
