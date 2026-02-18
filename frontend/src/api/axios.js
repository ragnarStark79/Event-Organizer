import axios from 'axios';

// In dev, prefer same-origin + Vite proxy (see vite.config.js) to avoid CORS.
// In production (built app), use the configured API base URL.
const isDev = import.meta.env.DEV;
const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = isDev ? '/api' : (envBaseUrl || 'http://localhost:5000');

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Auth-logout callback
// AuthContext registers this so the interceptor can trigger a clean logout
// without importing AuthContext (which would cause a circular dep).
let _onAuthFailure = null;
export const setAuthFailureCallback = (fn) => { _onAuthFailure = fn; };

// Request interceptor - attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network error — don't touch auth state
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }

    const { status, config: reqConfig } = error.response;

    if (status === 401) {
      // Only trigger logout if the failed request was a PROTECTED route.
      // Public endpoints (/public/*) returning 401 should never clear a valid session.
      const url = reqConfig?.url || '';
      const isPublicRoute = url.startsWith('/public/') || url.startsWith('public/');

      if (!isPublicRoute && _onAuthFailure) {
        // Token is genuinely expired/invalid on a protected endpoint
        _onAuthFailure();
      }
    }

    const msg =
      error.response.data?.error ||
      error.response.data?.message ||
      error.response.data?.msg ||
      `Request failed (${status})`;

    return Promise.reject(new Error(msg));
  }
);

export default apiClient;
