import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { formatCurrency } from '../../utils/formatCurrency';
import { useDemoStore } from '../../context/DemoStoreContext';

/**
 * Reusable marketplace product card displaying image, title, category,
 * seller attribution, price, customizable badge, wishlist toggle, and add-to-cart action.
 */
export default function ProductCard({ product }) {
  const { isWishlisted, toggleWishlist, addToCart } = useDemoStore();
  const saved = isWishlisted(product.id);

  return (
    <article className="group bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-soft hover:shadow-card transition-all duration-200 flex flex-col">
      {/* Product Image + Overlay Badges */}
      <div className="relative aspect-[4/3] bg-cream-100 overflow-hidden">
        <Link to={`/products/${product.id}`} className="block w-full h-full">
          <SmartImage
            src={product.image}
            alt={product.name}
            fallbackText={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {product.isCustomizable && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cream-50/95 backdrop-blur-sm text-terracotta-700 border border-terracotta-200 text-[11px] font-semibold shadow-sm">
            <Sparkles className="w-3 h-3 text-terracotta-500" aria-hidden="true" />
            Customizable
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-all ${
            saved
              ? 'bg-terracotta-500 text-cream-50'
              : 'bg-cream-50/90 text-charcoal-700 hover:bg-white hover:text-terracotta-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {/* Product Metadata */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-600">
            {product.category}
          </p>

          <Link
            to={`/products/${product.id}`}
            className="block font-display font-semibold text-base sm:text-lg text-charcoal-900 hover:text-terracotta-600 transition-colors leading-snug"
          >
            {product.name}
          </Link>

          <p className="text-xs text-charcoal-600 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>

          <p className="text-xs text-charcoal-400 pt-0.5">
            by{' '}
            <Link
              to={`/sellers/${product.sellerId}`}
              className="font-medium text-charcoal-700 hover:text-terracotta-600 underline decoration-cream-300 underline-offset-2"
            >
              {product.sellerName}
            </Link>
          </p>
        </div>

        <div className="pt-3 border-t border-cream-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-lg font-bold text-charcoal-900">
              {formatCurrency(product.price)}
            </span>
            <p className="text-[11px] text-sage-600 font-medium">
              {product.stock > 0 ? `${product.stock} ready to ship` : 'Made to order'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-terracotta-500 text-charcoal-900 hover:text-cream-50 text-xs font-semibold transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
