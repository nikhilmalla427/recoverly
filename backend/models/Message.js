const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    senderName: {
      type: String,
      trim: true,
      default: 'Anonymous User',
    },
    contactReply: {
      type: String,
      trim: true,
      maxlength: [160, 'Reply contact info is too long'],
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      minlength: [5, 'Message must be at least 5 characters'],
      maxlength: [1500, 'Message cannot exceed 1500 characters'],
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

messageSchema.index({ recipientId: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
