import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Frontend route guard for role-based demo dashboards.
 * Note: Real authorization is enforced server-side in Phase 15 via JWT + middleware.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, getDashboardPath } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          notice: 'Please sign in with a demo account to access that dashboard.',
        }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white rounded-3xl border border-cream-200 p-8 shadow-soft text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-peach-100 text-terracotta-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-display font-semibold text-charcoal-900">
            Role Access Notice
          </h1>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            You are currently signed in as <strong>{user.fullName}</strong> (
            <span className="capitalize">{user.role}</span>). This route requires{' '}
            <strong className="capitalize">{allowedRoles.join(' or ')}</strong> access.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to={getDashboardPath(user.role)}
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
            >
              Go to My Dashboard
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl border border-cream-300 text-sm font-semibold text-charcoal-800 hover:bg-cream-100 transition-colors"
            >
              Switch Demo Account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
