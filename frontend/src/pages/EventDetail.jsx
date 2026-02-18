import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../api/eventService';
import bookingService from '../api/bookingService';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingTicket, setBookingTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const [eventData, ticketsData] = await Promise.all([
        eventService.getPublicEventById(id),
        eventService.getEventTickets(id)
      ]);
      setEvent(eventData.event);
      setTickets(ticketsData.tickets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBookTicket = (ticket) => {
    if (!user) {
      alert('Please login as an attendee to book tickets');
      navigate('/login');
      return;
    }

    if (user.role !== 'attendee') {
      alert('Only attendees can book tickets');
      return;
    }

    setBookingTicket(ticket);
    setQuantity(1);
  };

  const handleConfirmBooking = async () => {
    if (!bookingTicket) return;

    try {
      setBookingLoading(true);
      await bookingService.createBooking({
        ticket_id: bookingTicket.id,
        quantity: quantity
      });
      alert('Booking successful! Check your dashboard.');
      setBookingTicket(null);
      fetchEventDetails(); // Refresh to update availability
    } catch (err) {
      alert('Booking failed: ' + err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Event not found'}</p>
          <Link to="/" className="text-blue-600 hover:underline">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <Link to="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Events
          </Link>
          <div className="flex gap-4">
            {user ? (
              <Link
                to={user.role === 'organizer' ? '/organizer/dashboard' : '/attendee/dashboard'}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                  Sign In
                </Link>
                <Link
                  to="/register/attendee"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Event Info */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              event.status === 'published' 
                ? 'bg-green-100 text-green-800' 
                : event.status === 'draft'
                ? 'bg-gray-100 text-gray-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {event.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">📅</span>
                <div>
                  <p className="font-medium text-gray-900">Start Date</p>
                  <p className="text-gray-600">{new Date(event.start_time).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-2xl mr-3">⏰</span>
                <div>
                  <p className="font-medium text-gray-900">End Date</p>
                  <p className="text-gray-600">{new Date(event.end_time).toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">📍</span>
                <div>
                  <p className="font-medium text-gray-900">Location</p>
                  <p className="text-gray-600">{event.location}</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-2xl mr-3">🏢</span>
                <div>
                  <p className="font-medium text-gray-900">Organized By</p>
                  <p className="text-gray-600">{event.organizer?.organization_name || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">About This Event</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
          </div>
        </div>

        {/* Tickets Section */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Tickets</h2>
          
          {tickets.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No tickets available for this event.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">{ticket.name}</h3>
                    <span className="text-xl font-bold text-blue-600">${ticket.price}</span>
                  </div>
                  
                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    <p>
                      Available: <span className="font-medium">{ticket.available_quantity} / {ticket.total_quantity}</span>
                    </p>
                    {ticket.sale_start && (
                      <p>Sale Starts: {new Date(ticket.sale_start).toLocaleDateString()}</p>
                    )}
                    {ticket.sale_end && (
                      <p>Sale Ends: {new Date(ticket.sale_end).toLocaleDateString()}</p>
                    )}
                  </div>

                  <button
                    onClick={() => handleBookTicket(ticket)}
                    disabled={ticket.available_quantity === 0 || event.status !== 'published'}
                    className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {ticket.available_quantity === 0 ? 'Sold Out' : 'Book Now'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Booking Modal */}
      {bookingTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Book Tickets</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Ticket Type</p>
              <p className="text-lg font-semibold">{bookingTicket.name}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Price per Ticket</p>
              <p className="text-lg font-semibold">${bookingTicket.price}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                max={bookingTicket.available_quantity}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(bookingTicket.available_quantity, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Available: {bookingTicket.available_quantity}
              </p>
            </div>

            <div className="mb-6 p-3 bg-gray-50 rounded-md">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${(bookingTicket.price * quantity).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setBookingTicket(null)}
                disabled={bookingLoading}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={bookingLoading}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {bookingLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetail;