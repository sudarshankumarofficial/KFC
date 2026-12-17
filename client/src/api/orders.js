import { api } from './client.js';

/** payload: { items: [{ product, qty }], deliveryType, address?, store?, promoCode? } */
export async function createOrderRequest(payload) {
  const { data } = await api.post('/orders', payload);
  return data.order;
}

export async function fetchMyOrders() {
  const { data } = await api.get('/orders/mine');
  return data.orders;
}

export async function fetchOrder(id) {
  const { data } = await api.get(`/orders/${id}`);
  return data.order;
}

export async function cancelOrderRequest(id) {
  const { data } = await api.post(`/orders/${id}/cancel`);
  return data.order;
}

export async function trackOrderRequest(orderNumber) {
  const { data } = await api.get(`/orders/track/${encodeURIComponent(orderNumber)}`);
  return data.order;
}
