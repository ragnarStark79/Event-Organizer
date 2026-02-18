const Input = ({
  label,
  type = 'text',
  name,
  id,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  disabled = false,
  className = '',
  rows,
  ...props
}) => {
  const inputId = id || name;
  const isTextarea = type === 'textarea';

  const baseInput = [
    'block w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900',
    'bg-white border transition-all duration-150',
    'placeholder:text-slate-400',
    'focus:outline-none focus:ring-2 focus:ring-offset-0',
    error
      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
      : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-50',
    disabled ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {isTextarea ? (
        <textarea
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={rows || 3}
          className={baseInput + ' resize-none'}
          {...props}
        />
      ) : (
        <input
          type={type}
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={baseInput}
          {...props}
        />
      )}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
};

export default Input;
