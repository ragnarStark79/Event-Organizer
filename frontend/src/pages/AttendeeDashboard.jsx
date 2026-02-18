import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { Button } from '../components/ui';
import { BookingCardSkeleton, StatCardSkeleton } from '../components/ui/Skeleton';
import bookingService from '../api/bookingService';

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6">
    <div className="flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <span className="text-xl">{icon}</span>
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  </div>
);

// ── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    confirmed: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    cancelled: 'bg-red-50 text-red-700 border border-red-100',
    pending:   'bg-amber-50 text-amber-700 border border-amber-100',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyBookings = () => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
    <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
      <span className="text-3xl">🎫</span>
    </div>
    <h3 className="text-lg font-semibold text-slate-900 mb-1">No bookings yet</h3>
    <p className="text-sm text-slate-500 max-w-xs mb-6">
      You haven't booked any events. Discover what's happening near you.
    </p>
    <Link to="/">
      <Button variant="gradient" size="md">Browse Events</Button>
    </Link>
  </div>
);

// ── Booking Row ───────────────────────────────────────────────────────────────
const BookingRow = ({ booking, onCancel }) => {
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    setCancelling(true);
    await onCancel(booking.id);
    setCancelling(false);
  };

  return (
    <div className="flex items-start gap-4 p-5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
      {/* Date badge */}
      <div className="shrink-0 w-12 h-12 rounded-xl bg-indigo-50 flex flex-col items-center justify-center border border-indigo-100">
        <span className="text-xs font-bold text-indigo-600 uppercase leading-none">
          {new Date(booking.event?.start_time).toLocaleString('en', { month: 'short' })}
        </span>
        <span className="text-lg font-bold text-indigo-700 leading-none">
          {new Date(booking.event?.start_time).getDate()}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-slate-900 truncate">
          {booking.event?.title ?? 'Event'}
        </h4>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {booking.event?.location ?? '—'}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
            {booking.quantity} ticket{booking.quantity !== 1 ? 's' : ''} · ${booking.total_price}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <StatusBadge status={booking.status} />
          <span className="text-xs text-slate-400">
            Booked {new Date(booking.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      {booking.status === 'confirmed' && (
        <Button
          variant="ghost"
          size="xs"
          loading={cancelling}
          onClick={handleCancel}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0"
        >
          Cancel
        </Button>
      )}
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const AttendeeDashboard = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await bookingService.getMyBookings();
      setBookings(data.bookings ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleCancelBooking = async (bookingId) => {
    try {
      await bookingService.cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ));
      success('Booking cancelled successfully.');
    } catch (err) {
      toastError(err.message || 'Failed to cancel booking.');
    }
  };

  const confirmed  = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelled  = bookings.filter((b) => b.status === 'cancelled').length;
  const totalSpent = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((s, b) => s + (b.total_price ?? 0), 0);

  return (
    <DashboardLayout>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 mt-1">Here's an overview of your tickets and upcoming events.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {loading ? (
          [1, 2, 3].map((i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon="🎫" label="Total Bookings"    value={bookings.length}   color="bg-indigo-50" />
            <StatCard icon="✅" label="Confirmed Tickets" value={confirmed}          color="bg-emerald-50" />
            <StatCard icon="💳" label="Total Spent"       value={`$${totalSpent.toFixed(2)}`} color="bg-violet-50" />
          </>
        )}
      </div>

      {/* Bookings list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
          <div>
            <h2 className="text-base font-semibold text-slate-900">My Bookings</h2>
            {!loading && (
              <p className="text-xs text-slate-400 mt-0.5">{bookings.length} total</p>
            )}
          </div>
          <Link to="/">
            <Button variant="outline" size="sm">Browse Events</Button>
          </Link>
        </div>

        {loading ? (
          <div>
            {[1, 2, 3, 4].map((i) => <BookingCardSkeleton key={i} />)}
          </div>
        ) : bookings.length === 0 ? (
          <EmptyBookings />
        ) : (
          <div>
            {bookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} onCancel={handleCancelBooking} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AttendeeDashboard;
