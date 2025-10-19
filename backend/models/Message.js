import mongoose from 'mongoose';

/**
 * Mesaj Şeması
 * Her mesaj bir kanala ve kullanıcıya aittir
 * Metin veya resim içerebilir
 */
const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    trim: true,
    maxlength: [2000, 'Mesaj en fazla 2000 karakter olabilir']
  },
  imageUrl: {
    type: String,
    default: null
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// En az bir içerik türü olmalı (text veya image)
messageSchema.pre('save', function(next) {
  if (!this.content && !this.imageUrl) {
    next(new Error('Mesaj en az bir içerik (text veya resim) içermelidir'));
  }
  next();
});

const Message = mongoose.model('Message', messageSchema);

export default Message;
