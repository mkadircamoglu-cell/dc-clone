import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import serverRoutes from './routes/servers.js';
import channelRoutes from './routes/channels.js';
import messageRoutes from './routes/messages.js';

// Environment variables
dotenv.config();

// Express app
const app = express();
const httpServer = createServer(app);

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api/messages', messageRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Socket.io bağlantı yönetimi
io.on('connection', (socket) => {
  console.log(`Kullanıcı bağlandı: ${socket.id}`);

  // Kullanıcı bir kanala katılır
  socket.on('join-channel', (channelId) => {
    socket.join(channelId);
    console.log(`Kullanıcı ${socket.id} kanala katıldı: ${channelId}`);
  });

  // Kullanıcı bir kanaldan ayrılır
  socket.on('leave-channel', (channelId) => {
    socket.leave(channelId);
    console.log(`Kullanıcı ${socket.id} kanaldan ayrıldı: ${channelId}`);
  });

  // Yeni mesaj
  socket.on('send-message', (data) => {
    // Mesajı aynı kanaldaki tüm kullanıcılara gönder
    io.to(data.channel).emit('new-message', data);
  });

  // Mesaj silme
  socket.on('delete-message', (data) => {
    io.to(data.channel).emit('message-deleted', data);
  });

  // Kullanıcı bağlantıyı kestiğinde
  socket.on('disconnect', () => {
    console.log(`Kullanıcı bağlantısı kesildi: ${socket.id}`);
  });
});

// Database bağlantısı ve server başlatma
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`Server ${PORT} portunda çalışıyor`);
  });
});

export { io };
