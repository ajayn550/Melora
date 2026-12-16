/**
 * Consistent color-coded status badge for Orders, Custom Requests, Accounts, and Reports.
 */
export default function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    Accepted: 'bg-blue-50 text-blue-700 border-blue-200',
    Processing: 'bg-peach-100 text-terracotta-700 border-peach-200',
    Ready: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Shipped: 'bg-sky-50 text-sky-700 border-sky-200',
    Completed: 'bg-sage-100 text-sage-600 border-sage-600/20',
    Confirmed: 'bg-sage-100 text-sage-600 border-sage-600/20',
    Quoted: 'bg-peach-100 text-terracotta-700 border-peach-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Declined: 'bg-cream-200 text-charcoal-700 border-cream-300',
    active: 'bg-sage-100 text-sage-600 border-sage-600/20',
    suspended: 'bg-red-50 text-red-700 border-red-200',
    Open: 'bg-amber-50 text-amber-800 border-amber-200',
    Resolved: 'bg-sage-100 text-sage-600 border-sage-600/20',
    Dismissed: 'bg-cream-200 text-charcoal-700 border-cream-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
        styles[status] || 'bg-cream-100 text-charcoal-700 border-cream-200'
      }`}
    >
      {status}
    </span>
  );
}
