import api, { ensureCsrfToken, setCsrfToken } from './client.js';

export async function fetchCsrf() {
  return ensureCsrfToken();
}

export async function register(payload) {
  await ensureCsrfToken();
  const response = await api.post('/api/v1/auth/register', payload);
  setCsrfToken(response.data.data.csrfToken);
  return response.data.data.user;
}

export async function login(payload) {
  await ensureCsrfToken();
  const response = await api.post('/api/v1/auth/login', payload);
  setCsrfToken(response.data.data.csrfToken);
  return response.data.data.user;
}

export async function logout() {
  await api.post('/api/v1/auth/logout');
  setCsrfToken(null);
}

export async function getCurrentUser() {
  const response = await api.get('/api/v1/auth/me');
  return response.data.data.user;
}

export async function updateProfile(payload) {
  const response = await api.patch('/api/v1/users/me', payload);
  return response.data.data.user;
}

export async function changePassword(payload) {
  const response = await api.patch('/api/v1/users/me/password', payload);
  return response.data;
}
