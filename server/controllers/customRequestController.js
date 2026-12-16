import { CustomRequest } from '../models/CustomRequest.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

function formatRequest(doc) {
  return {
    id: doc._id.toString(),
    requestCode: doc.requestCode,
    buyerId: doc.buyerId.toString(),
    buyerName: doc.buyerName,
    sellerId: doc.sellerId.toString(),
    sellerName: doc.sellerName,
    productId: doc.productId ? doc.productId.toString() : null,
    productName: doc.productName,
    title: doc.title,
    designDescription: doc.designDescription,
    quantity: doc.quantity,
    budget: doc.budget,
    preferredDate: doc.preferredDate,
    referenceImage: doc.referenceImage,
    status: doc.status,
    sellerProposal: doc.sellerProposal,
    createdAt: doc.createdAt,
  };
}

export const createCustomRequest = asyncHandler(async (req, res) => {
  const {
    sellerId,
    productId,
    productName,
    title,
    designDescription,
    quantity,
    budget,
    preferredDate,
    referenceImage,
  } = req.body;

  const seller = await SellerProfile.findById(sellerId);
  if (!seller) {
    throw new ApiError(404, 'Selected seller studio not found.');
  }

  const requestCode = `REQ-${Math.floor(600 + Math.random() * 399)}`;

  const created = await CustomRequest.create({
    requestCode,
    buyerId: req.user._id,
    buyerName: req.user.fullName,
    sellerId: seller._id,
    sellerName: seller.businessName,
    productId: productId || null,
    productName: productName || 'Bespoke Custom Creation',
    title: title.trim(),
    designDescription: designDescription.trim(),
    quantity: Number(quantity),
    budget: Number(budget),
    preferredDate,
    referenceImage: referenceImage || null,
    status: 'Pending',
  });

  await createNotification({
    userId: seller.userId,
    type: 'custom_request',
    title: `New custom request ${requestCode}`,
    message: `${req.user.fullName} requested "${created.title}".`,
    link: '/seller-dashboard?tab=requests',
  });

  res.status(201).json({ ok: true, request: formatRequest(created) });
});

export const getBuyerRequests = asyncHandler(async (req, res) => {
  const list = await CustomRequest.find({ buyerId: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ ok: true, requests: list.map(formatRequest) });
});

export const getSellerRequests = asyncHandler(async (req, res) => {
  if (!req.sellerProfile) {
    return res.json({ ok: true, requests: [] });
  }
  const list = await CustomRequest.find({
    sellerId: req.sellerProfile._id,
  }).sort({ createdAt: -1 });
  res.json({ ok: true, requests: list.map(formatRequest) });
});

export const respondToRequest = asyncHandler(async (req, res) => {
  const { action, proposedPrice, estimatedDays, responseNote } = req.body;
  const item = await CustomRequest.findById(req.params.id);

  if (!item) {
    throw new ApiError(404, 'Custom request not found.');
  }

  if (
    !req.sellerProfile ||
    item.sellerId.toString() !== req.sellerProfile._id.toString()
  ) {
    throw new ApiError(403, 'Only the assigned seller can respond to this request.');
  }

  if (action === 'reject') {
    item.status = 'Rejected';
    item.sellerProposal = {
      proposedPrice: null,
      estimatedDays: null,
      responseNote: responseNote?.trim() || 'Unable to accommodate this timeline.',
      respondedAt: new Date(),
    };
  } else {
    if (!proposedPrice || !responseNote?.trim()) {
      throw new ApiError(400, 'Proposed price and message note are required.');
    }
    item.status = 'Quoted';
    item.sellerProposal = {
      proposedPrice: Number(proposedPrice),
      estimatedDays: estimatedDays?.trim() || '4 days',
      responseNote: responseNote.trim(),
      respondedAt: new Date(),
    };
  }

  await item.save();

  await createNotification({
    userId: item.buyerId,
    type: 'custom_request',
    title:
      action === 'reject'
        ? `Update on ${item.requestCode}`
        : `Quote received for ${item.requestCode}`,
    message:
      action === 'reject'
        ? `${item.sellerName} could not accept "${item.title}".`
        : `${item.sellerName} quoted ₹${item.sellerProposal.proposedPrice} (${item.sellerProposal.estimatedDays}).`,
    link: '/buyer-dashboard?tab=requests',
  });

  res.json({ ok: true, request: formatRequest(item) });
});

export const confirmProposal = asyncHandler(async (req, res) => {
  const { accepted } = req.body;
  const item = await CustomRequest.findById(req.params.id);

  if (!item) {
    throw new ApiError(404, 'Custom request not found.');
  }

  if (item.buyerId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the requesting buyer can confirm this proposal.');
  }

  item.status = accepted ? 'Confirmed' : 'Declined';
  await item.save();

  const sellerProfile = await SellerProfile.findById(item.sellerId);
  if (sellerProfile) {
    await createNotification({
      userId: sellerProfile.userId,
      type: 'custom_request',
      title: `Proposal ${item.status}: ${item.requestCode}`,
      message: `${item.buyerName} ${accepted ? 'confirmed' : 'declined'} your quote for "${item.title}".`,
      link: '/seller-dashboard?tab=requests',
    });
  }

  res.json({ ok: true, request: formatRequest(item) });
});
