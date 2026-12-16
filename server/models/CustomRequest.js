import mongoose from 'mongoose';

const sellerProposalSchema = new mongoose.Schema(
  {
    proposedPrice: { type: Number, default: null },
    estimatedDays: { type: String, default: null },
    responseNote: { type: String, default: '' },
    respondedAt: { type: Date, default: null },
  },
  { _id: false }
);

const customRequestSchema = new mongoose.Schema(
  {
    requestCode: {
      type: String,
      required: true,
      unique: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyerName: { type: String, required: true, trim: true },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SellerProfile',
      required: true,
      index: true,
    },
    sellerName: { type: String, required: true, trim: true },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: { type: String, default: 'Custom Creation', trim: true },
    title: { type: String, required: true, trim: true },
    designDescription: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    budget: { type: Number, required: true, min: 50 },
    preferredDate: { type: String, required: true },
    referenceImage: { type: String, default: null },
    status: {
      type: String,
      enum: ['Pending', 'Quoted', 'Confirmed', 'Declined', 'Rejected'],
      default: 'Pending',
    },
    sellerProposal: {
      type: sellerProposalSchema,
      default: null,
    },
  },
  { timestamps: true }
);

export const CustomRequest = mongoose.model('CustomRequest', customRequestSchema);
