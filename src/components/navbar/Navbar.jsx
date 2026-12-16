import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notificationService';
import { getSocketClient } from '../../services/socketClient';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'Custom Orders', to: '/custom-requests' },
  { label: 'Become a Seller', to: '/register?role=seller' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { wishlistCount, cartCount, showToast } = useDemoStore();
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();

  useEffect(() => {
    setNotifOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return undefined;
    }

    let active = true;
    notificationService
      .getMyNotifications()
      .then((list) => {
        if (active) setNotifications(list);
      })
      .catch(() => {});

    const socket = getSocketClient();
    const handleNewNotification = (notif) => {
      setNotifications((prev) => [
        {
          id: notif.id,
          title: notif.title,
          detail: notif.message,
          to: notif.link || '/',
          unread: true,
        },
        ...prev,
      ]);
    };

    socket.on('new_notification', handleNewNotification);
    return () => {
      active = false;
      socket.off('new_notification', handleNewNotification);
    };
  }, [isAuthenticated, user?.id]);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await notificationService.markAllRead();
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    showToast('Signed out of MELORA demo session', 'info');
    navigate('/');
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Account';
  const dashboardPath = user ? getDashboardPath(user.role) : '/buyer-dashboard';

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      showToast('Enter a craft, category, or product name to search', 'info');
      return;
    }
    setMobileMenuOpen(false);
    navigate(`/marketplace?search=${encodeURIComponent(trimmed)}`);
  };

  const linkClassName = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'text-terracotta-600 font-semibold'
        : 'text-charcoal-700 hover:text-terracotta-600'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-md border-b border-cream-200">
      {/* Subtle top community bar */}
      <div className="bg-charcoal-900 text-cream-100 text-xs py-1.5 px-4 text-center">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-terracotta-300" aria-hidden="true" />
          <span>
            Supporting student makers, homemakers &amp; local entrepreneurs •{' '}
            <Link
              to="/custom-requests"
              className="underline decoration-terracotta-300 underline-offset-2 hover:text-terracotta-200"
            >
              Custom orders available
            </Link>
          </span>
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Logo size="md" />

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden xl:flex items-center flex-1 max-w-sm mx-2 relative"
            role="search"
            aria-label="Search marketplace products"
          >
            <Search
              className="w-4 h-4 text-charcoal-400 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search handmade jewellery, crochet, gifts..."
              className="w-full pl-10 pr-20 py-2 text-sm bg-cream-100/80 border border-cream-200 rounded-full text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:bg-white focus:border-terracotta-400 transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-3 py-1 rounded-full bg-terracotta-500 text-cream-50 text-xs font-medium hover:bg-terracotta-600 transition-colors"
            >
              Search
            </button>
          </form>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClassName}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Action Icons + Auth Links */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Notification Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label={`Notifications (${unreadNotifCount} unread)`}
                className="relative p-2 rounded-xl text-charcoal-700 hover:bg-cream-100 hover:text-terracotta-600 transition-colors"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-terracotta-500" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-cream-200 rounded-2xl shadow-card p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-cream-100">
                    <span className="text-xs font-semibold text-charcoal-900">
                      Notifications (Demo)
                    </span>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-semibold text-terracotta-600 hover:text-terracotta-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-charcoal-500 p-3 text-center">
                        {isAuthenticated
                          ? 'No notifications yet.'
                          : 'Sign in to receive live order & message alerts.'}
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <Link
                          key={item.id}
                          to={item.to}
                          onClick={() => setNotifOpen(false)}
                          className={`block p-2.5 rounded-xl text-xs transition-colors ${
                            item.unread
                              ? 'bg-peach-100/60 hover:bg-peach-100'
                              : 'hover:bg-cream-50'
                          }`}
                        >
                          <p className="font-semibold text-charcoal-900">{item.title}</p>
                          <p className="text-charcoal-600 mt-0.5">{item.detail}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/messages"
              aria-label="Messages"
              className="hidden sm:inline-flex p-2 rounded-xl text-charcoal-700 hover:bg-cream-100 hover:text-terracotta-600 transition-colors"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
            </Link>

            <Link
              to={isAuthenticated && user?.role === 'buyer' ? '/buyer-dashboard?tab=wishlist' : '/marketplace'}
              aria-label={`Wishlist (${wishlistCount} saved items)`}
              className="relative p-2 rounded-xl text-charcoal-700 hover:bg-cream-100 hover:text-terracotta-600 transition-colors"
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta-500 text-cream-50 text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative p-2 rounded-xl text-charcoal-700 hover:bg-cream-100 hover:text-terracotta-600 transition-colors"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-charcoal-900 text-cream-50 text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-cream-200 shrink-0">
              {isAuthenticated && user ? (
                <>
                  <Link
                    to={dashboardPath}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cream-100 border border-cream-200 hover:border-terracotta-300 text-xs font-semibold text-charcoal-900 whitespace-nowrap transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-terracotta-600" aria-hidden="true" />
                    <span>{firstName}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-white text-[10px] uppercase tracking-wide text-terracotta-700">
                      {user.role}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Log out"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-charcoal-700 hover:text-terracotta-600 rounded-xl hover:bg-cream-100 transition-colors whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3 py-2 text-sm font-medium text-charcoal-700 hover:text-terracotta-600 rounded-xl hover:bg-cream-100 transition-colors whitespace-nowrap"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-medium bg-terracotta-500 text-cream-50 rounded-xl hover:bg-terracotta-600 shadow-sm transition-colors whitespace-nowrap"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile & Tablet Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden p-2 rounded-xl text-charcoal-800 hover:bg-cream-100 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-cream-200 bg-cream-50 px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <Search
              className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search handmade products..."
              className="w-full pl-10 pr-20 py-2.5 text-sm bg-white border border-cream-200 rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-terracotta-400"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-terracotta-500 text-cream-50 text-xs font-medium"
            >
              Go
            </button>
          </form>

          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-terracotta-50 text-terracotta-600 font-semibold'
                      : 'text-charcoal-700 hover:bg-cream-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/messages"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-terracotta-50 text-terracotta-600 font-semibold'
                    : 'text-charcoal-700 hover:bg-cream-100'
                }`
              }
            >
              Messages
            </NavLink>
          </nav>

          {isAuthenticated && user ? (
            <div className="pt-3 border-t border-cream-200 space-y-2.5">
              <div className="px-3 py-2 rounded-xl bg-cream-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-charcoal-900">
                  {user.fullName}
                </span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white text-terracotta-700">
                  {user.role}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-medium hover:bg-terracotta-600"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-center py-2.5 rounded-xl border border-cream-300 text-sm font-medium text-charcoal-800 hover:bg-cream-100"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-cream-200">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl border border-cream-300 text-sm font-medium text-charcoal-800 hover:bg-cream-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-medium hover:bg-terracotta-600"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
