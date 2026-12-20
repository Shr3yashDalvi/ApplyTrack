import axios from 'axios';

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
    if (error.response?.status === 403 && error.response?.data?.code === 'CSRF_INVALID') {
      csrfToken = null;
    }
    return Promise.reject(error);
  },
);

export default api;
