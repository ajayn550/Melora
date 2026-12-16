/**
 * Reusable Button component for MELORA.
 * Supports primary, secondary, outline, and ghost variants in consistent sizes.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary:
      'bg-terracotta-500 text-cream-50 hover:bg-terracotta-600 shadow-sm hover:shadow',
    secondary:
      'bg-cream-100 text-charcoal-900 hover:bg-cream-200 border border-cream-300',
    outline:
      'border border-charcoal-900/20 bg-transparent text-charcoal-900 hover:border-terracotta-500 hover:text-terracotta-600 hover:bg-terracotta-50',
    ghost:
      'bg-transparent text-charcoal-700 hover:bg-cream-100 hover:text-charcoal-900',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
