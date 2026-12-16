import { Message } from '../models/Message.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

let ioRef = null;

export function setMessageSocketIO(io) {
  ioRef = io;
}

function buildConversationList(messages) {
  const grouped = new Map();

  for (const msg of messages) {
    const key = msg.conversationKey;
    if (!grouped.has(key)) {
      grouped.set(key, {
        id: key,
        buyerId: msg.buyerId.toString(),
        buyerName: msg.buyerName,
        sellerId: msg.sellerId.toString(),
        sellerName: msg.sellerName,
        businessName: msg.businessName,
        unreadByBuyer: 0,
        unreadBySeller: 0,
        updatedAt: msg.createdAt,
        messages: [],
      });
    }

    const conv = grouped.get(key);
    conv.messages.push({
      id: msg._id.toString(),
      senderRole: msg.senderRole,
      senderName: msg.senderName,
      text: msg.text,
      timestamp: msg.createdAt,
    });

    if (!msg.readByBuyer) conv.unreadByBuyer += 1;
    if (!msg.readBySeller) conv.unreadBySeller += 1;
    if (new Date(msg.createdAt) > new Date(conv.updatedAt)) {
      conv.updatedAt = msg.createdAt;
    }
  }

  return Array.from(grouped.values()).sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

export const getConversations = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'seller' && req.sellerProfile) {
    filter = { sellerId: req.sellerProfile._id };
  } else if (req.user.role !== 'admin') {
    filter = { buyerId: req.user._id };
  }

  const messages = await Message.find(filter).sort({ createdAt: 1 });
  res.json({ ok: true, conversations: buildConversationList(messages) });
});

export const startOrGetConversation = asyncHandler(async (req, res) => {
  const { sellerId } = req.body;
  const seller = await SellerProfile.findById(sellerId);
  if (!seller) {
    throw new ApiError(404, 'Seller studio not found.');
  }

  const conversationKey = `${req.user._id.toString()}_${seller._id.toString()}`;
  const existing = await Message.find({ conversationKey }).sort({ createdAt: 1 });

  if (existing.length > 0) {
    const [conv] = buildConversationList(existing);
    return res.json({ ok: true, conversation: conv });
  }

  const starterMsg = await Message.create({
    conversationKey,
    buyerId: req.user._id,
    buyerName: req.user.fullName,
    sellerId: seller._id,
    sellerName: seller.name,
    businessName: seller.businessName,
    senderId: seller.userId,
    senderName: seller.name,
    senderRole: 'seller',
    text: `Welcome to ${seller.businessName}! Feel free to ask about sizes, materials, or custom orders.`,
    readByBuyer: true,
    readBySeller: true,
  });

  const [conv] = buildConversationList([starterMsg]);
  res.status(201).json({ ok: true, conversation: conv });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { conversationKey } = req.params;
  const { text } = req.body;

  if (!text?.trim()) {
    throw new ApiError(400, 'Message text cannot be empty.');
  }

  const existing = await Message.findOne({ conversationKey });
  if (!existing) {
    throw new ApiError(404, 'Conversation not found.');
  }

  const isBuyer = existing.buyerId.toString() === req.user._id.toString();
  const isSeller =
    req.sellerProfile &&
    existing.sellerId.toString() === req.sellerProfile._id.toString();

  if (!isBuyer && !isSeller) {
    throw new ApiError(403, 'You are not a participant in this conversation.');
  }

  const senderRole = isSeller ? 'seller' : 'buyer';

  const msg = await Message.create({
    conversationKey,
    buyerId: existing.buyerId,
    buyerName: existing.buyerName,
    sellerId: existing.sellerId,
    sellerName: existing.sellerName,
    businessName: existing.businessName,
    senderId: req.user._id,
    senderName: req.user.fullName,
    senderRole,
    text: text.trim(),
    readByBuyer: senderRole === 'buyer',
    readBySeller: senderRole === 'seller',
  });

  const formattedMsg = {
    id: msg._id.toString(),
    conversationId: conversationKey,
    senderRole: msg.senderRole,
    senderName: msg.senderName,
    text: msg.text,
    timestamp: msg.createdAt,
  };

  if (ioRef) {
    ioRef.to(`conv:${conversationKey}`).emit('new_message', formattedMsg);
  }

  const sellerProfile = await SellerProfile.findById(existing.sellerId);
  const recipientUserId =
    senderRole === 'buyer' ? sellerProfile?.userId : existing.buyerId;

  if (recipientUserId) {
    await createNotification({
      userId: recipientUserId,
      type: 'message',
      title: `New message from ${req.user.fullName}`,
      message: text.trim().slice(0, 80),
      link: `/messages?conversationId=${conversationKey}`,
    });
  }

  const threadMessages = await Message.find({ conversationKey }).sort({
    createdAt: 1,
  });
  const [conversation] = buildConversationList(threadMessages);

  res.status(201).json({ ok: true, message: formattedMsg, conversation });
});

export const markConversationRead = asyncHandler(async (req, res) => {
  const { conversationKey } = req.params;
  const field = req.user.role === 'seller' ? 'readBySeller' : 'readByBuyer';

  await Message.updateMany(
    { conversationKey },
    { $set: { [field]: true } }
  );

  res.json({ ok: true });
});
