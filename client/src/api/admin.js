import { api } from './client.js';

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data.stats;
}

export async function fetchAdminProducts() {
  const { data } = await api.get('/admin/products');
  return data.products;
}

export async function createProductRequest(payload) {
  const { data } = await api.post('/admin/products', payload);
  return data.product;
}

export async function updateProductRequest(id, payload) {
  const { data } = await api.put(`/admin/products/${id}`, payload);
  return data.product;
}

export async function deleteProductRequest(id) {
  await api.delete(`/admin/products/${id}`);
}

export async function fetchAdminOrders(status = '') {
  const { data } = await api.get('/admin/orders', { params: status ? { status } : {} });
  return data.orders;
}

export async function fetchAdminOrder(id) {
  const { data } = await api.get(`/admin/orders/${id}`);
  return data.order;
}

export async function updateOrderStatusRequest(id, status) {
  const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
  return data.order;
}
