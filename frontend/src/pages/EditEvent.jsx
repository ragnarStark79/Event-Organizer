import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../api/eventService';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    start_time: '',
    end_time: '',
    status: 'draft'
  });
  const [ticketForm, setTicketForm] = useState({
    name: '',
    price: '',
    total_quantity: '',
    sale_start: '',
    sale_end: ''
  });
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchEventData();
  }, [id]);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      const [eventData, ticketsData] = await Promise.all([
        eventService.getOrganizerEventById(id),
        eventService.getEventTicketsOrganizer(id)
      ]);
      
      const evt = eventData.event;
      setEvent(evt);
      setTickets(ticketsData.tickets || []);
      
      // Format dates for datetime-local input
      setFormData({
        name: evt.name,
        description: evt.description,
        location: evt.location,
        start_time: evt.start_time.slice(0, 16),
        end_time: evt.end_time.slice(0, 16),
        status: evt.status
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleTicketChange = (e) => {
    setTicketForm({
      ...ticketForm,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await eventService.updateEvent(id, formData);
      alert('Event updated successfully!');
      fetchEventData();
    } catch (err) {
      setError(err.message || 'Failed to update event');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTicket = async (e) => {
    e.preventDefault();
    
    try {
      await eventService.createTicket(id, {
        name: ticketForm.name,
        price: parseFloat(ticketForm.price),
        total_quantity: parseInt(ticketForm.total_quantity),
        sale_start: ticketForm.sale_start || null,
        sale_end: ticketForm.sale_end || null
      });
      
      alert('Ticket added successfully!');
      setTicketForm({
        name: '',
        price: '',
        total_quantity: '',
        sale_start: '',
        sale_end: ''
      });
      setShowTicketForm(false);
      fetchEventData();
    } catch (err) {
      alert('Failed to add ticket: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link to="/organizer/dashboard" className="text-blue-600 hover:underline">
            Back to Dashboard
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
          <h1 className="text-2xl font-bold text-gray-900">Edit Event</h1>
          <Link
            to="/organizer/dashboard"
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Details Form */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Event Details</h2>
              
              {error && (
                <div className="mb-6 rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <form onSubmit={handleUpdateEvent} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Event Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows="6"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                    Location
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="start_time" className="block text-sm font-medium text-gray-700">
                      Start Date & Time
                    </label>
                    <input
                      id="start_time"
                      name="start_time"
                      type="datetime-local"
                      required
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      value={formData.start_time}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label htmlFor="end_time" className="block text-sm font-medium text-gray-700">
                      End Date & Time
                    </label>
                    <input
                      id="end_time"
                      name="end_time"
                      type="datetime-local"
                      required
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      value={formData.end_time}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>

          {/* Ticket Management */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Tickets</h2>
                <button
                  onClick={() => setShowTicketForm(!showTicketForm)}
                  className="px-3 py-1 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  {showTicketForm ? 'Cancel' : '+ Add'}
                </button>
              </div>

              {/* Add Ticket Form */}
              {showTicketForm && (
                <form onSubmit={handleAddTicket} className="mb-6 p-4 bg-gray-50 rounded-md space-y-3">
                  <div>
                    <input
                      name="name"
                      type="text"
                      required
                      placeholder="Ticket Name (e.g., VIP)"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      value={ticketForm.name}
                      onChange={handleTicketChange}
                    />
                  </div>
                  <div>
                    <input
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      placeholder="Price"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      value={ticketForm.price}
                      onChange={handleTicketChange}
                    />
                  </div>
                  <div>
                    <input
                      name="total_quantity"
                      type="number"
                      min="1"
                      required
                      placeholder="Quantity"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      value={ticketForm.total_quantity}
                      onChange={handleTicketChange}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Add Ticket
                  </button>
                </form>
              )}

              {/* Tickets List */}
              <div className="space-y-3">
                {tickets.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No tickets yet</p>
                ) : (
                  tickets.map((ticket) => (
                    <div key={ticket.id} className="p-3 border rounded-md">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-900">{ticket.name}</h3>
                        <span className="text-lg font-bold text-blue-600">${ticket.price}</span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>Available: {ticket.available_quantity} / {ticket.total_quantity}</p>
                        <p>Sold: {ticket.total_quantity - ticket.available_quantity}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EditEvent;
