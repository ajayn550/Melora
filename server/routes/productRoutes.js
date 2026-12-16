import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProductById,
  getProducts,
  getProductsBySeller,
  updateProduct,
} from '../controllers/productController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/seller/:sellerId', getProductsBySeller);
router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/', protect, authorizeRoles('seller'), createProduct);
router.patch('/:id', protect, authorizeRoles('seller', 'admin'), updateProduct);
router.delete('/:id', protect, authorizeRoles('seller', 'admin'), deleteProduct);

export default router;
