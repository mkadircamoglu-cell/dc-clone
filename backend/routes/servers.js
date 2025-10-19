import express from 'express';
import { body, validationResult } from 'express-validator';
import { v4 as uuidv4 } from 'uuid';
import Server from '../models/Server.js';
import Channel from '../models/Channel.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/servers
 * @desc    Yeni sunucu oluştur
 * @access  Private
 */
router.post(
  '/',
  protect,
  [body('name').trim().notEmpty().withMessage('Sunucu adı gereklidir')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const server = await Server.create({
        name: req.body.name,
        owner: req.user._id,
        inviteCode: uuidv4()
      });

      // Varsayılan "genel" kanalı oluştur
      await Channel.create({
        name: 'genel',
        server: server._id
      });

      res.status(201).json(server);
    } catch (error) {
      res.status(500).json({ message: 'Sunucu hatası', error: error.message });
    }
  }
);

/**
 * @route   GET /api/servers
 * @desc    Kullanıcının üye olduğu tüm sunucuları getir
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const servers = await Server.find({ members: req.user._id })
      .populate('owner', 'username')
      .populate('members', 'username');
    res.json(servers);
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   GET /api/servers/:id
 * @desc    Belirli bir sunucuyu getir
 * @access  Private
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const server = await Server.findById(req.params.id)
      .populate('owner', 'username')
      .populate('members', 'username');

    if (!server) {
      return res.status(404).json({ message: 'Sunucu bulunamadı' });
    }

    // Kullanıcı üye mi kontrol et
    if (!server.members.some(member => member._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Bu sunucuya erişim yetkiniz yok' });
    }

    res.json(server);
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   POST /api/servers/join/:inviteCode
 * @desc    Davet koduyla sunucuya katıl
 * @access  Private
 */
router.post('/join/:inviteCode', protect, async (req, res) => {
  try {
    const server = await Server.findOne({ inviteCode: req.params.inviteCode });

    if (!server) {
      return res.status(404).json({ message: 'Geçersiz davet kodu' });
    }

    // Kullanıcı zaten üye mi kontrol et
    if (server.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'Zaten bu sunucunun üyesisiniz' });
    }

    // Kullanıcıyı sunucuya ekle
    server.members.push(req.user._id);
    await server.save();

    res.json({ message: 'Sunucuya başarıyla katıldınız', server });
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   DELETE /api/servers/:id
 * @desc    Sunucuyu sil (sadece owner)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const server = await Server.findById(req.params.id);

    if (!server) {
      return res.status(404).json({ message: 'Sunucu bulunamadı' });
    }

    // Sadece owner silebilir
    if (server.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bu işlem için yetkiniz yok' });
    }

    // İlgili kanalları sil
    await Channel.deleteMany({ server: server._id });

    // Sunucuyu sil
    await Server.findByIdAndDelete(req.params.id);

    res.json({ message: 'Sunucu başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

/**
 * @route   DELETE /api/servers/:id/members/:userId
 * @desc    Kullanıcıyı sunucudan at (sadece owner)
 * @access  Private
 */
router.delete('/:id/members/:userId', protect, async (req, res) => {
  try {
    const server = await Server.findById(req.params.id);

    if (!server) {
      return res.status(404).json({ message: 'Sunucu bulunamadı' });
    }

    // Sadece owner atabilir
    if (server.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bu işlem için yetkiniz yok' });
    }

    // Owner kendini atamaz
    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Kendinizi sunucudan atamazsınız' });
    }

    // Kullanıcıyı üye listesinden çıkar
    server.members = server.members.filter(
      member => member.toString() !== req.params.userId
    );
    await server.save();

    res.json({ message: 'Kullanıcı başarıyla atıldı' });
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası', error: error.message });
  }
});

export default router;
