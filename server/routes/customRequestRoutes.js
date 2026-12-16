import { Router } from 'express';
import {
  confirmProposal,
  createCustomRequest,
  getBuyerRequests,
  getSellerRequests,
  respondToRequest,
} from '../controllers/customRequestController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', createCustomRequest);
router.get('/buyer', getBuyerRequests);
router.get('/seller', authorizeRoles('seller'), getSellerRequests);
router.patch('/:id/respond', authorizeRoles('seller'), respondToRequest);
router.patch('/:id/confirm', confirmProposal);

export default router;
