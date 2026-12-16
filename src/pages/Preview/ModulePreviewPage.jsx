import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Layers, LogOut, UserCheck } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';

/**
 * Clean placeholder page for upcoming modules (Phases 5–11) so every
 * navigation link resolves cleanly without broken 404 screens.
 */
export default function ModulePreviewPage({ title, moduleLabel, description }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useDemoStore();

  const searchParams = new URLSearchParams(location.search);
  const activeFilter =
    searchParams.get('category') ||
    searchParams.get('search') ||
    searchParams.get('role') ||
    searchParams.get('tab');

  const handleLogout = () => {
    logout();
    showToast('Signed out of demo session', 'info');
    navigate('/');
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-white rounded-3xl border border-cream-200 p-8 sm:p-10 shadow-soft text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-peach-100 text-terracotta-600 flex items-center justify-center mx-auto">
          <Layers className="w-6 h-6" aria-hidden="true" />
        </div>

        <Badge tone="terracotta">{moduleLabel}</Badge>

        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed max-w-xl mx-auto">
          {description}
        </p>

        {isAuthenticated && user && (
          <div className="max-w-md mx-auto p-4 rounded-2xl bg-sage-100/70 border border-sage-600/20 text-left space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-600">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                Active Demo Session
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-charcoal-800">
                {user.role}
              </span>
            </div>
            <p className="text-sm font-semibold text-charcoal-900">
              {user.fullName}
              {user.businessName ? ` • ${user.businessName}` : ''}
            </p>
            <p className="text-xs text-charcoal-600">{user.email}</p>
          </div>
        )}

        {activeFilter && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cream-100 border border-cream-200 text-xs font-medium text-charcoal-700">
            <Compass className="w-4 h-4 text-terracotta-500" aria-hidden="true" />
            <span>
              Selected parameter: <strong className="text-charcoal-900">{activeFilter}</strong>
            </span>
          </div>
        )}

        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Homepage
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-cream-300 text-sm font-semibold text-charcoal-800 hover:bg-cream-100 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Log out
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
