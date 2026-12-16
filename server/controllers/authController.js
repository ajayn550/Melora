import { User } from '../models/User.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

function formatAuthUser(user, sellerProfile = null) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    location: user.location,
    sellerId: sellerProfile ? sellerProfile._id.toString() : null,
    businessName: sellerProfile ? sellerProfile.businessName : null,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role = 'buyer', businessName } = req.body;

  if (!fullName || !email || !phone || !password) {
    throw new ApiError(400, 'Full name, email, phone, and password are required.');
  }

  if (role !== 'buyer' && role !== 'seller') {
    throw new ApiError(400, 'Registration role must be buyer or seller.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    role,
  });

  let sellerProfile = null;
  if (role === 'seller') {
    sellerProfile = await SellerProfile.create({
      userId: user._id,
      name: user.fullName,
      businessName:
        businessName?.trim() || `${user.fullName.split(' ')[0]}'s Craft Studio`,
      location: user.location,
    });
  }

  const token = generateToken(user);

  res.status(201).json({
    ok: true,
    token,
    user: formatAuthUser(user, sellerProfile),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'This account is currently suspended.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const sellerProfile =
    user.role === 'seller'
      ? await SellerProfile.findOne({ userId: user._id })
      : null;

  const token = generateToken(user);

  res.json({
    ok: true,
    token,
    user: formatAuthUser(user, sellerProfile),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    user: formatAuthUser(req.user, req.sellerProfile || null),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, 'Please provide your account email.');
  }

  const normalized = email.trim().toLowerCase();
  const exists = await User.exists({ email: normalized });

  res.json({
    ok: true,
    accountFound: Boolean(exists),
    message: exists
      ? `Password reset request verified for ${normalized}. Check your configured mail handler in production.`
      : `If ${normalized} is registered, password reset instructions would be dispatched.`,
  });
});
