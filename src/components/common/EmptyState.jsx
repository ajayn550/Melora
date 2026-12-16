/**
 * Reusable clean empty state block for lists, carts, search results, and dashboards.
 */
export default function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="bg-white rounded-3xl border border-cream-200 p-8 sm:p-12 text-center space-y-4 shadow-soft">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-peach-100 text-terracotta-600 flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
      )}
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-lg sm:text-xl font-display font-semibold text-charcoal-900">
          {title}
        </h3>
        <p className="text-sm text-charcoal-600 leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
