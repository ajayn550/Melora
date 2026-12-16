import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

function formatOrder(doc) {
  return {
    id: doc._id.toString(),
    orderCode: doc.orderCode,
    buyerId: doc.buyerId.toString(),
    buyerName: doc.buyerName,
    buyerPhone: doc.buyerPhone,
    deliveryAddress: doc.deliveryAddress,
    notes: doc.notes,
    sellerId: doc.sellerId.toString(),
    sellerName: doc.sellerName,
    items: doc.items.map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    })),
    subtotal: doc.subtotal,
    deliveryFee: doc.deliveryFee,
    total: doc.total,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}

export const createOrders = asyncHandler(async (req, res) => {
  const { customerName, contactNumber, deliveryAddress, instructions = '', items } = req.body;

  if (!customerName?.trim() || !contactNumber?.trim() || !deliveryAddress?.trim()) {
    throw new ApiError(400, 'Customer name, contact number, and delivery address are required.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item.');
  }

  // Verify each product directly from MongoDB so prices and stock cannot be forged
  const groupedBySeller = new Map();

  for (const cartItem of items) {
    const productId = cartItem.id || cartItem.productId;
    const quantity = Math.max(1, Number(cartItem.quantity) || 1);
    const product = await Product.findById(productId);

    if (!product || !product.isAvailable) {
      throw new ApiError(404, `Product ${cartItem.name || productId} is unavailable.`);
    }

    if (product.stock < quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.name}". Only ${product.stock} left.`);
    }

    const sellerKey = product.sellerId.toString();
    if (!groupedBySeller.has(sellerKey)) {
      groupedBySeller.set(sellerKey, {
        sellerId: product.sellerId,
        sellerUserId: product.userId,
        sellerName: product.sellerName,
        items: [],
      });
    }

    groupedBySeller.get(sellerKey).items.push({
      product,
      quantity,
    });
  }

  const createdOrders = [];
  let index = 0;

  for (const group of groupedBySeller.values()) {
    index += 1;
    const orderItems = [];
    let subtotal = 0;

    for (const entry of group.items) {
      entry.product.stock -= entry.quantity;
      await entry.product.save();

      subtotal += entry.product.price * entry.quantity;
      orderItems.push({
        productId: entry.product._id,
        name: entry.product.name,
        price: entry.product.price,
        quantity: entry.quantity,
        image: entry.product.image,
      });
    }

    const orderCode = `ORD-${Math.floor(2500 + Math.random() * 7000)}${index}`;
    const order = await Order.create({
      orderCode,
      buyerId: req.user._id,
      buyerName: customerName.trim(),
      buyerPhone: contactNumber.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: instructions.trim(),
      sellerId: group.sellerId,
      sellerName: group.sellerName,
      items: orderItems,
      subtotal,
      deliveryFee: 0,
      total: subtotal,
      status: 'Pending',
    });

    await createNotification({
      userId: group.sellerUserId,
      type: 'order',
      title: `New order ${orderCode}`,
      message: `${customerName.trim()} placed an order worth ₹${subtotal}.`,
      link: '/seller-dashboard?tab=orders',
    });

    createdOrders.push(formatOrder(order));
  }

  res.status(201).json({ ok: true, orders: createdOrders });
});

export const getBuyerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ buyerId: req.user._id }).sort({ createdAt: -1 });
  res.json({ ok: true, orders: orders.map(formatOrder) });
});

export const getSellerOrders = asyncHandler(async (req, res) => {
  if (!req.sellerProfile) {
    return res.json({ ok: true, orders: [] });
  }
  const orders = await Order.find({ sellerId: req.sellerProfile._id }).sort({ createdAt: -1 });
  res.json({ ok: true, orders: orders.map(formatOrder) });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isBuyer = order.buyerId.toString() === req.user._id.toString();
  const isSeller =
    req.sellerProfile && order.sellerId.toString() === req.sellerProfile._id.toString();

  if (!isBuyer && !isSeller && req.user.role !== 'admin') {
    throw new ApiError(403, 'Access denied for this order.');
  }

  res.json({ ok: true, order: formatOrder(order) });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isBuyer = order.buyerId.toString() === req.user._id.toString();
  const isSeller =
    req.sellerProfile && order.sellerId.toString() === req.sellerProfile._id.toString();

  if (!isBuyer && !isSeller && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this order.');
  }

  // Buyers may only cancel eligible Pending/Accepted orders
  if (isBuyer && !isSeller && req.user.role !== 'admin') {
    if (status !== 'Cancelled' || !['Pending', 'Accepted'].includes(order.status)) {
      throw new ApiError(403, 'Buyers can only cancel Pending or Accepted orders.');
    }
  }

  order.status = status;
  await order.save();

  const sellerProfile = await SellerProfile.findById(order.sellerId);

  if (isSeller) {
    await createNotification({
      userId: order.buyerId,
      type: 'order',
      title: `Order ${order.orderCode} updated`,
      message: `Your order status is now "${order.status}".`,
      link: '/buyer-dashboard?tab=orders',
    });
  } else if (isBuyer && sellerProfile) {
    await createNotification({
      userId: sellerProfile.userId,
      type: 'order',
      title: `Order ${order.orderCode} cancelled`,
      message: `${order.buyerName} cancelled order ${order.orderCode}.`,
      link: '/seller-dashboard?tab=orders',
    });
  }

  res.json({ ok: true, order: formatOrder(order) });
});
