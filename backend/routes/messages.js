import express from 'express';
import Message from '../models/Message.js';
import Channel from '../models/Channel.js';
import Server from '../models/Server.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();

/**
 * @route   GET /api/messages/channel/:channelId
 * @desc    Belirli bir kanaldaki tüm mesajları getir
 * @access  Private
 */
router.get('/channel/:channelId', protect, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.channelId);

    if (!channel) {
      return res.status(404).json({ message: 'Kanal bulunamadı' });
    }

    // Kullanıcının sunucuya erişimi var mı kontrol et
    const server = await Server.findById(channel.server);
    if (!server.members.includes(req.user._id)) {
      return res.status(403).json({ message: 'Bu kanala erişim yetkiniz yok' });
    }

    const messages = await Message.find({ channel: req.params.channelId })
      .populate('author', 'username')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   POST /api/messages
 * @desc    Yeni mesaj gönder (metin veya resim)
 * @access  Private
 */
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    console.log('📨 Mesaj isteği alındı');
    console.log('Body:', req.body);
    console.log('File:', req.file ? { name: req.file.originalname, size: req.file.size } : 'Yok');
    
    const { content, channelId } = req.body;

    // En az bir içerik kontrolü
    if (!content && !req.file) {
      console.log('❌ Hata: İçerik veya resim yok');
      return res.status(400).json({ message: 'Mesaj içeriği veya resim gereklidir' });
    }

    const channel = await Channel.findById(channelId);
    if (!channel) {
      console.log('❌ Hata: Kanal bulunamadı');
      return res.status(404).json({ message: 'Kanal bulunamadı' });
    }

    // Kullanıcının sunucuya erişimi var mı kontrol et
    const server = await Server.findById(channel.server);
    if (!server.members.includes(req.user._id)) {
      console.log('❌ Hata: Yetki yok');
      return res.status(403).json({ message: 'Bu kanala mesaj gönderme yetkiniz yok' });
    }

    let imageUrl = null;

    // Eğer resim varsa Cloudinary'ye yükle
    if (req.file) {
      console.log('💾 Cloudinary\'ye yükleniyor...');
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      
      const result = await cloudinary.uploader.upload(dataURI, {
        folder: 'discord-clone/messages',
        resource_type: 'auto'
      });

      imageUrl = result.secure_url;
      console.log('✅ Cloudinary yükleme başarılı:', imageUrl);
    }

    // Mesaj oluştur
    console.log('📝 Mesaj oluşturuluyor...');
    const message = await Message.create({
      content: content || null,
      imageUrl,
      author: req.user._id,
      channel: channelId
    });

    // Populate edilmiş mesajı döndür
    const populatedMessage = await Message.findById(message._id)
      .populate('author', 'username');

    console.log('✅ Mesaj başarıyla gönderildi');
    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('❌ HATA:', error);
    console.error('Hata detayı:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   DELETE /api/messages/:id
 * @desc    Mesajı sil (sadece mesaj sahibi veya server owner)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Mesaj bulunamadı' });
    }

    const channel = await Channel.findById(message.channel);
    const server = await Server.findById(channel.server);

    // Mesaj sahibi veya server owner kontrolü
    const isOwner = message.author.toString() === req.user._id.toString();
    const isServerOwner = server.owner.toString() === req.user._id.toString();

    if (!isOwner && !isServerOwner) {
      return res.status(403).json({ message: 'Bu mesajı silme yetkiniz yok' });
    }

    await Message.findByIdAndDelete(req.params.id);

    res.json({ message: 'Mesaj başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

export default router;
