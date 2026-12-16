import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatCurrency } from '../../utils/formatCurrency';
import SmartImage from '../../components/common/SmartImage';
import EmptyState from '../../components/common/EmptyState';

export default function CartPage() {
  const {
    cartItems,
    cartSummary,
    updateCartQuantity,
    removeFromCart,
  } = useDemoStore();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-600">
            Your Bag
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900 mt-1">
            Shopping Cart ({cartSummary.totalCount})
          </h1>
        </div>
        <Link
          to="/marketplace"
          className="text-sm font-semibold text-terracotta-600 hover:text-terracotta-700"
        >
          Continue Shopping &rarr;
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is currently empty"
          description="Explore handmade jewellery, crochet bags, art prints, and local creations to fill your bag."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
            >
              Explore Marketplace
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-cream-200 rounded-2xl p-4 sm:p-5 shadow-soft flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <Link
                  to={`/products/${item.id}`}
                  className="w-full sm:w-24 h-40 sm:h-24 rounded-xl overflow-hidden bg-cream-100 shrink-0"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/products/${item.id}`}
                    className="font-display font-semibold text-base text-charcoal-900 hover:text-terracotta-600 block"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-charcoal-600">
                    Seller: {item.sellerName || 'Local Maker Studio'}
                  </p>
                  <p className="text-sm font-semibold text-terracotta-700 pt-1">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-cream-100">
                  <div className="inline-flex items-center rounded-xl border border-cream-300 bg-cream-50">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="p-2 text-charcoal-700 hover:text-terracotta-600"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-sm font-semibold text-charcoal-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="p-2 text-charcoal-700 hover:text-terracotta-600"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-right min-w-[4.5rem]">
                    <p className="text-sm font-bold text-charcoal-900">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="p-2 rounded-xl text-charcoal-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4 bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-5">
            <h2 className="text-lg font-display font-semibold text-charcoal-900">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm border-b border-cream-100 pb-4">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal ({cartSummary.totalCount} items)</span>
                <span className="font-medium text-charcoal-900">
                  {formatCurrency(cartSummary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Local / Campus Delivery</span>
                <span className="font-medium text-sage-600">Free (Demo)</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-base font-semibold text-charcoal-900">Total</span>
              <span className="text-2xl font-bold text-charcoal-900">
                {formatCurrency(cartSummary.total)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors shadow-sm"
            >
              Proceed to Demo Checkout
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <p className="text-[11px] text-charcoal-400 text-center">
              Simulated checkout for frontend demonstration — no real payment is processed.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
