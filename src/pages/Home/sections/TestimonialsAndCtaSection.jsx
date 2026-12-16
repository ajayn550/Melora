import { Link } from 'react-router-dom';
import { ArrowRight, Quote, Store } from 'lucide-react';
import SectionHeader from '../../../components/common/SectionHeader';
import Badge from '../../../components/common/Badge';

export default function TestimonialsAndCtaSection({ testimonials }) {
  return (
    <div className="space-y-16">
      {/* Sample Community Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Community Voices"
            title="Stories From Our Demo Makers & Buyers"
            description="Illustrative sample testimonials demonstrating how student entrepreneurs and local shoppers experience MELORA."
          />
          <Badge tone="cream" className="self-start sm:self-end shrink-0">
            Sample Content (Demo)
          </Badge>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="p-6 rounded-2xl bg-white border border-cream-200 shadow-soft flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Quote className="w-6 h-6 text-terracotta-300" aria-hidden="true" />
                  {item.isSample && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                      Sample Story
                    </span>
                  )}
                </div>
                <blockquote className="text-sm text-charcoal-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="pt-3 border-t border-cream-100">
                <p className="text-sm font-semibold text-charcoal-900">{item.author}</p>
                <p className="text-xs text-charcoal-600 mt-0.5">{item.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Entrepreneurship Call-To-Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-terracotta-600 text-cream-50 px-6 py-12 sm:px-12 sm:py-14 relative overflow-hidden shadow-card">
          <div className="max-w-2xl space-y-5 relative z-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-peach-200">
              From Skills to Opportunities
            </p>
            <h2 className="text-2xl sm:text-4xl font-display font-semibold leading-tight text-white">
              Ready to Turn Your Creative Skill Into a Real Opportunity?
            </h2>
            <p className="text-sm sm:text-base text-cream-100/90 leading-relaxed">
              Join MELORA as an emerging entrepreneur to showcase handmade work, or
              explore the marketplace to support local talent in your community.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                to="/register?role=seller"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-cream-50 text-terracotta-700 font-semibold text-sm hover:bg-white transition-colors shadow-sm"
              >
                <Store className="w-4 h-4" aria-hidden="true" />
                Open Your Demo Shop
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-terracotta-700/70 border border-cream-100/30 text-cream-50 font-semibold text-sm hover:bg-terracotta-700 transition-colors"
              >
                Browse Marketplace
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
