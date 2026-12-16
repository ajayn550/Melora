import { Router } from 'express';
import {
  createOrders,
  getBuyerOrders,
  getOrderById,
  getSellerOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', authorizeRoles('buyer', 'seller', 'admin'), createOrders);
router.get('/buyer', getBuyerOrders);
router.get('/seller', authorizeRoles('seller'), getSellerOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);

export default router;
