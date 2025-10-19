import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { serverApi, channelApi } from '../api';
import ServerList from '../components/ServerList';
import ChannelList from '../components/ChannelList';
import ChatArea from '../components/ChatArea';
import { motion } from 'framer-motion';

/**
 * Home Page Component
 * Ana sayfa - sunucu, kanal ve mesajlaşma alanı
 */
const Home = () => {
  const { user } = useAuth();
  const [servers, setServers] = useState([]);
  const [selectedServer, setSelectedServer] = useState(null);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sunucuları yükle
  useEffect(() => {
    loadServers();
  }, []);

  // Seçili sunucunun kanallarını yükle
  useEffect(() => {
    if (selectedServer) {
      loadChannels(selectedServer._id);
    } else {
      setChannels([]);
      setSelectedChannel(null);
    }
  }, [selectedServer]);

  const loadServers = async () => {
    try {
      const response = await serverApi.getAll();
      setServers(response.data);
      if (response.data.length > 0) {
        setSelectedServer(response.data[0]);
      }
    } catch (error) {
      console.error('Sunucular yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChannels = async (serverId) => {
    try {
      const response = await channelApi.getByServer(serverId);
      setChannels(response.data);
      if (response.data.length > 0) {
        setSelectedChannel(response.data[0]);
      } else {
        setSelectedChannel(null);
      }
    } catch (error) {
      console.error('Kanallar yüklenemedi:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-discord-darkest flex items-center justify-center">
        <div className="text-white text-xl">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-discord-darkest">
      {/* Sunucu Listesi */}
      <ServerList
        servers={servers}
        selectedServer={selectedServer}
        onSelectServer={setSelectedServer}
        onServersUpdate={loadServers}
      />

      {/* Kanal Listesi */}
      {selectedServer && (
        <ChannelList
          server={selectedServer}
          channels={channels}
          selectedChannel={selectedChannel}
          onSelectChannel={setSelectedChannel}
          onChannelsUpdate={() => loadChannels(selectedServer._id)}
        />
      )}

      {/* Mesajlaşma Alanı */}
      {selectedChannel ? (
        <ChatArea
          channel={selectedChannel}
          server={selectedServer}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <p className="text-discord-lightGray text-lg">
              {servers.length === 0
                ? 'Henüz hiç sunucunuz yok. Yeni bir sunucu oluşturun!'
                : 'Bir kanal seçin veya yeni bir kanal oluşturun'}
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Home;
