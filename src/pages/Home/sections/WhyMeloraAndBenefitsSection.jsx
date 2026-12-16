import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  Compass,
  HeartHandshake,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import SectionHeader from '../../../components/common/SectionHeader';

const WHY_PILLARS = [
  {
    title: 'Curated for Emerging Talent',
    description:
      'Instead of competing against mass-produced factories, student makers and homemakers get a dedicated, trustworthy storefront.',
    icon: Award,
  },
  {
    title: 'Custom Orders Built In',
    description:
      'Every creator can accept bespoke requests with reference details, budgets, and timelines—not just static listings.',
    icon: Compass,
  },
  {
    title: 'Human Connection First',
    description:
      'Direct buyer-seller conversations build community trust and repeat local customers.',
    icon: MessageCircle,
  },
  {
    title: 'Aligned With SDG 8 & SDG 9',
    description:
      'Promotes inclusive economic participation, campus innovation, and sustainable micro-entrepreneurship.',
    icon: HeartHandshake,
  },
];

const SELLER_BENEFITS = [
  'Launch your digital shop in minutes with zero upfront storefront fees',
  'Showcase both ready-made inventory and made-to-order custom crafts',
  'Receive structured custom requests with buyer budgets and target dates',
  'Manage incoming orders, stock, and buyer messages from one clean workspace',
  'Grow organically from your college community to wider regional buyers',
];

export default function WhyMeloraAndBenefitsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-16">
      {/* Why Choose MELORA */}
      <div>
        <SectionHeader
          eyebrow="Purpose-Built Marketplace"
          title="Why Choose MELORA"
          description="Designed from the ground up to bridge the visibility gap between skilled local creators and appreciative buyers."
        />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-2xl bg-white border border-cream-200 shadow-soft space-y-3"
              >
                <span className="w-10 h-10 rounded-xl bg-terracotta-50 text-terracotta-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-display font-semibold text-base text-charcoal-900">
                  {pillar.title}
                </h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Benefits for Emerging Entrepreneurs */}
      <div className="rounded-3xl bg-cream-100 border border-cream-200 p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-cream-200 text-xs font-semibold text-terracotta-600">
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>For Emerging Entrepreneurs</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900 leading-tight">
            Everything You Need to Take Your First Steps Into Entrepreneurship
          </h2>

          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Whether you paint watercolors in your dorm, crochet weekend totes, or
            bake small-batch treats at home, MELORA gives your craft a credible
            home online.
          </p>

          <ul className="space-y-3 pt-1">
            {SELLER_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-sm text-charcoal-800">
                <span className="w-5 h-5 rounded-full bg-sage-100 text-sage-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-cream-200 p-6 sm:p-7 shadow-soft space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-600">
            Entrepreneur Starter Path
          </p>
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
              <p className="text-xs font-semibold text-charcoal-900">
                1. Create your Seller Profile
              </p>
              <p className="text-xs text-charcoal-600 mt-1">
                Share your story, campus or local hub, and creative specialty.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
              <p className="text-xs font-semibold text-charcoal-900">
                2. List Ready &amp; Custom Offerings
              </p>
              <p className="text-xs text-charcoal-600 mt-1">
                Upload clear photos, pricing, stock, and customization options.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
              <p className="text-xs font-semibold text-charcoal-900">
                3. Fulfill Orders &amp; Build Reputation
              </p>
              <p className="text-xs text-charcoal-600 mt-1">
                Turn initial campus buyers into loyal word-of-mouth supporters.
              </p>
            </div>
          </div>

          <Link
            to="/register?role=seller"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
          >
            Start Selling on MELORA
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
