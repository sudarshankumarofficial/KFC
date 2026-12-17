import { api } from './client.js';

/** GET /products with optional { category, tag, search, sort } filters. */
export async function fetchProducts(params = {}) {
  const { data } = await api.get('/products', { params });
  return data.products;
}

export async function fetchProduct(slug) {
  const { data } = await api.get(`/products/${slug}`);
  return data.product;
}

export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data.categories;
}

export async function fetchStores() {
  const { data } = await api.get('/stores');
  return data.stores;
}

export async function fetchConfig() {
  const { data } = await api.get('/config');
  return data.config;
}

export async function validatePromoRequest(code, subtotal) {
  const { data } = await api.post('/promos/validate', { code, subtotal });
  return data.promo;
}
