// Base shimmer block
const Skeleton = ({ className = '' }) => (
  <div className={`skeleton-shimmer rounded-lg ${className}`} />
);

// ── Event Card Skeleton ───────────────────────────────────────────────────────
export const EventCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6 space-y-4">
    <div className="flex justify-between items-start gap-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-5 w-16 rounded-full shrink-0" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
    <div className="space-y-2 pt-2">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
    </div>
    <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-4 w-20" />
    </div>
  </div>
);

// ── Stat Card Skeleton ────────────────────────────────────────────────────────
export const StatCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  </div>
);

// ── Dashboard Skeleton ────────────────────────────────────────────────────────
export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => <StatCardSkeleton key={i} />)}
    </div>
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.07)] p-6 space-y-4">
      <Skeleton className="h-6 w-40" />
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0">
          <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

// ── Booking Card Skeleton ─────────────────────────────────────────────────────
export const BookingCardSkeleton = () => (
  <div className="flex items-start gap-4 p-5 border-b border-slate-50 last:border-0">
    <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
    </div>
    <Skeleton className="h-8 w-24 rounded-lg shrink-0" />
  </div>
);

// ── Page Header Skeleton ──────────────────────────────────────────────────────
export const PageHeaderSkeleton = () => (
  <div className="space-y-2">
    <Skeleton className="h-8 w-64" />
    <Skeleton className="h-4 w-40" />
  </div>
);

export default Skeleton;
