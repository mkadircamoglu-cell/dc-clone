import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * JWT token doğrulama middleware
 * Token'ı kontrol eder ve kullanıcıyı request'e ekler
 */
export const protect = async (req, res, next) => {
  let token;

  // Token'ı header'dan al
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Token yoksa hata döndür
  if (!token) {
    return res.status(401).json({ message: 'Yetkilendirme gerekli' });
  }

  try {
    // Token'ı doğrula
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Kullanıcıyı bul ve request'e ekle
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ message: 'Kullanıcı bulunamadı' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Geçersiz token' });
  }
};
