/**
 * Shared business constants. Keeping these in one place means routes,
 * models, and controllers all agree on the same values.
 */

export const ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
};

export const PAYMENT_METHODS = {
  COD: 'cod',
};

export const DELIVERY_TYPES = {
  DELIVERY: 'delivery',
  PICKUP: 'pickup',
};

export const ORDER_STATUSES = {
  PLACED: 'placed',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  READY_FOR_PICKUP: 'ready_for_pickup',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

/** Every valid status, used by the Mongoose enum and by validation. */
export const ALL_ORDER_STATUSES = Object.values(ORDER_STATUSES);

/** Statuses that mean the order is finished and should not be changed. */
export const FINAL_ORDER_STATUSES = [
  ORDER_STATUSES.DELIVERED,
  ORDER_STATUSES.COMPLETED,
  ORDER_STATUSES.CANCELLED,
];

/** Promo discount types. */
export const DISCOUNT_TYPES = {
  PERCENT: 'percent',
  FIXED: 'fixed',
};

/** Auth cookie name. */
export const AUTH_COOKIE_NAME = 'kfc_token';

/** How long the auth cookie lives, in milliseconds (matches default JWT_EXPIRES_IN of 7d). */
export const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
