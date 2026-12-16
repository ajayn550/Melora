import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    shortDescription: { type: String, default: '' },
    image: { type: String, default: '/images/hero-artisan.jpg' },
    iconName: { type: String, default: 'Sparkles' },
  },
  { timestamps: true }
);

export const Category = mongoose.model('Category', categorySchema);
