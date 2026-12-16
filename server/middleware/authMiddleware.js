import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verifies the Bearer JWT token and attaches req.user (and req.sellerProfile for sellers).
 */
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Missing Bearer token.');
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, 'User belonging to this token no longer exists.');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended by an administrator.');
  }

  req.user = user;

  if (user.role === 'seller') {
    req.sellerProfile = await SellerProfile.findOne({ userId: user._id });
  }

  next();
});

/**
 * Restricts route access to specific user roles (e.g. 'seller', 'buyer', 'admin').
 */
export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Requires ${roles.join(' or ')} role.`
        )
      );
    }
    next();
  };
}
