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
});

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
    if (error.response) {
      // Handle 401 Unauthorized - token expired or invalid
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // Handle other errors
      const errorMessage = error.response.data?.error || error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(errorMessage));
    }
    
    // Network error
    return Promise.reject(new Error('Network error. Please check your connection.'));
  }
);

export default apiClient;
