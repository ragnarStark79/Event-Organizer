const Skeleton = ({ className = '', variant = 'text', lines = 1 }) => {
  const baseStyles = 'animate-pulse bg-gray-200 rounded';
  
  if (variant === 'text') {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={`${baseStyles} h-4 ${className}`}></div>
        ))}
      </div>
    );
  }
  
  if (variant === 'circle') {
    return <div className={`${baseStyles} rounded-full ${className}`}></div>;
  }
  
  if (variant === 'rect') {
    return <div className={`${baseStyles} ${className}`}></div>;
  }
  
  return <div className={`${baseStyles} ${className}`}></div>;
};

export const EventCardSkeleton = () => (
  <div className="bg-white shadow rounded-lg p-6">
    <Skeleton variant="rect" className="h-6 w-3/4 mb-3" />
    <Skeleton variant="text" lines={2} className="mb-4" />
    <div className="space-y-2">
      <Skeleton variant="rect" className="h-4 w-1/2" />
      <Skeleton variant="rect" className="h-4 w-2/3" />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white shadow rounded-lg p-5">
          <Skeleton variant="rect" className="h-8 w-16 mb-2" />
          <Skeleton variant="rect" className="h-4 w-24" />
        </div>
      ))}
    </div>
    <div className="bg-white shadow rounded-lg p-6">
      <Skeleton variant="rect" className="h-6 w-32 mb-4" />
      <Skeleton variant="text" lines={5} />
    </div>
  </div>
);

export default Skeleton;
