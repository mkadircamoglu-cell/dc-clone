import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Yeni kullanıcı kaydı
 * @access  Public
 */
router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Kullanıcı adı 3-30 karakter olmalıdır'),
    body('password').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalıdır')
  ],
  async (req, res) => {
    // Validasyon hatalarını kontrol et
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    try {
      // Kullanıcı adı mevcut mu kontrol et
      const userExists = await User.findOne({ username });
      if (userExists) {
        return res.status(400).json({ message: 'Bu kullanıcı adı zaten kullanılıyor' });
      }

      // Yeni kullanıcı oluştur
      const user = await User.create({
        username,
        password
      });

      // Token oluştur ve kullanıcı bilgisiyle döndür
      res.status(201).json({
        _id: user._id,
        username: user.username,
        token: generateToken(user._id)
      });
    } catch (error) {
      res.status(500).json({ message: 'Sunucu hatası', error: error.message });
    }
  }
);

/**
 * @route   POST /api/auth/login
 * @desc    Kullanıcı girişi
 * @access  Public
 */
router.post(
  '/login',
  [
    body('username').notEmpty().withMessage('Kullanıcı adı gereklidir'),
    body('password').notEmpty().withMessage('Şifre gereklidir')
  ],
  async (req, res) => {
    // Validasyon hatalarını kontrol et
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    try {
      // Kullanıcıyı bul
      const user = await User.findOne({ username });

      // Kullanıcı var ve şifre doğru mu kontrol et
      if (user && (await user.comparePassword(password))) {
        res.json({
          _id: user._id,
          username: user.username,
          token: generateToken(user._id)
        });
      } else {
        res.status(401).json({ message: 'Geçersiz kullanıcı adı veya şifre' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Sunucu hatası', error: error.message });
    }
  }
);

export default router;
