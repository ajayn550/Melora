/**
 * Small status/category pill badge used across cards and sections.
 */
export default function Badge({ children, tone = 'cream', className = '' }) {
  const tones = {
    cream: 'bg-cream-100 text-charcoal-700 border border-cream-200',
    terracotta: 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200',
    peach: 'bg-peach-100 text-terracotta-700 border border-peach-200',
    sage: 'bg-sage-100 text-sage-600 border border-sage-600/15',
    dark: 'bg-charcoal-900 text-cream-50',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${tones[tone] || tones.cream} ${className}`}
    >
      {children}
    </span>
  );
}
