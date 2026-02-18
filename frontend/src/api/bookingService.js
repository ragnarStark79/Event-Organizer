import apiClient from './axios';

// Booking API service
const bookingService = {
  // Book tickets (attendee)
  createBooking: async (bookingData) => {
    const response = await apiClient.post('/attendee/book', bookingData);
    return response.data;
  },

  // Get all bookings for current attendee
  getMyBookings: async () => {
    const response = await apiClient.get('/attendee/bookings');
    return response.data;
  },

  // Get booking by ID
  getBookingById: async (bookingId) => {
    const response = await apiClient.get(`/attendee/bookings/${bookingId}`);
    return response.data;
  },

  // Cancel booking
  cancelBooking: async (bookingId) => {
    const response = await apiClient.delete(`/attendee/bookings/${bookingId}`);
    return response.data;
  },

  // Get attendee dashboard
  getAttendeeDashboard: async () => {
    const response = await apiClient.get('/attendee/dashboard');
    return response.data;
  },
};

export default bookingService;
