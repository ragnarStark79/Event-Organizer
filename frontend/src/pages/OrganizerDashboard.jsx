import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { Button } from '../components/ui';
import { StatCardSkeleton, DashboardSkeleton } from '../components/ui/Skeleton';
import eventService from '../api/eventService';

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6">
    <div className="flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <span className="text-xl">{icon}</span>
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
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
    <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

// ── Event Row ─────────────────────────────────────────────────────────────────
const EventRow = ({ event, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(event.id);
    setDeleting(false);
  };

  return (
    <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors group">
      {/* Date badge */}
      <div className="shrink-0 w-12 h-12 rounded-xl bg-violet-50 border border-violet-100 flex flex-col items-center justify-center">
        <span className="text-xs font-bold text-violet-500 uppercase leading-none">
          {new Date(event.start_time).toLocaleString('en', { month: 'short' })}
        </span>
        <span className="text-lg font-bold text-violet-700 leading-none">
          {new Date(event.start_time).getDate()}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="text-sm font-semibold text-slate-900 truncate">{event.title}</h4>
          <StatusBadge status={event.status} />
        </div>
        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {event.location}
        </p>
      </div>

      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link to={`/organizer/events/${event.id}/edit`}>
          <Button variant="outline" size="xs">Edit</Button>
        </Link>
        <Button
          variant="ghost"
          size="xs"
          loading={deleting}
          onClick={handleDelete}
          className="text-red-500 hover:text-red-700 hover:bg-red-50"
        >
          Delete
        </Button>
      </div>
    </div>
  );
};

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyEvents = ({ canCreate }) => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
    <div className="h-16 w-16 rounded-2xl bg-violet-50 flex items-center justify-center mb-4">
      <span className="text-3xl">📅</span>
    </div>
    <h3 className="text-lg font-semibold text-slate-900 mb-1">No events yet</h3>
    <p className="text-sm text-slate-500 max-w-xs mb-6">
      {canCreate
        ? 'Create your first event and start selling tickets today.'
        : 'Your account is pending admin verification before you can create events.'}
    </p>
    {canCreate && (
      <Link to="/organizer/events/create">
        <Button variant="gradient" size="md">Create Your First Event</Button>
      </Link>
    )}
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────────
const OrganizerDashboard = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [dashboard, setDashboard] = useState(null);
  const [events, setEvents]       = useState([]);
  const [loading, setLoading]     = useState(true);

  const isVerified = user?.organizer_status === 'verified';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [dash, evts] = await Promise.all([
        eventService.getOrganizerDashboard(),
        eventService.getOrganizerEvents(),
      ]);
      setDashboard(dash);
      setEvents(evts.events ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (eventId) => {
    try {
      await eventService.deleteEvent(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      success('Event deleted successfully.');
    } catch (err) {
      toastError(err.message || 'Failed to delete event.');
    }
  };

  return (
    <DashboardLayout>
      {/* Page header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Organizer Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome back, {user?.name?.split(' ')[0]}.
            {!isVerified && (
              <span className="ml-2 inline-flex items-center gap-1 text-amber-600 font-medium">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Account pending verification
              </span>
            )}
          </p>
        </div>
        {isVerified && (
          <Link to="/organizer/events/create" className="shrink-0">
            <Button variant="gradient" size="md"
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              New Event
            </Button>
          </Link>
        )}
      </div>

      {/* Pending verification banner */}
      {!isVerified && (
        <div className="flex items-start gap-3 rounded-2xl bg-amber-50 border border-amber-100 px-5 py-4 mb-8">
          <svg className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800">Account status: {user?.organizer_status ?? 'Pending'}</p>
            <p className="text-sm text-amber-700 mt-0.5">
              An admin will review your application. You'll be able to create and publish events once approved.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {loading ? (
          [1, 2, 3].map((i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon="📅" label="Total Events"    value={dashboard?.total_events ?? 0}   color="bg-violet-50" />
            <StatCard icon="🎫" label="Total Bookings"  value={dashboard?.total_bookings ?? 0}  color="bg-sky-50" />
            <StatCard icon="💰" label="Total Revenue"   value={`$${(dashboard?.total_revenue ?? 0).toFixed(2)}`} color="bg-emerald-50" />
          </>
        )}
      </div>

      {/* Events list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
          <div>
            <h2 className="text-base font-semibold text-slate-900">My Events</h2>
            {!loading && <p className="text-xs text-slate-400 mt-0.5">{events.length} total</p>}
          </div>
          {isVerified && (
            <Link to="/organizer/events/create">
              <Button variant="outline" size="sm">+ Create Event</Button>
            </Link>
          )}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : events.length === 0 ? (
          <EmptyEvents canCreate={isVerified} />
        ) : (
          <div>
            {events.map((event) => (
              <EventRow key={event.id} event={event} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default OrganizerDashboard;
