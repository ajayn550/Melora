import { CheckCircle2, Info, X } from 'lucide-react';

/**
 * Floating toast notification banner rendered at the bottom-right corner.
 */
export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isInfo = toast.type === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto bg-charcoal-900 text-cream-50 px-4 py-3 rounded-2xl shadow-card border border-charcoal-700 flex items-center gap-3 animate-[fadeIn_0.2s_ease-out]"
    >
      {isInfo ? (
        <Info className="w-5 h-5 text-peach-200 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-terracotta-300 shrink-0" aria-hidden="true" />
      )}
      <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded-lg text-cream-200 hover:text-cream-50 hover:bg-charcoal-700 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
