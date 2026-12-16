import { SellerProfile } from '../models/SellerProfile.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function attachProductCounts(sellers) {
  const counts = await Product.aggregate([
    { $match: { isAvailable: true } },
    { $group: { _id: '$sellerId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  return sellers.map((s) => ({
    id: s._id.toString(),
    userId: s.userId.toString(),
    name: s.name,
    businessName: s.businessName,
    roleTag: s.roleTag,
    location: s.location,
    specialty: s.specialty,
    bio: s.bio,
    avatar: s.avatar,
    customOrdersAvailable: s.customOrdersAvailable,
    rating: s.rating,
    featured: s.featured,
    productCount: countMap.get(s._id.toString()) || 0,
  }));
}

export const getSellers = asyncHandler(async (req, res) => {
  const filter = req.query.featured === 'true' ? { featured: true } : {};
  const sellers = await SellerProfile.find(filter).sort({ featured: -1, createdAt: 1 });
  const data = await attachProductCounts(sellers);
  res.json({ ok: true, sellers: data });
});

export const getSellerById = asyncHandler(async (req, res) => {
  const seller = await SellerProfile.findById(req.params.id);
  if (!seller) {
    throw new ApiError(404, 'Seller studio not found.');
  }
  const [formatted] = await attachProductCounts([seller]);
  res.json({ ok: true, seller: formatted });
});

export const updateMySellerProfile = asyncHandler(async (req, res) => {
  if (!req.sellerProfile) {
    throw new ApiError(404, 'Seller profile not found.');
  }

  const allowedFields = [
    'businessName',
    'location',
    'specialty',
    'bio',
    'customOrdersAvailable',
    'roleTag',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      req.sellerProfile[field] = req.body[field];
    }
  }

  await req.sellerProfile.save();

  if (req.body.businessName) {
    await Product.updateMany(
      { sellerId: req.sellerProfile._id },
      { $set: { sellerName: req.sellerProfile.businessName } }
    );
  }

  const [formatted] = await attachProductCounts([req.sellerProfile]);
  res.json({ ok: true, seller: formatted });
});
