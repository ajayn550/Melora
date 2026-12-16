import { Sparkles } from 'lucide-react';
import Logo from '../../components/common/Logo';

/**
 * Shared two-column editorial wrapper for Login, Register, and Forgot Password.
 */
export default function AuthShell({ title, subtitle, children }) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Story Card */}
        <div className="lg:col-span-5 bg-cream-100 border border-cream-200 rounded-3xl p-7 sm:p-8 space-y-6">
          <Logo size="md" showTagline />

          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-cream-200 text-xs font-semibold text-terracotta-600">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Community Marketplace
            </span>
            <h2 className="text-2xl font-display font-semibold text-charcoal-900 leading-snug">
              Connect With Makers or Launch Your Creative Shop
            </h2>
            <p className="text-sm text-charcoal-600 leading-relaxed">
              Shop unique creations from student entrepreneurs and local studios,
              or sign up as a seller to showcase ready-made and custom crafts.
            </p>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 bg-white border border-cream-200 rounded-3xl p-6 sm:p-9 shadow-soft">
          <div className="space-y-1.5 mb-6">
            <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-charcoal-600 leading-relaxed">{subtitle}</p>
            )}
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}
