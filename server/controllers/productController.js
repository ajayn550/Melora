import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function formatProduct(doc) {
  return {
    id: doc._id.toString(),
    sellerId: doc.sellerId.toString(),
    userId: doc.userId.toString(),
    sellerName: doc.sellerName,
    name: doc.name,
    price: doc.price,
    category: doc.category,
    categorySlug: doc.categorySlug,
    image: doc.image,
    gallery: doc.gallery,
    shortDescription: doc.shortDescription,
    description: doc.description,
    materials: doc.materials,
    turnaroundDays: doc.turnaroundDays,
    stock: doc.stock,
    isAvailable: doc.isAvailable,
    isTrending: doc.isTrending,
    isFeatured: doc.isFeatured,
    isCustomizable: doc.isCustomizable,
    rating: doc.rating,
    createdAt: doc.createdAt,
  };
}

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ createdAt: 1 });
  const counts = await Product.aggregate([
    { $match: { isAvailable: true } },
    { $group: { _id: '$categorySlug', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  const formatted = categories.map((cat) => ({
    id: cat._id.toString(),
    name: cat.name,
    slug: cat.slug,
    shortDescription: cat.shortDescription,
    image: cat.image,
    iconName: cat.iconName,
    productCount: countMap.get(cat.slug) || 0,
  }));

  res.json({ ok: true, categories: formatted });
});

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    customizable,
    featured,
    trending,
    sort = 'featured',
    includeUnavailable,
  } = req.query;

  const query = {};
  if (includeUnavailable !== 'true') {
    query.isAvailable = true;
  }

  if (category && category !== 'all') {
    query.categorySlug = category;
  }

  if (customizable === 'true') {
    query.isCustomizable = true;
  }
  if (featured === 'true') {
    query.isFeatured = true;
  }
  if (trending === 'true') {
    query.isTrending = true;
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { name: regex },
      { description: regex },
      { category: regex },
      { sellerName: regex },
    ];
  }

  let sortOption = { isFeatured: -1, createdAt: -1 };
  if (sort === 'price-asc') sortOption = { price: 1 };
  if (sort === 'price-desc') sortOption = { price: -1 };
  if (sort === 'latest') sortOption = { createdAt: -1 };

  const products = await Product.find(query).sort(sortOption);
  res.json({ ok: true, products: products.map(formatProduct) });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    isAvailable: true,
    $or: [{ categorySlug: product.categorySlug }, { sellerId: product.sellerId }],
  }).limit(3);

  res.json({
    ok: true,
    product: formatProduct(product),
    relatedProducts: related.map(formatProduct),
  });
});

export const getProductsBySeller = asyncHandler(async (req, res) => {
  const filter = { sellerId: req.params.sellerId };
  if (req.query.includeUnavailable !== 'true') {
    filter.isAvailable = true;
  }
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ ok: true, products: products.map(formatProduct) });
});

export const createProduct = asyncHandler(async (req, res) => {
  if (!req.sellerProfile) {
    throw new ApiError(400, 'Seller profile is required to publish products.');
  }

  const {
    name,
    description,
    categorySlug,
    price,
    stock,
    image,
    isCustomizable = true,
    isAvailable = true,
    materials,
    turnaroundDays,
  } = req.body;

  const matchedCategory =
    (await Category.findOne({ slug: categorySlug })) ||
    (await Category.findOne());

  if (!matchedCategory) {
    throw new ApiError(400, 'Valid category is required.');
  }

  const resolvedImage = image || matchedCategory.image;

  const product = await Product.create({
    sellerId: req.sellerProfile._id,
    userId: req.user._id,
    sellerName: req.sellerProfile.businessName,
    name: name.trim(),
    price: Number(price),
    category: matchedCategory.name,
    categorySlug: matchedCategory.slug,
    image: resolvedImage,
    gallery: [resolvedImage],
    shortDescription: description.trim().slice(0, 95),
    description: description.trim(),
    materials: materials?.trim() || 'Handcrafted small-batch materials',
    turnaroundDays: turnaroundDays?.trim() || '3–4 days',
    stock: Number(stock),
    isAvailable: Boolean(isAvailable),
    isCustomizable: Boolean(isCustomizable),
  });

  res.status(201).json({ ok: true, product: formatProduct(product) });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const isOwner = product.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only update your own products.');
  }

  const updatable = [
    'name',
    'description',
    'price',
    'stock',
    'image',
    'isAvailable',
    'isCustomizable',
    'materials',
    'turnaroundDays',
  ];

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  if (req.body.categorySlug) {
    const matched = await Category.findOne({ slug: req.body.categorySlug });
    if (matched) {
      product.categorySlug = matched.slug;
      product.category = matched.name;
    }
  }

  if (req.body.description) {
    product.shortDescription = req.body.description.trim().slice(0, 95);
  }

  if (req.body.image) {
    product.gallery = [req.body.image];
  }

  await product.save();
  res.json({ ok: true, product: formatProduct(product) });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const isOwner = product.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to delete this product.');
  }

  await product.deleteOne();
  res.json({ ok: true, message: 'Product deleted successfully.' });
});
