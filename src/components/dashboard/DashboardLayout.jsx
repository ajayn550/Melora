import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import Logo from '../common/Logo';

/**
 * Shared responsive dashboard shell with collapsible mobile sidebar,
 * consistent MELORA branding, and logout action.
 */
export default function DashboardLayout({
  title,
  subtitle,
  roleLabel,
  user,
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  headerAction = null,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelectTab = (tabId) => {
    onTabChange(tabId);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between gap-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between lg:justify-start">
          <Logo size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close dashboard sidebar"
            className="lg:hidden p-1.5 rounded-lg text-charcoal-600 hover:bg-cream-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* User Profile Pill */}
        <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200">
          <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-peach-100 text-terracotta-700">
            {roleLabel}
          </span>
          <p className="text-sm font-semibold text-charcoal-900 mt-1.5 truncate">
            {user?.businessName || user?.fullName}
          </p>
          <p className="text-xs text-charcoal-600 truncate">{user?.email}</p>
        </div>

        {/* Sidebar Navigation */}
        <nav className="space-y-1" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-terracotta-500 text-cream-50 shadow-sm'
                    : 'text-charcoal-700 hover:bg-cream-100 hover:text-charcoal-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-peach-100 text-terracotta-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-charcoal-700 hover:bg-red-50 hover:text-red-700 border border-cream-200 transition-colors"
      >
        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Logout</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border border-cream-200 rounded-3xl p-5 shadow-soft sticky top-28">
          {sidebarContent}
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-charcoal-900/40 backdrop-blur-xs flex"
            onClick={() => setSidebarOpen(false)}
          >
            <aside
              className="w-72 max-w-[85vw] bg-white h-full p-5 shadow-card overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="bg-white border border-cream-200 rounded-3xl p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open dashboard menu"
                className="lg:hidden p-2 rounded-xl border border-cream-200 text-charcoal-800 hover:bg-cream-100 shrink-0"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-display font-semibold text-charcoal-900">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
