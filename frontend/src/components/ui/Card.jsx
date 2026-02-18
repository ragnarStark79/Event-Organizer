const Card = ({
  children,
  title,
  subtitle,
  footer,
  action,
  hoverable = false,
  padding = 'default',
  className = '',
}) => {
  const paddings = {
    default: 'p-6',
    sm:      'p-4',
    lg:      'p-8',
    none:    '',
  };

  return (
    <div
      className={[
        'bg-white rounded-2xl border border-slate-100',
        'shadow-[0_1px_3px_0_rgb(0_0_0/0.07),0_1px_2px_-1px_rgb(0_0_0/0.07)]',
        hoverable
          ? 'transition-all duration-200 hover:shadow-[0_10px_25px_-5px_rgb(0_0_0/0.1),0_4px_10px_-6px_rgb(0_0_0/0.1)] hover:-translate-y-0.5 cursor-pointer'
          : '',
        'overflow-hidden',
        className,
      ].filter(Boolean).join(' ')}
    >
      {(title || subtitle || action) && (
        <div className={`flex items-start justify-between gap-4 ${paddings[padding]} pb-0`}>
          <div>
            {title && (
              <h3 className="text-base font-semibold text-slate-900 leading-tight">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      <div className={paddings[padding]}>{children}</div>
      {footer && (
        <div className={`${paddings[padding]} pt-0 border-t border-slate-50`}>
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
