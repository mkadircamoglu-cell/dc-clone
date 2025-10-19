import express from 'express';
import { body, validationResult } from 'express-validator';
import Channel from '../models/Channel.js';
import Server from '../models/Server.js';
import Message from '../models/Message.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/channels
 * @desc    Yeni kanal oluştur (sadece server owner)
 * @access  Private
 */
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Kanal adı gereklidir'),
    body('serverId').notEmpty().withMessage('Sunucu ID gereklidir')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const server = await Server.findById(req.body.serverId);

      if (!server) {
        return res.status(404).json({ message: 'Sunucu bulunamadı' });
      }

      // Sadece owner kanal oluşturabilir
      if (server.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Bu işlem için yetkiniz yok' });
      }

      const channel = await Channel.create({
        name: req.body.name,
        server: req.body.serverId
      });

      res.status(201).json(channel);
    } catch (error) {
      res.status(500).json({ message: 'Sunucu hatası', error: error.message });
    }
  }
);

/**
 * @route   GET /api/channels/server/:serverId
 * @desc    Belirli bir sunucunun tüm kanallarını getir
 * @access  Private
 */
router.get('/server/:serverId', protect, async (req, res) => {
  try {
    const server = await Server.findById(req.params.serverId);

    if (!server) {
      return res.status(404).json({ message: 'Sunucu bulunamadı' });
    }

    // Kullanıcı üye mi kontrol et
    if (!server.members.includes(req.user._id)) {
      return res.status(403).json({ message: 'Bu sunucuya erişim yetkiniz yok' });
    }

    const channels = await Channel.find({ server: req.params.serverId });
    res.json(channels);
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   DELETE /api/channels/:id
 * @desc    Kanalı sil (sadece server owner)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel) {
      return res.status(404).json({ message: 'Kanal bulunamadı' });
    }

    const server = await Server.findById(channel.server);

    // Sadece owner silebilir
    if (server.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bu işlem için yetkiniz yok' });
    }

    // İlgili mesajları sil
    await Message.deleteMany({ channel: channel._id });

    // Kanalı sil
    await Channel.findByIdAndDelete(req.params.id);

    res.json({ message: 'Kanal başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

export default router;
