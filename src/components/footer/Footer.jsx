import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="bg-charcoal-900 text-cream-100 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2.5 bg-cream-50 px-3.5 py-2 rounded-2xl">
              <Logo size="sm" showTagline />
            </div>
            <p className="text-sm text-cream-200/80 leading-relaxed max-w-sm">
              A digital marketplace empowering college students, homemakers, and
              emerging local entrepreneurs to turn creative skills into sustainable
              opportunities.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-charcoal-700/80 text-peach-200 border border-charcoal-700">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                SDG 8: Decent Work
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-charcoal-700/80 text-peach-200 border border-charcoal-700">
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                SDG 9: Innovation
              </span>
            </div>
          </div>

          {/* Marketplace Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-sans font-semibold uppercase tracking-wider text-cream-50">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link to="/marketplace" className="hover:text-terracotta-300 transition-colors">
                  Explore All Products
                </Link>
              </li>
              <li>
                <a href="/#categories" className="hover:text-terracotta-300 transition-colors">
                  Featured Categories
                </a>
              </li>
              <li>
                <Link to="/custom-requests" className="hover:text-terracotta-300 transition-colors">
                  Customized Product Requests
                </Link>
              </li>
              <li>
                <a href="/#sellers" className="hover:text-terracotta-300 transition-colors">
                  Featured Local Sellers
                </a>
              </li>
            </ul>
          </div>

          {/* Community & Dashboards */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-sans font-semibold uppercase tracking-wider text-cream-50">
              For Entrepreneurs
            </h3>
            <ul className="space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link
                  to="/register?role=seller"
                  className="hover:text-terracotta-300 transition-colors"
                >
                  Become a Seller
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-terracotta-300 transition-colors">
                  How MELORA Works
                </a>
              </li>
              <li>
                <Link
                  to="/seller-dashboard"
                  className="hover:text-terracotta-300 transition-colors"
                >
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/buyer-dashboard"
                  className="hover:text-terracotta-300 transition-colors"
                >
                  Buyer Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Status & Trust */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-sans font-semibold uppercase tracking-wider text-cream-50">
              Platform Status
            </h3>
            <div className="p-3.5 rounded-2xl bg-charcoal-700/50 border border-charcoal-700 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-terracotta-300">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>MERN Stack Connected</span>
              </div>
              <p className="text-xs text-cream-200/75 leading-relaxed">
                Powered by React, Node.js, Express, JWT Auth, Socket.IO, and
                MongoDB.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-charcoal-700/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-200/65">
          <p>
            &copy; {new Date().getFullYear()} MELORA — A Digital Marketplace for
            Emerging Entrepreneurs (College SRP).
          </p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-cream-50 transition-colors">
              Demo Login
            </Link>
            <Link to="/admin" className="hover:text-cream-50 transition-colors">
              Admin Preview
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
