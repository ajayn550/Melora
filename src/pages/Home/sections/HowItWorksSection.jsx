import { MessageSquare, PackageCheck, Search, Sparkles } from 'lucide-react';
import SectionHeader from '../../../components/common/SectionHeader';

const STEPS = [
  {
    step: '01',
    title: 'Discover Local Craft',
    description:
      'Browse ready-made jewellery, crochet, art, baked goods, and personalized gifts by category or maker.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Customize If You Like',
    description:
      'Need custom colors, names, or event hampers? Submit a Custom Request with your budget and target date.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Chat Directly With Makers',
    description:
      'Align on design details, timelines, and pricing directly with the entrepreneur crafting your order.',
    icon: MessageSquare,
  },
  {
    step: '04',
    title: 'Receive & Empower Talent',
    description:
      'Track your order from crafting to completion while directly supporting local income-generating talent.',
    icon: PackageCheck,
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-white border-y border-cream-200 py-14 sm:py-18"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          align="center"
          eyebrow="Simple & Transparent"
          title="How MELORA Works"
          description="Whether you are shopping for a meaningful gift or launching your first creative venture, the flow stays clear from start to finish."
        />

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative p-6 rounded-2xl bg-cream-50 border border-cream-200 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-peach-100 text-terracotta-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-semibold text-cream-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-lg text-charcoal-900 mt-1">
                  {item.title}
                </h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
