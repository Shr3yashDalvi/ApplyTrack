import axios from 'axios';
import { expireSession } from './session.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token;
}

export async function ensureCsrfToken() {
  if (csrfToken) return csrfToken;
  const response = await api.get('/api/v1/auth/csrf');
  csrfToken = response.data.data.csrfToken;
  return csrfToken;
}

export async function parseErrorPayload(data) {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      const text = await data.text();
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  }

  return data ?? null;
}

function isCredentialChallenge(error) {
  const url = error.config?.url || '';
  return url.includes('/api/v1/auth/login') || url.includes('/api/v1/auth/register');
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  if (method && !['get', 'head', 'options'].includes(method)) {
    const token = await ensureCsrfToken();
    config.headers['x-csrf-token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const nextToken = response.data?.data?.csrfToken;
    if (nextToken) {
      csrfToken = nextToken;
    }
    return response;
  },
  async (error) => {
    if (error.response) {
      const parsed = await parseErrorPayload(error.response.data);
      if (parsed) {
        error.response.data = parsed;
      }
    }

    if (error.response?.status === 403 && error.response?.data?.code === 'CSRF_INVALID') {
      csrfToken = null;
    }

    if (error.response?.status === 401 && !isCredentialChallenge(error)) {
      csrfToken = null;
      expireSession();
    }

    return Promise.reject(error);
  },
);

export default api;
