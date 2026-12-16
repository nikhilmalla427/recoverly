const mongoose = require('mongoose');

const ITEM_CATEGORIES = [
  'Electronics',
  'ID Cards & Documents',
  'Bags & Wallets',
  'Keys',
  'Jewelry & Watches',
  'Clothing & Accessories',
  'Books & Stationery',
  'Pets',
  'Other',
];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ITEM_CATEGORIES,
        message: 'Invalid category selected',
      },
    },
    type: {
      type: String,
      required: [true, 'Listing type (lost or found) is required'],
      enum: {
        values: ['lost', 'found'],
        message: 'Type must be either lost or found',
      },
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters'],
      maxlength: [160, 'Location cannot exceed 160 characters'],
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    contactInfo: {
      type: String,
      trim: true,
      maxlength: [160, 'Contact info cannot exceed 160 characters'],
      default: '',
    },
    contactPreference: {
      type: String,
      enum: ['in-app', 'email', 'phone', 'both'],
      default: 'in-app',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    identifyingHint: {
      type: String,
      trim: true,
      maxlength: [300, 'Identifying hint cannot exceed 300 characters'],
      default: '',
    },
    reward: {
      type: String,
      trim: true,
      maxlength: [60, 'Reward field is too long'],
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open',
      index: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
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

itemSchema.index({ type: 1, status: 1, category: 1, createdAt: -1 });
itemSchema.index({ title: 'text', description: 'text', location: 'text', tags: 'text' });

module.exports = mongoose.model('Item', itemSchema);
module.exports.ITEM_CATEGORIES = ITEM_CATEGORIES;
