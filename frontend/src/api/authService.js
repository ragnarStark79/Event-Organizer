import apiClient from './axios';

// Authentication API service
const authService = {
  // Register as organizer — backend expects: { name, email, password, company_name }
  registerOrganizer: async (userData) => {
    const response = await apiClient.post('/auth/register-organizer', userData);
    return response.data;
  },

  // Register as attendee — backend expects: { name, email, password }
  registerAttendee: async (userData) => {
    const response = await apiClient.post('/auth/register-attendee', userData);
    return response.data;
  },

  // Register as admin (requires admin secret)
  registerAdmin: async (userData) => {
    const response = await apiClient.post('/auth/register-admin', userData);
    return response.data;
  },

  // Login — returns { access_token, user: { id, name, email, role, ... } }
  // Token persistence is handled by AuthContext, not here.
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },
};

export default authService;
