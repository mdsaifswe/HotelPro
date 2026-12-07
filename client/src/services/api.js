import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hotelpro_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      const requestUrl = error.config?.url || '';
      const isAuthAction =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

      if (!isAuthAction) {
        localStorage.removeItem('hotelpro_token');
        localStorage.removeItem('hotelpro_user');
        if (currentPath !== '/login' && currentPath !== '/register') {
          window.dispatchEvent(new CustomEvent('hotelpro:unauthorized'));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
