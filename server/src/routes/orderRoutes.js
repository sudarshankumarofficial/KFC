import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  createOrderSchema,
  getMyOrders,
  getOrderById,
  trackOrder,
} from '../controllers/orderController.js';
import { requireAuth, requireCustomer } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Public tracking route — must be declared before "/:id"
router.get('/track/:orderNumber', trackOrder);

// The remaining order routes are customer-only; admins manage orders via /api/admin.
router.use(requireAuth, requireCustomer);
router.post('/', validate(createOrderSchema), createOrder);
router.get('/mine', getMyOrders);
router.get('/:id', getOrderById);
router.post('/:id/cancel', cancelOrder);

export default router;
