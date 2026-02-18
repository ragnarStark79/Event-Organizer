import { Link } from 'react-router-dom';

const AuthLayout = ({ children, title, subtitle, decorativeHeading, decorativeText }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* ── Left decorative panel (hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-indigo-600 via-violet-600 to-purple-700 flex-col justify-between p-12">
        {/* Background grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        {/* Floating glass blobs */}
        <div className="absolute top-20 right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-32 left-8 w-48 h-48 bg-purple-400/20 rounded-full blur-2xl" />

        {/* Logo */}
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-white font-bold text-lg tracking-tight">Eventify</span>
          </Link>
        </div>

        {/* Mid copy */}
        <div className="relative space-y-4">
          <h2 className="text-4xl font-bold text-white leading-tight">
            {decorativeHeading || 'Your events.\nPerfectly managed.'}
          </h2>
          <p className="text-white/70 text-lg leading-relaxed max-w-sm">
            {decorativeText || 'Create, discover, and attend world-class events — all in one beautiful platform.'}
          </p>
          {/* Testimonial chip */}
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur rounded-2xl px-4 py-3 mt-4">
            <div className="flex -space-x-2">
              {['bg-pink-400', 'bg-sky-400', 'bg-amber-400'].map((c, i) => (
                <div key={i} className={`h-7 w-7 rounded-full ${c} border-2 border-white/30`} />
              ))}
            </div>
            <p className="text-sm text-white/80 font-medium">Join 12,000+ event enthusiasts</p>
          </div>
        </div>

        {/* Bottom feature list */}
        <div className="relative flex flex-col gap-3">
          {[
            { icon: '✦', text: 'Instant ticket booking' },
            { icon: '✦', text: 'Real-time analytics for organizers' },
            { icon: '✦', text: 'Secure payments & e-tickets' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-white/80 text-sm">
              <span className="text-violet-300 text-xs">{icon}</span>
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-md space-y-8 page-enter">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-slate-900 font-bold text-lg">Eventify</span>
          </div>

          {/* Heading */}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
