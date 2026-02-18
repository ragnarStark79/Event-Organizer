import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui';
import eventService from '../api/eventService';
import bookingService from '../api/bookingService';

// ── Skeleton ──────────────────────────────────────────────────────────────────
const S = ({ className }) => <div className={`skeleton-shimmer rounded-xl ${className}`} />;

const EventDetailSkeleton = () => (
  <div className="space-y-6">
    <S className="h-10 w-2/3" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => <S key={i} className="h-16" />)}
    </div>
    <S className="h-32" />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => <S key={i} className="h-48" />)}
    </div>
  </div>
);

// ── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    published: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    draft:     'bg-slate-100 text-slate-600 border border-slate-200',
    completed: 'bg-sky-50 text-sky-700 border border-sky-100',
    cancelled: 'bg-red-50 text-red-700 border border-red-100',
  };
  return (
    <span className={`inline-flex px-3 py-1 rounded-lg text-sm font-semibold ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

// ── Info Row ──────────────────────────────────────────────────────────────────
const InfoRow = ({ iconPath, label, value }) => (
  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
    <div className="h-8 w-8 rounded-lg bg-white border border-slate-100 shadow-sm flex items-center justify-center shrink-0 mt-0.5">
      <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
      </svg>
    </div>
    <div>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-sm text-slate-900 font-semibold mt-0.5">{value}</p>
    </div>
  </div>
);

// ── Ticket Card ───────────────────────────────────────────────────────────────
const TicketCard = ({ ticket, onBook, eventPublished }) => {
  const soldOut = ticket.available_quantity === 0;
  const canBook = eventPublished && !soldOut;

  return (
    <div className={`bg-white rounded-2xl border p-5 flex flex-col gap-4 transition-all duration-200 ${
      canBook ? 'border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] hover:shadow-[0_10px_25px_-5px_rgb(0_0_0/0.1)] hover:-translate-y-0.5' : 'border-slate-100 opacity-60'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold text-slate-900 text-sm">{ticket.name}</h4>
          {ticket.description && (
            <p className="text-xs text-slate-500 mt-0.5">{ticket.description}</p>
          )}
        </div>
        <span className="text-xl font-bold text-indigo-600 shrink-0">${ticket.price}</span>
      </div>

      <div className="space-y-1.5 text-xs text-slate-500">
        <div className="flex items-center justify-between">
          <span>Available</span>
          <span className={`font-semibold ${soldOut ? 'text-red-500' : 'text-slate-700'}`}>
            {soldOut ? 'Sold out' : `${ticket.available_quantity} / ${ticket.total_quantity}`}
          </span>
        </div>
        {ticket.sale_start && (
          <div className="flex items-center justify-between">
            <span>Sale starts</span>
            <span className="font-medium text-slate-700">{new Date(ticket.sale_start).toLocaleDateString()}</span>
          </div>
        )}
        {ticket.sale_end && (
          <div className="flex items-center justify-between">
            <span>Sale ends</span>
            <span className="font-medium text-slate-700">{new Date(ticket.sale_end).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      {/* Availability bar */}
      {!soldOut && ticket.total_quantity > 0 && (
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-linear-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
            style={{ width: `${100 - (ticket.available_quantity / ticket.total_quantity) * 100}%` }}
          />
        </div>
      )}

      <Button
        variant={canBook ? 'gradient' : 'secondary'}
        size="md"
        fullWidth
        disabled={!canBook}
        onClick={() => canBook && onBook(ticket)}
      >
        {soldOut ? 'Sold Out' : !eventPublished ? 'Not Available' : 'Book Now'}
      </Button>
    </div>
  );
};

// ── Booking Modal ─────────────────────────────────────────────────────────────
const BookingModal = ({ ticket, onConfirm, onClose, loading }) => {
  const [quantity, setQuantity] = useState(1);
  const max = ticket?.available_quantity ?? 1;
  const total = ((ticket?.price ?? 0) * quantity).toFixed(2);

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={!loading ? onClose : undefined}
      />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-[0_25px_80px_-20px_rgb(0_0_0/0.25)] w-full max-w-sm overflow-hidden animate-[scale-in_0.2s_cubic-bezier(0.16,1,0.3,1)]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-50">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Book Tickets</h3>
            <button
              onClick={onClose}
              disabled={loading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Ticket info */}
          <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl border border-indigo-100">
            <div>
              <p className="text-xs text-indigo-500 font-medium">Ticket type</p>
              <p className="text-sm font-bold text-indigo-900 mt-0.5">{ticket.name}</p>
            </div>
            <span className="text-xl font-bold text-indigo-600">${ticket.price}</span>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Quantity
              <span className="ml-2 text-xs text-slate-400 font-normal">
                (max {max})
              </span>
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="h-10 w-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-bold text-lg"
              >
                −
              </button>
              <span className="flex-1 text-center text-lg font-bold text-slate-900">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(max, q + 1))}
                disabled={quantity >= max}
                className="h-10 w-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-bold text-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-sm text-slate-600 font-medium">Total amount</span>
            <span className="text-2xl font-bold text-slate-900">${total}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <Button variant="outline" size="md" fullWidth onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="gradient" size="md" fullWidth loading={loading} onClick={() => onConfirm(ticket, quantity)}>
            {loading ? 'Booking…' : 'Confirm Booking'}
          </Button>
        </div>
      </div>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { success, error: toastError, info } = useToast();

  const [event, setEvent]             = useState(null);
  const [tickets, setTickets]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [bookingTicket, setBookingTicket] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const dashboardLink =
    role === 'admin'     ? '/admin/dashboard'     :
    role === 'organizer' ? '/organizer/dashboard' :
    role === 'attendee'  ? '/attendee/dashboard'  : null;

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      const [evtData, tktData] = await Promise.all([
        eventService.getPublicEventById(id),
        eventService.getEventTickets(id),
      ]);
      setEvent(evtData.event);
      setTickets(tktData.tickets ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load event.');
    } finally {
      setLoading(false);
    }
  }, [id, toastError]);

  useEffect(() => { fetchDetails(); }, [fetchDetails]);

  const handleBook = (ticket) => {
    if (!user) {
      info('Please sign in to book tickets.');
      navigate('/login');
      return;
    }
    if (role !== 'attendee') {
      info('Only attendees can book tickets.');
      return;
    }
    setBookingTicket(ticket);
  };

  const handleConfirmBooking = async (ticket, quantity) => {
    setBookingLoading(true);
    try {
      await bookingService.createBooking({ ticket_id: ticket.id, quantity });
      success(`🎉 Booked ${quantity} ticket${quantity !== 1 ? 's' : ''}! Check your dashboard.`);
      setBookingTicket(null);
      fetchDetails(); // refresh availability
    } catch (err) {
      toastError(err.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Topbar ── */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-100 shadow-sm shadow-slate-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            All Events
          </Link>
          <div className="flex items-center gap-2">
            {user ? (
              <Link to={dashboardLink}>
                <Button variant="primary" size="sm">My Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Sign in</Button>
                </Link>
                <Link to="/register/attendee">
                  <Button variant="gradient" size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <EventDetailSkeleton />
        ) : !event ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-16 w-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Event not found</h2>
            <Link to="/">
              <Button variant="outline" size="md">Back to Events</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8 page-enter">
            {/* ── Event header ── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
              {/* Color band */}
              <div className="h-2 bg-linear-to-r from-indigo-500 to-violet-600" />
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight flex-1">
                    {event.title}
                  </h1>
                  <StatusBadge status={event.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  <InfoRow
                    iconPath="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    label="Starts"
                    value={new Date(event.start_time).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}
                  />
                  <InfoRow
                    iconPath="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    label="Ends"
                    value={new Date(event.end_time).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}
                  />
                  <InfoRow
                    iconPath="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    label="Location"
                    value={event.location}
                  />
                  <InfoRow
                    iconPath="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 00-1-1h-2a1 1 0 00-1 1v5m4 0H9"
                    label="Organized by"
                    value={event.organizer?.organization_name ?? event.organizer?.company_name ?? 'Organizer'}
                  />
                </div>

                <div className="border-t border-slate-50 pt-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-3">About this event</h2>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{event.description}</p>
                </div>
              </div>
            </div>

            {/* ── Tickets ── */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Available Tickets</h2>
                <span className="text-sm text-slate-400">{tickets.length} type{tickets.length !== 1 ? 's' : ''}</span>
              </div>

              {tickets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-12 flex flex-col items-center text-center">
                  <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-3">
                    <span className="text-2xl">🎫</span>
                  </div>
                  <p className="text-sm text-slate-500">No tickets available for this event yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tickets.map((ticket) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      onBook={handleBook}
                      eventPublished={event.status === 'published'}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ── Booking Modal ── */}
      {bookingTicket && (
        <BookingModal
          ticket={bookingTicket}
          onConfirm={handleConfirmBooking}
          onClose={() => !bookingLoading && setBookingTicket(null)}
          loading={bookingLoading}
        />
      )}
    </div>
  );
};

export default EventDetail;