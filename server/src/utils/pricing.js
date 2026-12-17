import { DISCOUNT_TYPES } from '../config/constants.js';

/**
 * Returns an error message if the promo cannot be used for this subtotal,
 * or null if it is valid.
 */
export function getPromoError(promo, subtotal) {
  if (!promo || !promo.active) return 'Promo code is not valid';
  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) return 'Promo code has expired';
  if (subtotal < promo.minOrder) {
    return `Promo code requires a minimum order of Rs ${promo.minOrder}`;
  }
  return null;
}

/** Discount amount for a promo on a given subtotal (never more than the subtotal). */
export function calculateDiscount(promo, subtotal) {
  if (!promo) return 0;
  const raw =
    promo.discountType === DISCOUNT_TYPES.PERCENT
      ? Math.round((subtotal * promo.value) / 100)
      : promo.value;
  return Math.min(Math.max(raw, 0), subtotal);
}

/**
 * Single source of truth for order totals. Runs on the server only, using
 * prices loaded from the database, so the client cannot tamper with amounts.
 */
export function calculateOrderTotals({ items, promo, deliveryType, deliveryFee, freeDeliveryThreshold }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = calculateDiscount(promo, subtotal);
  const deliveryFeeAmount =
    deliveryType === 'pickup' || subtotal - discount >= freeDeliveryThreshold ? 0 : deliveryFee;
  const total = Math.max(0, subtotal - discount) + deliveryFeeAmount;

  return {
    subtotal,
    discount,
    deliveryFee: deliveryFeeAmount,
    total,
  };
}
