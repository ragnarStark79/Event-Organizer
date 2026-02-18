import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// ── Icon components ────────────────────────────────────────────────────────────
const Icon = ({ path, className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

const ICONS = {
  dashboard:  'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  events:     'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  tickets:    'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z',
  browse:     'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
  users:      'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  analytics:  'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  logout:     'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  menu:       'M4 6h16M4 12h16M4 18h16',
  close:      'M6 18L18 6M6 6l12 12',
  add:        'M12 4v16m8-8H4',
  chevronR:   'M9 5l7 7-7 7',
};

// ── Nav config per role ────────────────────────────────────────────────────────
const NAV = {
  attendee: [
    { label: 'Dashboard',     to: '/attendee/dashboard',  icon: ICONS.dashboard },
    { label: 'Browse Events', to: '/',                    icon: ICONS.browse },
    { label: 'My Tickets',    to: '/attendee/dashboard',  icon: ICONS.tickets },
  ],
  organizer: [
    { label: 'Dashboard',     to: '/organizer/dashboard',        icon: ICONS.dashboard },
    { label: 'My Events',     to: '/organizer/dashboard',        icon: ICONS.events },
    { label: 'Create Event',  to: '/organizer/events/create',    icon: ICONS.add },
    { label: 'Analytics',     to: '/organizer/dashboard',        icon: ICONS.analytics },
  ],
  admin: [
    { label: 'Dashboard',     to: '/admin/dashboard',   icon: ICONS.dashboard },
    { label: 'Users',         to: '/admin/dashboard',   icon: ICONS.users },
    { label: 'All Events',    to: '/',                  icon: ICONS.events },
    { label: 'Analytics',     to: '/admin/dashboard',   icon: ICONS.analytics },
  ],
};

const ROLE_LABELS = { attendee: 'Attendee', organizer: 'Organizer', admin: 'Admin' };
const ROLE_COLORS = {
  attendee: 'bg-sky-100 text-sky-700',
  organizer: 'bg-violet-100 text-violet-700',
  admin: 'bg-rose-100 text-rose-700',
};

// ── NavItem ────────────────────────────────────────────────────────────────────
const NavItem = ({ to, icon, label, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={[
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
      ].join(' ')}
    >
      <Icon path={icon} className="w-4.5 h-4.5 shrink-0" />
      {label}
    </Link>
  );
};

// ── Sidebar ────────────────────────────────────────────────────────────────────
const Sidebar = ({ onClose }) => {
  const { user, role, logout } = useAuth();
  const { success } = useToast();
  const navItems = NAV[role] ?? [];

  const handleLogout = () => {
    success('You have been signed out.');
    setTimeout(logout, 600);
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-100">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="h-8 w-8 rounded-lg bg-linear-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-200">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-bold text-slate-900 tracking-tight">Eventify</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <Icon path={ICONS.close} className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavItem key={item.label} {...item} onClick={onClose} />
        ))}
      </nav>

      {/* User card */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-50">
          <div className="h-8 w-8 rounded-full bg-linear-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-xs font-bold text-white">{user?.name?.[0]?.toUpperCase() ?? '?'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
            <span className={`inline-block text-xs font-medium px-1.5 py-0.5 rounded-md mt-0.5 ${ROLE_COLORS[role] ?? 'bg-slate-100 text-slate-600'}`}>
              {ROLE_LABELS[role] ?? role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Icon path={ICONS.logout} className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ── DashboardLayout ─────────────────────────────────────────────────────────────
const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex lg:shrink-0 lg:w-60">
        <div className="flex flex-col w-60 fixed top-0 bottom-0">
          <Sidebar />
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay ── */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative shrink-0 w-72 flex flex-col animate-[slide-down_0.25s_ease]">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3.5 bg-white/90 backdrop-blur border-b border-slate-100">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <Icon path={ICONS.menu} className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-linear-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-bold text-slate-900 text-sm">Eventify</span>
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 lg:p-8 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
