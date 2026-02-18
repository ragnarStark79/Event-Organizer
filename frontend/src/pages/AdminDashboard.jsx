import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { Button } from '../components/ui';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import adminService from '../api/adminService';

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (n) => (n ?? 0).toLocaleString();
const fmtMoney = (n) => `$${(n ?? 0).toFixed(2)}`;
const fmtDate = (s) => {
  if (!s) return '—';
  try { return new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
  catch { return s; }
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6">
    <div className="flex items-center gap-4">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  </div>
);

// ── Tab Button ────────────────────────────────────────────────────────────────
const Tab = ({ active, onClick, children, badge }) => (
  <button
    onClick={onClick}
    className={[
      'relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all',
      active
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
        : 'text-slate-600 hover:bg-slate-100',
    ].join(' ')}
  >
    {children}
    {badge > 0 && (
      <span className={`inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full text-xs font-bold ${active ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-700'}`}>
        {badge}
      </span>
    )}
  </button>
);

// ── Status Badge ──────────────────────────────────────────────────────────────
const Badge = ({ status }) => {
  const map = {
    pending:   'bg-amber-100 text-amber-700',
    approved:  'bg-emerald-100 text-emerald-700',
    verified:  'bg-emerald-100 text-emerald-700',
    rejected:  'bg-red-100 text-red-700',
    published: 'bg-sky-100 text-sky-700',
    draft:     'bg-slate-100 text-slate-600',
    cancelled: 'bg-red-100 text-red-600',
    admin:     'bg-rose-100 text-rose-700',
    organizer: 'bg-violet-100 text-violet-700',
    attendee:  'bg-sky-100 text-sky-700',
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold capitalize ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  );
};

// ── Empty State ───────────────────────────────────────────────────────────────
const Empty = ({ icon, title, sub }) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-4 text-3xl">{icon}</div>
    <h3 className="text-base font-semibold text-slate-900 mb-1">{title}</h3>
    <p className="text-sm text-slate-500">{sub}</p>
  </div>
);

// ── Row Skeleton ──────────────────────────────────────────────────────────────
const RowSkeleton = () => (
  <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-50">
    <div className="skeleton-shimmer h-9 w-9 rounded-full shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton-shimmer h-4 w-1/3 rounded-lg" />
      <div className="skeleton-shimmer h-3 w-1/2 rounded-lg" />
    </div>
    <div className="skeleton-shimmer h-6 w-20 rounded-lg" />
    <div className="skeleton-shimmer h-8 w-24 rounded-lg" />
  </div>
);

// ── Overview Tab ──────────────────────────────────────────────────────────────
const OverviewTab = ({ stats, analytics, loading }) => {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const ps = stats?.platform_stats ?? {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Total Users"    value={fmt(ps.total_users)}       sub={`${fmt(ps.total_organizers)} organizers`}  color="bg-sky-50" />
        <StatCard icon="📅" label="Total Events"   value={fmt(ps.total_events)}      sub={`${fmt(ps.published_events)} published`}    color="bg-violet-50" />
        <StatCard icon="🎫" label="Total Bookings" value={fmt(ps.total_bookings)}    sub={`${fmt(ps.confirmed_bookings)} confirmed`}  color="bg-indigo-50" />
        <StatCard icon="💰" label="Revenue"        value={fmtMoney(ps.total_revenue)} sub="from confirmed bookings"                  color="bg-emerald-50" />
      </div>

      {ps.pending_approvals > 0 && (
        <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
          <span className="text-2xl">⏳</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-900">
              {ps.pending_approvals} organizer {ps.pending_approvals === 1 ? 'application' : 'applications'} awaiting review
            </p>
            <p className="text-xs text-amber-700 mt-0.5">Switch to the Organizers tab to approve or reject.</p>
          </div>
        </div>
      )}

      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-50">
              <h3 className="text-sm font-semibold text-slate-900">Top Events by Bookings</h3>
            </div>
            {!analytics.top_events?.length ? (
              <Empty icon="📅" title="No events yet" sub="Events will appear here once created." />
            ) : (
              <div className="divide-y divide-slate-50">
                {analytics.top_events.slice(0, 5).map((e, i) => (
                  <div key={e.event_id} className="flex items-center gap-3 px-6 py-3.5">
                    <span className="text-xs font-bold text-slate-400 w-5 shrink-0">#{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{e.title}</p>
                      <p className="text-xs text-slate-400">{fmtMoney(e.revenue)} revenue</p>
                    </div>
                    <span className="text-sm font-semibold text-indigo-600">{fmt(e.bookings)} bookings</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-50">
              <h3 className="text-sm font-semibold text-slate-900">Top Organizers by Events</h3>
            </div>
            {!analytics.top_organizers?.length ? (
              <Empty icon="🏢" title="No organizers yet" sub="Organizers will appear here once verified." />
            ) : (
              <div className="divide-y divide-slate-50">
                {analytics.top_organizers.slice(0, 5).map((o, i) => (
                  <div key={o.organizer_id} className="flex items-center gap-3 px-6 py-3.5">
                    <span className="text-xs font-bold text-slate-400 w-5 shrink-0">#{i + 1}</span>
                    <div className="h-8 w-8 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-violet-600">{o.company_name?.[0]?.toUpperCase()}</span>
                    </div>
                    <p className="flex-1 text-sm font-medium text-slate-900 truncate">{o.company_name}</p>
                    <span className="text-sm font-semibold text-violet-600">{fmt(o.events)} events</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Organizers Tab ────────────────────────────────────────────────────────────
const OrganizersTab = () => {
  const { success, error: toastError } = useToast();
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [actionLoading, setActionLoading] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getOrganizers(filter);
      setOrganizers(data.organizers ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load organizers.');
    } finally {
      setLoading(false);
    }
  }, [filter, toastError]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async (id, action) => {
    setActionLoading((prev) => ({ ...prev, [id]: action }));
    try {
      await adminService.verifyOrganizer(id, action);
      success(action === 'approve' ? 'Organizer approved.' : 'Organizer rejected.');
      setOrganizers((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      toastError(err.message || 'Action failed.');
    } finally {
      setActionLoading((prev) => { const n = { ...prev }; delete n[id]; return n; });
    }
  };

  const FILTERS = [
    { label: 'Pending',  value: 'pending'  },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'All',      value: ''         },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-50">
        <h2 className="text-base font-semibold text-slate-900">Organizers</h2>
        <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
          {FILTERS.map((f) => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              className={['px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                filter === f.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div>{[1, 2, 3].map((i) => <RowSkeleton key={i} />)}</div>
      ) : organizers.length === 0 ? (
        <Empty icon="🏢" title="No organizers found" sub={`No ${filter || ''} organizer applications.`} />
      ) : (
        <div className="divide-y divide-slate-50">
          {organizers.map((org) => (
            <div key={org.id} className="flex items-start gap-4 px-6 py-5 hover:bg-slate-50/40 transition-colors">
              <div className="h-10 w-10 rounded-full bg-linear-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-sm">
                <span className="text-sm font-bold text-white">{org.user?.name?.[0]?.toUpperCase() ?? '?'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{org.user?.name ?? '—'}</p>
                <p className="text-xs text-slate-500 mt-0.5">{org.user?.email ?? '—'}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">🏢 {org.company_name}</span>
                  <span className="text-slate-400">{org.event_count ?? 0} events</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-0.5">
                <Badge status={org.verification_status} />
                {org.verification_status === 'pending' && (
                  <>
                    <Button variant="success" size="xs"
                      loading={actionLoading[org.id] === 'approve'}
                      disabled={!!actionLoading[org.id]}
                      onClick={() => handleAction(org.id, 'approve')}>
                      Approve
                    </Button>
                    <Button variant="danger" size="xs"
                      loading={actionLoading[org.id] === 'reject'}
                      disabled={!!actionLoading[org.id]}
                      onClick={() => handleAction(org.id, 'reject')}>
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Users Tab ─────────────────────────────────────────────────────────────────
const UsersTab = () => {
  const { success, error: toastError } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers(filter);
      setUsers(data.users ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [filter, toastError]);

  useEffect(() => { load(); }, [load]);

  const handleSuspend = async (user) => {
    const isSuspended = user.is_active === false;
    setActionLoading((prev) => ({ ...prev, [user.id]: true }));
    try {
      if (isSuspended) {
        await adminService.activateUser(user.id);
        success(`${user.name} has been activated.`);
        setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, is_active: true } : u));
      } else {
        await adminService.suspendUser(user.id);
        success(`${user.name} has been suspended.`);
        setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, is_active: false } : u));
      }
    } catch (err) {
      toastError(err.message || 'Action failed.');
    } finally {
      setActionLoading((prev) => { const n = { ...prev }; delete n[user.id]; return n; });
    }
  };

  const FILTERS = [
    { label: 'All',        value: ''          },
    { label: 'Attendees',  value: 'attendee'  },
    { label: 'Organizers', value: 'organizer' },
    { label: 'Admins',     value: 'admin'     },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-50">
        <h2 className="text-base font-semibold text-slate-900">Users</h2>
        <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
          {FILTERS.map((f) => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              className={['px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                filter === f.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div>{[1, 2, 3, 4].map((i) => <RowSkeleton key={i} />)}</div>
      ) : users.length === 0 ? (
        <Empty icon="👥" title="No users found" sub="No users match the selected filter." />
      ) : (
        <div className="divide-y divide-slate-50">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/40 transition-colors">
              <div className="h-9 w-9 rounded-full bg-linear-to-br from-slate-400 to-slate-600 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">{u.name?.[0]?.toUpperCase() ?? '?'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>
              <Badge status={u.role} />
              {u.role !== 'admin' && (
                <Button
                  variant={u.is_active === false ? 'secondary' : 'outline'}
                  size="xs"
                  loading={!!actionLoading[u.id]}
                  onClick={() => handleSuspend(u)}
                >
                  {u.is_active === false ? 'Activate' : 'Suspend'}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Events Tab ────────────────────────────────────────────────────────────────
const EventsTab = () => {
  const { error: toastError } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getEvents(filter);
      setEvents(data.events ?? []);
    } catch (err) {
      toastError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [filter, toastError]);

  useEffect(() => { load(); }, [load]);

  const FILTERS = [
    { label: 'All',       value: ''          },
    { label: 'Published', value: 'published' },
    { label: 'Draft',     value: 'draft'     },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-50">
        <h2 className="text-base font-semibold text-slate-900">All Events</h2>
        <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
          {FILTERS.map((f) => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              className={['px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                filter === f.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div>{[1, 2, 3, 4].map((i) => <RowSkeleton key={i} />)}</div>
      ) : events.length === 0 ? (
        <Empty icon="📅" title="No events found" sub="No events match the selected filter." />
      ) : (
        <div className="divide-y divide-slate-50">
          {events.map((ev) => (
            <div key={ev.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/40 transition-colors">
              <div className="h-9 w-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-base">📅</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{ev.title}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                  <span className="text-xs text-slate-500">{ev.organizer}</span>
                  <span className="text-xs text-slate-400">{ev.location}</span>
                  <span className="text-xs text-slate-400">{fmtDate(ev.start_time)}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-slate-500">{fmt(ev.bookings)} bookings</span>
                <Badge status={ev.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { error: toastError } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  const fetchOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const [dashData, analyticsData, pendingData] = await Promise.all([
        adminService.getDashboard(),
        adminService.getAnalytics(),
        adminService.getPendingOrganizers(),
      ]);
      setStats(dashData);
      setAnalytics(analyticsData);
      setPendingCount((pendingData.organizers ?? []).length);
    } catch (err) {
      toastError(err.message || 'Failed to load dashboard data.');
    } finally {
      setOverviewLoading(false);
    }
  }, [toastError]);

  useEffect(() => { fetchOverview(); }, [fetchOverview]);

  const TABS = [
    { id: 'overview',   label: 'Overview'    },
    { id: 'organizers', label: 'Organizers', badge: pendingCount },
    { id: 'users',      label: 'Users'       },
    { id: 'events',     label: 'Events'      },
  ];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Platform overview, organizer approvals, users and events.</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mb-6 bg-white border border-slate-100 rounded-2xl p-1.5 shadow-[0_1px_3px_0_rgb(0_0_0/0.05)] w-fit">
        {TABS.map((t) => (
          <Tab key={t.id} active={activeTab === t.id} badge={t.badge} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </Tab>
        ))}
      </div>

      {activeTab === 'overview'   && <OverviewTab stats={stats} analytics={analytics} loading={overviewLoading} />}
      {activeTab === 'organizers' && <OrganizersTab />}
      {activeTab === 'users'      && <UsersTab />}
      {activeTab === 'events'     && <EventsTab />}
    </DashboardLayout>
  );
};

export default AdminDashboard;