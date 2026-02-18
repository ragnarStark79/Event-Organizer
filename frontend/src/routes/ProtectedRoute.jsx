import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated, role } = useAuth();
  const location = useLocation();

  // Still hydrating from localStorage — render a clean full-screen loader
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 tracking-wide">Loading…</p>
        </div>
      </div>
    );
  }

  // Not authenticated — redirect to login, preserve intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Wrong role — send to their correct dashboard
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const redirectMap = {
      admin:     '/admin/dashboard',
      organizer: '/organizer/dashboard',
      attendee:  '/attendee/dashboard',
    };
    return <Navigate to={redirectMap[role] ?? '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;
