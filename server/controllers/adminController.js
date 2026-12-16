import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [users, productsCount, ordersCount, recentOrders] = await Promise.all([
    User.find().sort({ createdAt: -1 }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(6),
  ]);

  const buyersCount = users.filter((u) => u.role === 'buyer').length;
  const sellersCount = users.filter((u) => u.role === 'seller').length;

  const activity = recentOrders.map((o) => ({
    id: o._id.toString(),
    message: `Order ${o.orderCode} (${o.status}) for ${o.sellerName} — ₹${o.total}`,
    time: new Date(o.createdAt).toLocaleDateString(),
    type: 'order',
  }));

  res.json({
    ok: true,
    stats: {
      totalUsers: users.length,
      buyersCount,
      sellersCount,
      productsCount,
      ordersCount,
    },
    activity,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({
    ok: true,
    users: users.map((u) => ({
      id: u._id.toString(),
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
      location: u.location,
    })),
  });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) {
    throw new ApiError(404, 'User not found.');
  }
  if (target.role === 'admin') {
    throw new ApiError(400, 'Admin accounts cannot be suspended.');
  }

  target.status = target.status === 'suspended' ? 'active' : 'suspended';
  await target.save();

  res.json({
    ok: true,
    status: target.status,
    user: {
      id: target._id.toString(),
      fullName: target.fullName,
      status: target.status,
    },
  });
});

export const addCategory = asyncHandler(async (req, res) => {
  const { name, shortDescription } = req.body;
  if (!name?.trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const exists = await Category.findOne({ slug });
  if (exists) {
    throw new ApiError(409, 'A category with that name already exists.');
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    shortDescription:
      shortDescription?.trim() || 'Curated handmade creations by local makers',
  });

  res.status(201).json({
    ok: true,
    category: {
      id: category._id.toString(),
      name: category.name,
      slug: category.slug,
      shortDescription: category.shortDescription,
      image: category.image,
      iconName: category.iconName,
      productCount: 0,
    },
  });
});
