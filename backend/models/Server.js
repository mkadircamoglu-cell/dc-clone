import mongoose from 'mongoose';

/**
 * Sunucu Şeması
 * Her sunucu bir owner'a ait ve üyeleri içerir
 */
const serverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Sunucu adı gereklidir'],
    trim: true,
    maxlength: [50, 'Sunucu adı en fazla 50 karakter olabilir']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  inviteCode: {
    type: String,
    unique: true,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Owner otomatik olarak members'a eklenir
serverSchema.pre('save', function(next) {
  if (this.isNew && !this.members.includes(this.owner)) {
    this.members.push(this.owner);
  }
  next();
});

const Server = mongoose.model('Server', serverSchema);

export default Server;
