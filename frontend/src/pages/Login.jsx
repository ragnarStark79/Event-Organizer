import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Input } from '../components/ui';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);

  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate  = useNavigate();
  const location  = useLocation();

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.email)    errs.email    = 'Email is required';
    if (!formData.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = await login(formData);
      success(`Welcome back, ${data.user?.name?.split(' ')[0] ?? 'there'}! 👋`);

      const redirectMap = {
        admin:     '/admin/dashboard',
        organizer: '/organizer/dashboard',
        attendee:  '/attendee/dashboard',
      };
      const destination = from ?? redirectMap[data.user?.role] ?? '/';
      navigate(destination, { replace: true });
    } catch (err) {
      toastError(err.message || 'Login failed. Please check your credentials.');
      setErrors({ form: err.message || 'Invalid email or password.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Welcome back — enter your details to continue."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Inline form error */}
        {errors.form && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 px-4 py-3">
            <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700 font-medium">{errors.form}</p>
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
          autoComplete="email"
          disabled={loading}
        />

        <div>
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            autoComplete="current-password"
            disabled={loading}
          />
        </div>

        <Button type="submit" variant="gradient" size="lg" fullWidth loading={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-slate-50 px-3 text-slate-400 font-medium">New to Eventify?</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link to="/register/attendee">
            <Button variant="outline" size="md" fullWidth type="button">
              Attendee
            </Button>
          </Link>
          <Link to="/register/organizer">
            <Button variant="outline" size="md" fullWidth type="button">
              Organizer
            </Button>
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
