import { AlertCircle } from 'lucide-react';

/**
 * Reusable accessible form field with label, optional hint, and validation error.
 */
export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  hint,
  autoComplete,
  required = false,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-charcoal-900">
          {label}
          {required && <span className="text-terracotta-600 ml-0.5">*</span>}
        </label>
        {hint && <span className="text-xs text-charcoal-400">{hint}</span>}
      </div>

      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none transition-colors ${
          error
            ? 'border-red-400 focus:border-red-500 bg-red-50/30'
            : 'border-cream-300 focus:border-terracotta-500'
        }`}
      />

      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
