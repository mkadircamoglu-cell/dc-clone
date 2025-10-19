import jwt from 'jsonwebtoken';

/**
 * JWT token oluşturur
 * @param {string} id - Kullanıcı ID
 * @returns {string} JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d' // 30 gün geçerli
  });
};

export default generateToken;
