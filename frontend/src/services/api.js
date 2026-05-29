import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLoginAttempt = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginAttempt) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  users: () => api.get('/auth/users'),
};

export const itemsApi = {
  list: () => api.get('/items'),
  get: (id) => api.get(`/items/${id}`),
  create: (data) => api.post('/items', data),
  approve: (id, reviewNote) =>
    api.patch(`/items/${id}/approve`, reviewNote ? { reviewNote } : {}),
  reject: (id, reviewNote) =>
    api.patch(`/items/${id}/reject`, reviewNote ? { reviewNote } : {}),
};
