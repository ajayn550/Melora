import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SellerProfile',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sellerName: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [1, 'Price must be at least ₹1'],
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    categorySlug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    image: {
      type: String,
      default: '/images/hero-artisan.jpg',
    },
    gallery: {
      type: [String],
      default: ['/images/hero-artisan.jpg'],
    },
    shortDescription: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    materials: {
      type: String,
      default: 'Handcrafted small-batch materials',
      trim: true,
    },
    turnaroundDays: {
      type: String,
      default: '3–4 days',
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'Stock cannot be negative'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isCustomizable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', sellerName: 'text' });

export const Product = mongoose.model('Product', productSchema);
