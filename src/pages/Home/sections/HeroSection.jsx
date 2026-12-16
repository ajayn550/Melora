import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, Store } from 'lucide-react';
import SmartImage from '../../../components/common/SmartImage';
import Badge from '../../../components/common/Badge';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-100/80 via-cream-50 to-cream-50 border-b border-cream-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <Badge tone="peach" className="px-3 py-1.5">
              <Sparkles className="w-3.5 h-3.5 text-terracotta-600" aria-hidden="true" />
              <span>From Skills to Opportunities • Campus &amp; Local Makers</span>
            </Badge>

            <h1 className="text-3xl sm:text-4xl lg:text-[3.15rem] font-display font-semibold text-charcoal-900 leading-[1.12]">
              Discover Creativity.{' '}
              <span className="text-terracotta-600">Support Local Talent.</span>
            </h1>

            <p className="text-base sm:text-lg text-charcoal-600 leading-relaxed max-w-xl">
              Explore unique creations from emerging entrepreneurs and discover
              products made with passion. Connect directly with student makers,
              homemakers, and neighborhood creators for ready-made finds or custom
              orders.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-terracotta-500 text-cream-50 font-semibold text-sm sm:text-base shadow-sm hover:bg-terracotta-600 hover:shadow transition-all"
              >
                Explore Marketplace
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to="/register?role=seller"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-cream-300 text-charcoal-900 font-semibold text-sm sm:text-base hover:border-terracotta-400 hover:text-terracotta-600 transition-all"
              >
                <Store className="w-4 h-4 text-terracotta-500" aria-hidden="true" />
                Become a Seller
              </Link>
            </div>

            {/* Concise Trust Highlights */}
            <div className="pt-4 border-t border-cream-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-charcoal-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sage-600 shrink-0" aria-hidden="true" />
                <span>Ready-made &amp; custom orders</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sage-600 shrink-0" aria-hidden="true" />
                <span>Direct maker messaging</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sage-600 shrink-0" aria-hidden="true" />
                <span>Built for emerging sellers</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Showcase Image */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="aspect-[4/3] sm:aspect-[5/4] rounded-3xl overflow-hidden bg-cream-100 border border-cream-200 shadow-card">
                <SmartImage
                  src="/images/hero-artisan.jpg"
                  alt="Handmade terracotta pottery, polymer clay earrings, cream crochet pouch, and botanical watercolor card on natural linen"
                  eager
                  fallbackText="MELORA Artisan Creations"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Clean Floating Info Card */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 bg-white/95 backdrop-blur-sm border border-cream-200 rounded-2xl p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-600">
                    Made in Small Batches
                  </p>
                  <p className="text-sm font-medium text-charcoal-900 mt-0.5">
                    Every purchase helps an emerging entrepreneur grow.
                  </p>
                </div>
                <Link
                  to="/custom-requests"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-600 hover:text-terracotta-700 shrink-0"
                >
                  Request Custom Piece
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
