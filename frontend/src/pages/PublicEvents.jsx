import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import eventService from '../api/eventService';

// ── Navbar ────────────────────────────────────────────────────────────────────
const Navbar = ({ user, role }) => {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardLink =
    role === 'admin'     ? '/admin/dashboard'     :
    role === 'organizer' ? '/organizer/dashboard' :
    role === 'attendee'  ? '/attendee/dashboard'  : null;

  return (
    <header className={`sticky top-0 z-40 transition-all duration-200 ${
      scrolled ? 'bg-white/90 backdrop-blur shadow-sm shadow-slate-200/80 border-b border-slate-100' : 'bg-white border-b border-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-linear-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-200">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-bold text-slate-900 tracking-tight">Eventify</span>
          </Link>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden sm:block text-sm text-slate-500 mr-1">
                  Hi, {user.name?.split(' ')[0]}
                </span>
                <Link
                  to={dashboardLink}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-200"
                >
                  Dashboard
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register/attendee"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-200"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

// ── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    published: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    draft:     'bg-slate-100 text-slate-500 border border-slate-200',
    completed: 'bg-sky-50 text-sky-700 border border-sky-100',
    cancelled: 'bg-red-50 text-red-700 border border-red-100',
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${map[status] ?? 'bg-slate-100 text-slate-500'}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

// ── Event Card ────────────────────────────────────────────────────────────────
const EventCard = ({ event }) => (
  <Link
    to={`/events/${event.id}`}
    className="group bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] hover:shadow-[0_10px_25px_-5px_rgb(0_0_0/0.1)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
  >
    {/* Color band */}
    <div className="h-2 bg-linear-to-r from-indigo-500 to-violet-500 shrink-0" />

    <div className="flex-1 p-5 flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 flex-1 group-hover:text-indigo-600 transition-colors">
          {event.title}
        </h3>
        <StatusBadge status={event.status} />
      </div>

      {/* Description */}
      <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed flex-1">
        {event.description}
      </p>

      {/* Meta */}
      <div className="space-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{new Date(event.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{event.location}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
        <span className="text-xs text-slate-400 truncate max-w-[60%]">
          {event.organizer?.organization_name ?? event.organizer?.company_name ?? 'Organizer'}
        </span>
        <span className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700 flex items-center gap-1">
          View details
          <svg className="w-3 h-3 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </div>
  </Link>
);

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyState = ({ onClear }) => (
  <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
    <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
      <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <h3 className="text-lg font-semibold text-slate-900 mb-1">No events found</h3>
    <p className="text-sm text-slate-500 max-w-xs mb-5">Try adjusting your search or clearing filters to see more results.</p>
    <button
      onClick={onClear}
      className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
    >
      Clear filters
    </button>
  </div>
);

// ── Pagination ────────────────────────────────────────────────────────────────
const Pagination = ({ page, totalPages, onPrev, onNext, loading }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 mt-10">
      <button
        onClick={onPrev}
        disabled={page === 1 || loading}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Prev
      </button>
      <span className="text-sm text-slate-500 font-medium px-2">
        Page <span className="text-slate-900 font-bold">{page}</span> of {totalPages}
      </span>
      <button
        onClick={onNext}
        disabled={page === totalPages || loading}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Next
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const PublicEvents = () => {
  const { user, role } = useAuth();
  const [events, setEvents]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState('');
  const [location, setLocation]     = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const searchRef = useRef(null);

  const fetchEvents = useCallback(async (p = 1, q = '', loc = '') => {
    setLoading(true);
    try {
      let data;
      if (q || loc) {
        const params = { page: p, per_page: 12 };
        if (q)   params.query    = q;
        if (loc) params.location = loc;
        params.status = 'published';
        data = await eventService.searchEvents(params);
      } else {
        data = await eventService.getPublicEvents(p, 12);
      }
      setEvents(data.events ?? []);
      setTotalPages(data.total_pages ?? 1);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(page, search, location); }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEvents(1, search, location);
  };

  const handleClear = () => {
    setSearch('');
    setLocation('');
    setPage(1);
    fetchEvents(1, '', '');
  };

  const hasFilters = search || location;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={user} role={role} />

      {/* ── Hero ── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5 border border-indigo-100">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              Live events near you
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 leading-tight tracking-tight mb-4">
              Discover events<br />
              <span className="gradient-text">you'll love</span>
            </h1>
            <p className="text-lg text-slate-500 leading-relaxed mb-8 max-w-lg">
              Browse thousands of events — from conferences to concerts — and book your spot in seconds.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search events, topics…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all"
                />
              </div>
              <div className="relative sm:w-44">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-200 shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm font-medium text-slate-700">
              {loading ? 'Loading events…' : `${events.length} event${events.length !== 1 ? 's' : ''} found`}
            </p>
            {hasFilters && !loading && (
              <button
                onClick={handleClear}
                className="mt-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                ✕ Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <EventCardSkeleton key={i} />)
            : events.length === 0
              ? <EmptyState onClear={handleClear} />
              : events.map((ev) => <EventCard key={ev.id} event={ev} />)
          }
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          loading={loading}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-linear-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-slate-700">Eventify</span>
          </div>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} Eventify. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/register/organizer" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Host an event</Link>
            <Link to="/register/attendee"  className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Sign up</Link>
            <Link to="/login"              className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicEvents;
