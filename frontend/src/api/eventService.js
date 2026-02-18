import apiClient from './axios';

// Event API service
const eventService = {
  // Public endpoints
  getPublicEvents: async (page = 1, perPage = 10) => {
    const response = await apiClient.get(`/public/events?page=${page}&per_page=${perPage}`);
    return response.data;
  },

  getPublicEventById: async (eventId) => {
    const response = await apiClient.get(`/public/events/${eventId}`);
    return response.data;
  },

  searchEvents: async (params) => {
    const response = await apiClient.get('/public/events/search', { params });
    return response.data;
  },

  getEventTickets: async (eventId) => {
    const response = await apiClient.get(`/public/events/${eventId}/tickets`);
    return response.data;
  },

  // Organizer endpoints
  getOrganizerDashboard: async () => {
    const response = await apiClient.get('/organizer/dashboard');
    return response.data;
  },

  getOrganizerEvents: async () => {
    const response = await apiClient.get('/organizer/events');
    return response.data;
  },

  getOrganizerEventById: async (eventId) => {
    const response = await apiClient.get(`/organizer/events/${eventId}`);
    return response.data;
  },

  createEvent: async (eventData) => {
    const response = await apiClient.post('/organizer/events', eventData);
    return response.data;
  },

  updateEvent: async (eventId, eventData) => {
    const response = await apiClient.put(`/organizer/events/${eventId}`, eventData);
    return response.data;
  },

  deleteEvent: async (eventId) => {
    const response = await apiClient.delete(`/organizer/events/${eventId}`);
    return response.data;
  },

  // Ticket management
  createTicket: async (eventId, ticketData) => {
    const response = await apiClient.post(`/organizer/events/${eventId}/tickets`, ticketData);
    return response.data;
  },

  getEventTicketsOrganizer: async (eventId) => {
    const response = await apiClient.get(`/organizer/events/${eventId}/tickets`);
    return response.data;
  },

  updateTicket: async (ticketId, ticketData) => {
    const response = await apiClient.put(`/organizer/tickets/${ticketId}`, ticketData);
    return response.data;
  },
};

export default eventService;
