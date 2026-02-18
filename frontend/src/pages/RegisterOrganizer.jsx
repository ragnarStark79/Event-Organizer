import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Input } from '../components/ui';

const RegisterOrganizer = () => {
  const [formData, setFormData] = useState({
    name:         '',
    email:        '',
    company_name: '',   // ← matches backend contract exactly
    password:     '',
    confirmPassword: '',
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const { registerOrganizer } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim())         errs.name         = 'Full name is required';
    if (!formData.email.trim())        errs.email        = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Enter a valid email address';
    if (!formData.company_name.trim()) errs.company_name = 'Company name is required';
    if (!formData.password)            errs.password     = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (!formData.confirmPassword)     errs.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      // Send only what the backend expects: { name, email, password, company_name }
      await registerOrganizer({
        name:         formData.name.trim(),
        email:        formData.email.trim(),
        password:     formData.password,
        company_name: formData.company_name.trim(),
      });
      success('Account created! Please sign in. Your account will be activated after admin approval.');
      navigate('/login');
    } catch (err) {
      toastError(err.message || 'Registration failed. Please try again.');
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an organizer account"
      subtitle="Start hosting events on Eventify."
      decorativeHeading={'Host events.\nReach thousands.'}
      decorativeText="Build unforgettable experiences and manage every aspect of your events — all in one place."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.form && (
          <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 px-4 py-3">
            <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700 font-medium">{errors.form}</p>
          </div>
        )}

        <Input
          label="Full name"
          name="name"
          placeholder="Jane Smith"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
          disabled={loading}
          autoComplete="name"
        />

        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="you@company.com"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
          disabled={loading}
          autoComplete="email"
        />

        <Input
          label="Company name"
          name="company_name"
          placeholder="Acme Events Ltd."
          value={formData.company_name}
          onChange={handleChange}
          error={errors.company_name}
          required
          disabled={loading}
          hint="This is the name attendees will see on your events."
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Min. 6 characters"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            disabled={loading}
            autoComplete="new-password"
          />
          <Input
            label="Confirm password"
            type="password"
            name="confirmPassword"
            placeholder="Repeat password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            disabled={loading}
            autoComplete="new-password"
          />
        </div>

        {/* Info notice */}
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-100 px-4 py-3">
          <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-xs text-amber-700 leading-relaxed">
            Organizer accounts require admin approval before you can create events. You'll be notified once approved.
          </p>
        </div>

        <Button type="submit" variant="gradient" size="lg" fullWidth loading={loading}>
          {loading ? 'Creating account…' : 'Create organizer account'}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
        <p className="text-center text-sm text-slate-500">
          Attending an event?{' '}
          <Link to="/register/attendee" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Register as attendee
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default RegisterOrganizer;
