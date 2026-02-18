import apiClient from './axios';

// Authentication API service
const authService = {
  // Register as organizer
  registerOrganizer: async (userData) => {
    const response = await apiClient.post('/auth/register-organizer', userData);
    return response.data;
  },

  // Register as attendee
  registerAttendee: async (userData) => {
    const response = await apiClient.post('/auth/register-attendee', userData);
    return response.data;
  },

  // Register as admin (requires admin secret)
  registerAdmin: async (userData) => {
    const response = await apiClient.post('/auth/register-admin', userData);
    return response.data;
  },

  // Login
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

export default authService;
