import crypto from 'node:crypto';

/**
 * Generates a human-friendly, hard-to-guess order number like KFC-2026-482913.
 * Used for the public "Track Order" page (order number + no login required).
 */
export function generateOrderNumber() {
  const year = new Date().getFullYear();
  const digits = crypto.randomInt(100000, 1000000);
  return `KFC-${year}-${digits}`;
}
