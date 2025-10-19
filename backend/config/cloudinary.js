import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

// Ensure dotenv is loaded
dotenv.config();

/**
 * Cloudinary yapılandırması
 */
const config = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
};

console.log('Cloudinary Config:', {
  cloud_name: config.cloud_name,
  api_key: config.api_key ? '***' + config.api_key.slice(-4) : 'MISSING',
  api_secret: config.api_secret ? '***' : 'MISSING'
});

cloudinary.config(config);

export default cloudinary;
