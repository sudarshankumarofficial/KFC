import { Router } from 'express';
import {
  addAddress,
  addressSchema,
  deleteAddress,
  getMe,
  login,
  loginSchema,
  logout,
  register,
  registerSchema,
  updateMe,
  updateProfileSchema,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);

router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, validate(updateProfileSchema), updateMe);
router.post('/me/addresses', requireAuth, validate(addressSchema), addAddress);
router.delete('/me/addresses/:addressId', requireAuth, deleteAddress);

export default router;
