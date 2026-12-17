import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  createOrderSchema,
  getMyOrders,
  getOrderById,
  trackOrder,
} from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Public tracking route — must be declared before "/:id"
router.get('/track/:orderNumber', trackOrder);

router.post('/', requireAuth, validate(createOrderSchema), createOrder);
router.get('/mine', requireAuth, getMyOrders);
router.get('/:id', requireAuth, getOrderById);
router.post('/:id/cancel', requireAuth, cancelOrder);

export default router;
