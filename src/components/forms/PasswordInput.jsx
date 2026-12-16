import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

/**
 * Password input with built-in show/hide visibility toggle and accessible error message.
 */
export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter password',
  error,
  autoComplete,
  required = false,
  labelRight = null,
}) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-charcoal-900">
          {label}
          {required && <span className="text-terracotta-600 ml-0.5">*</span>}
        </label>
        {labelRight}
      </div>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full pl-3.5 pr-11 py-2.5 rounded-xl border text-sm bg-white text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none transition-colors ${
            error
              ? 'border-red-400 focus:border-red-500 bg-red-50/30'
              : 'border-cream-300 focus:border-terracotta-500'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal-700 hover:bg-cream-100 transition-colors"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
