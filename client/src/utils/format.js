/** Shared display helpers so formatting is consistent across the app. */

export function formatPrice(amount) {
  return `Rs ${Number(amount || 0).toLocaleString('en-PK')}`;
}

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export const ORDER_STATUS_LABELS = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  ready_for_pickup: 'Ready for Pickup',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function getStatusLabel(status) {
  return ORDER_STATUS_LABELS[status] || status;
}

/** Main progress steps shown on the order timeline for each delivery type. */
export const ORDER_TIMELINE = {
  delivery: ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'],
  pickup: ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'completed'],
};

export const FINAL_STATUSES = ['delivered', 'completed', 'cancelled'];
