const mongoose = require('mongoose');
const { ROOM_CATEGORIES } = require('../config/constants');

const IMAGE_URL_REGEX = /^(https?:\/\/.+|\/[a-zA-Z0-9_\-./]+)$/;

const roomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Room title is required'],
      trim: true,
      minlength: [3, 'Room title must be at least 3 characters'],
      maxlength: [120, 'Room title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      enum: {
        values: ROOM_CATEGORIES,
        message: 'Invalid room category',
      },
      default: 'Standard',
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
      trim: true,
      minlength: [10, 'Room description must be at least 10 characters'],
      maxlength: [2000, 'Room description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Nightly price is required'],
      min: [1, 'Price must be at least 1'],
      max: [100000, 'Price cannot exceed 100000'],
    },
    maxGuests: {
      type: Number,
      required: [true, 'Maximum guest capacity is required'],
      min: [1, 'Guest capacity must be at least 1'],
      max: [20, 'Guest capacity cannot exceed 20'],
      validate: {
        validator: Number.isInteger,
        message: 'Maximum guests must be a whole number',
      },
    },
    amenities: {
      type: [String],
      required: [true, 'At least one amenity is required'],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length > 0 && arr.length <= 25,
          message: 'Room must have between 1 and 25 amenities',
        },
        {
          validator: (arr) => arr.every((item) => typeof item === 'string' && item.trim().length > 0),
          message: 'Each amenity must be a non-empty string',
        },
      ],
      set: (arr) => (Array.isArray(arr) ? arr.map((a) => String(a).trim()).filter(Boolean) : []),
    },
    images: {
      type: [String],
      required: [true, 'At least one image URL is required'],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length > 0 && arr.length <= 10,
          message: 'Room must have between 1 and 10 images',
        },
        {
          validator: (arr) => arr.every((url) => typeof url === 'string' && IMAGE_URL_REGEX.test(url.trim())),
          message: 'Each image must be a valid http(s) URL or relative asset path',
        },
      ],
      set: (arr) => (Array.isArray(arr) ? arr.map((u) => String(u).trim()).filter(Boolean) : []),
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

roomSchema.index({ isAvailable: 1, price: 1, maxGuests: 1 });
roomSchema.index({ amenities: 1 });
roomSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Room', roomSchema);
