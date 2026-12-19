import { Router } from 'express';
import {
  createProduct,
  createProductSchema,
  deleteProduct,
  getOrderDetails,
  getStats,
  listAllOrders,
  listAllProducts,
  updateOrderStatus,
  updateOrderStatusSchema,
  updateProduct,
  updateProductSchema,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Every admin route requires a logged-in admin user.
router.use(requireAuth, requireAdmin);

router.get('/stats', getStats);

router.get('/products', listAllProducts);
router.post('/products', validate(createProductSchema), createProduct);
router.put('/products/:id', validate(updateProductSchema), updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', listAllOrders);
router.get('/orders/:id', getOrderDetails);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
