import { Category } from '../models/Category.js';
import { Store } from '../models/Store.js';
import { Promo } from '../models/Promo.js';
import { env } from '../config/env.js';
import { PAYMENT_METHODS } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateDiscount, getPromoError } from '../utils/pricing.js';
import { z } from 'zod';

/**
 * GET /api/config
 * Public business settings so the frontend shows the same fees the server charges.
 */
export const getConfig = (_req, res) => {
  res.json({
    config: {
      deliveryFee: env.deliveryFee,
      freeDeliveryThreshold: env.freeDeliveryThreshold,
      paymentMethods: Object.values(PAYMENT_METHODS),
    },
  });
};

/** GET /api/categories */
export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  res.json({ categories });
});

/** GET /api/stores */
export const listStores = asyncHandler(async (_req, res) => {
  const stores = await Store.find().sort({ city: 1, name: 1 });
  res.json({ stores });
});

export const validatePromoSchema = z.object({
  code: z.string().trim().min(1, 'Enter a promo code'),
  subtotal: z.number().min(0, 'Subtotal must be 0 or more'),
});

/**
 * POST /api/promos/validate
 * Lets the cart show the discount before checkout. The order endpoint
 * re-validates the promo again when the order is actually placed.
 */
export const validatePromo = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const promo = await Promo.findOne({ code: code.toUpperCase() });

  const error = getPromoError(promo, subtotal);
  if (error) throw new ApiError(400, error);

  res.json({
    promo: {
      code: promo.code,
      description: promo.description,
      discount: calculateDiscount(promo, subtotal),
    },
  });
});
