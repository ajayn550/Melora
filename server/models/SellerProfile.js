import mongoose from 'mongoose';

const sellerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business or studio name is required'],
      trim: true,
    },
    roleTag: {
      type: String,
      default: 'Emerging Maker',
      trim: true,
    },
    location: {
      type: String,
      default: 'Campus Community',
      trim: true,
    },
    specialty: {
      type: String,
      default: 'Handmade & customizable local creations',
      trim: true,
    },
    bio: {
      type: String,
      default: 'Independent emerging entrepreneur showcasing handmade creations on MELORA.',
      trim: true,
    },
    avatar: {
      type: String,
      default: '/images/seller-ananya.svg',
    },
    customOrdersAvailable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const SellerProfile = mongoose.model('SellerProfile', sellerProfileSchema);
