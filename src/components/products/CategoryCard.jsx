import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Cookie,
  Gem,
  Gift,
  Lamp,
  Palette,
  Scissors,
  Shirt,
  Sparkles,
} from 'lucide-react';
import SmartImage from '../common/SmartImage';

const ICON_MAP = {
  Gem,
  Sparkles,
  Palette,
  Gift,
  Shirt,
  Lamp,
  Scissors,
  Cookie,
};

/**
 * Category discovery card linking to the Marketplace filtered by category.
 */
export default function CategoryCard({ category }) {
  const Icon = ICON_MAP[category.iconName] || Sparkles;

  return (
    <Link
      to={`/marketplace?category=${category.slug}`}
      className="group relative flex flex-col bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="relative aspect-[4/3] bg-cream-100 overflow-hidden">
        <SmartImage
          src={category.image}
          alt={category.name}
          fallbackText={category.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className="absolute top-3 left-3 w-8 h-8 rounded-xl bg-cream-50/90 backdrop-blur-sm text-terracotta-600 flex items-center justify-center shadow-sm"
          aria-hidden="true"
        >
          <Icon className="w-4 h-4" />
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-semibold text-base text-charcoal-900 group-hover:text-terracotta-600 transition-colors">
              {category.name}
            </h3>
            <ArrowUpRight
              className="w-4 h-4 text-charcoal-400 group-hover:text-terracotta-500 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </div>
          <p className="text-xs text-charcoal-600 mt-1 line-clamp-2 leading-relaxed">
            {category.shortDescription}
          </p>
        </div>

        <p className="text-[11px] font-medium text-charcoal-400 pt-1">
          {category.productCount} creations
        </p>
      </div>
    </Link>
  );
}
