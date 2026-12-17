import { api } from './client.js';

export async function registerRequest(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.user;
}

export async function loginRequest(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.user;
}

export async function logoutRequest() {
  await api.post('/auth/logout');
}

export async function fetchMe() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function updateProfileRequest(payload) {
  const { data } = await api.patch('/auth/me', payload);
  return data.user;
}

export async function addAddressRequest(payload) {
  const { data } = await api.post('/auth/me/addresses', payload);
  return data.addresses;
}

export async function deleteAddressRequest(addressId) {
  const { data } = await api.delete(`/auth/me/addresses/${addressId}`);
  return data.addresses;
}
