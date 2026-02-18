import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import authService from '../api/authService';
import { setAuthFailureCallback } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  // Ref so the axios callback always gets the freshest logout fn
  const logoutRef = useRef(null);

  // ── Bootstrap: hydrate from localStorage on mount ────────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser  = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsed);
      } catch {
        // Corrupt storage — clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // ── Persist helper ────────────────────────────────────────────────────────
  const persistSession = useCallback((accessToken, userData) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  }, []);

  // ── Clear helper ──────────────────────────────────────────────────────────
  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    clearSession();
    // Use replace so the back button doesn't return to protected pages
    window.location.replace('/login');
  }, [clearSession]);

  // Keep ref current so the axios callback is always fresh
  useEffect(() => { logoutRef.current = logout; }, [logout]);

  // Register logout callback with axios ONCE on mount
  useEffect(() => {
    setAuthFailureCallback(() => logoutRef.current?.());
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    if (data.access_token && data.user) {
      persistSession(data.access_token, data.user);
    }
    return data;
  }, [persistSession]);

  // ── Register Organizer ────────────────────────────────────────────────────
  const registerOrganizer = useCallback(async (userData) => {
    return authService.registerOrganizer(userData);
  }, []);

  // ── Register Attendee ─────────────────────────────────────────────────────
  const registerAttendee = useCallback(async (userData) => {
    return authService.registerAttendee(userData);
  }, []);

  // ── Derived helpers ───────────────────────────────────────────────────────
  const isAuthenticated = !!token && !!user;
  const role            = user?.role ?? null;

  const value = {
    user,
    token,
    role,
    loading,
    isAuthenticated,
    login,
    logout,
    registerOrganizer,
    registerAttendee,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export default AuthContext;
