import { Router } from 'express';
import {
  getSellerById,
  getSellers,
  updateMySellerProfile,
} from '../controllers/sellerController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getSellers);
router.patch('/me', protect, authorizeRoles('seller'), updateMySellerProfile);
router.get('/:id', getSellerById);

export default router;
