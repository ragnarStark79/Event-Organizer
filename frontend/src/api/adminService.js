import apiClient from './axios';

// Admin API service
const adminService = {
  // Get admin dashboard stats
  getDashboard: async () => {
    const response = await apiClient.get('/admin/dashboard');
    return response.data;
  },

  // Get platform statistics
  getStats: async () => {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  },

  // Get pending organizers
  getPendingOrganizers: async () => {
    const response = await apiClient.get('/admin/organizers/pending');
    return response.data;
  },

  // Verify organizer
  verifyOrganizer: async (organizerId, status) => {
    const response = await apiClient.put(`/admin/organizers/${organizerId}/verify`, { status });
    return response.data;
  },

  // Suspend user
  suspendUser: async (userId) => {
    const response = await apiClient.put(`/admin/users/${userId}/suspend`);
    return response.data;
  },

  // Activate user
  activateUser: async (userId) => {
    const response = await apiClient.put(`/admin/users/${userId}/activate`);
    return response.data;
  },
};

export default adminService;
