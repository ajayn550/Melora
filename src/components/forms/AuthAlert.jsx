import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

/**
 * Inline status banner for authentication forms (error, success, or demo info).
 */
export default function AuthAlert({ type = 'error', message }) {
  if (!message) return null;

  const styles = {
    error: {
      container: 'bg-red-50 border-red-200 text-red-800',
      Icon: AlertCircle,
    },
    success: {
      container: 'bg-sage-100 border-sage-600/25 text-sage-600',
      Icon: CheckCircle2,
    },
    info: {
      container: 'bg-peach-100 border-peach-200 text-terracotta-700',
      Icon: Info,
    },
  };

  const current = styles[type] || styles.info;
  const Icon = current.Icon;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-start gap-2.5 ${current.container}`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}
