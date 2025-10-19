import mongoose from 'mongoose';

/**
 * Kanal (Oda) Şeması
 * Her kanal bir sunucuya aittir
 */
const channelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Kanal adı gereklidir'],
    trim: true,
    maxlength: [50, 'Kanal adı en fazla 50 karakter olabilir']
  },
  server: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Server',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Channel = mongoose.model('Channel', channelSchema);

export default Channel;
