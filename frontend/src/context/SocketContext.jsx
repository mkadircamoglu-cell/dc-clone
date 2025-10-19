import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const BACKEND_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const SocketContext = createContext();

/**
 * Socket Context Provider
 * Socket.io bağlantısını ve gerçek zamanlı iletişimi yönetir
 */
export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      // Socket.io bağlantısı kur
      const newSocket = io(BACKEND_URL, {
        auth: { token }
      });

      setSocket(newSocket);

      // Bağlantı kurulduğunda
      newSocket.on('connect', () => {
        console.log('Socket.io bağlantısı kuruldu');
      });

      // Bağlantı kesildiğinde
      newSocket.on('disconnect', () => {
        console.log('Socket.io bağlantısı kesildi');
      });

      // Cleanup
      return () => {
        newSocket.close();
      };
    } else {
      // Token yoksa bağlantıyı kapat
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [token]);

  const value = {
    socket
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

/**
 * Socket context hook
 */
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};
