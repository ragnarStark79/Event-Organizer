import apiClient from './axios';

// Admin API service
const adminService = {
  // GET /admin/dashboard  → { platform_stats: { ... } }
  getDashboard: async () => {
    const response = await apiClient.get('/admin/dashboard');
    return response.data;
  },

  // GET /admin/organizers?status=pending  → { organizers: [...] }
  getPendingOrganizers: async () => {
    const response = await apiClient.get('/admin/organizers', { params: { status: 'pending' } });
    return response.data;
  },

  // GET /admin/organizers  (all, with optional status filter)
  getOrganizers: async (status = '') => {
    const params = status ? { status } : {};
    const response = await apiClient.get('/admin/organizers', { params });
    return response.data;
  },

  // PUT /admin/organizers/:id/verify  body: { action: "approve" | "reject" }
  verifyOrganizer: async (organizerId, action) => {
    const response = await apiClient.put(`/admin/organizers/${organizerId}/verify`, { action });
    return response.data;
  },

  // GET /admin/users?role=...
  getUsers: async (role = '', page = 1) => {
    const params = { page, per_page: 20 };
    if (role) params.role = role;
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },

  // PUT /admin/users/:id/suspend  body: { action: "suspend" | "activate" }
  suspendUser: async (userId) => {
    const response = await apiClient.put(`/admin/users/${userId}/suspend`, { action: 'suspend' });
    return response.data;
  },

  // PUT /admin/users/:id/suspend  body: { action: "suspend" | "activate" }
  activateUser: async (userId) => {
    const response = await apiClient.put(`/admin/users/${userId}/suspend`, { action: 'activate' });
    return response.data;
  },

  // GET /admin/events?status=...
  getEvents: async (status = '', page = 1) => {
    const params = { page, per_page: 20 };
    if (status) params.status = status;
    const response = await apiClient.get('/admin/events', { params });
    return response.data;
  },

  // GET /admin/analytics
  getAnalytics: async () => {
    const response = await apiClient.get('/admin/analytics');
    return response.data;
  },
};

export default adminService;
