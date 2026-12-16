import { Router } from 'express';
import {
  addCategory,
  getAdminOverview,
  getAdminUsers,
  toggleUserStatus,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.post('/categories', addCategory);

export default router;
