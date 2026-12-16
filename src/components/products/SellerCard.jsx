import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles, Star } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import Badge from '../common/Badge';

/**
 * Card showcasing an emerging entrepreneur / local maker on the Homepage.
 */
export default function SellerCard({ seller }) {
  return (
    <article className="bg-white rounded-2xl border border-cream-200 p-5 shadow-soft hover:shadow-card transition-all duration-200 flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
            <SmartImage
              src={seller.avatar}
              alt={`${seller.name} - ${seller.businessName}`}
              fallbackText={seller.name.slice(0, 2).toUpperCase()}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="peach" className="whitespace-nowrap text-[11px] px-2 py-0.5">
                {seller.roleTag}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700 shrink-0">
                <Star className="w-3.5 h-3.5 text-terracotta-500 fill-terracotta-500" aria-hidden="true" />
                {seller.rating}
              </span>
            </div>
            <h3 className="font-display font-semibold text-base text-charcoal-900 mt-1.5 leading-snug">
              {seller.businessName}
            </h3>
            <p className="text-xs font-medium text-charcoal-600 mt-0.5">{seller.name}</p>
          </div>
        </div>

        <p className="text-xs text-charcoal-600 leading-relaxed line-clamp-3">
          {seller.bio}
        </p>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-charcoal-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-terracotta-500" aria-hidden="true" />
            {seller.location}
          </span>
          {seller.customOrdersAvailable && (
            <span className="inline-flex items-center gap-1 text-sage-600 font-medium">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Accepts custom orders
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-cream-100 flex items-center justify-between">
        <span className="text-xs font-medium text-charcoal-400">
          {seller.productCount} listed products
        </span>
        <Link
          to={`/sellers/${seller.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-600 hover:text-terracotta-700 group"
        >
          Visit Shop
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
