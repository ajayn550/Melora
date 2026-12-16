import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatCurrency';
import FormField from '../../components/forms/FormField';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import AuthAlert from '../../components/forms/AuthAlert';

export default function CheckoutPage() {
  const { cartItems, cartSummary, clearCart, showToast } = useDemoStore();
  const { user, isAuthenticated, loginAsDemoRole } = useAuth();
  const location = useLocation();

  const [formData, setFormData] = useState({
    customerName: user?.fullName || '',
    contactNumber: user?.phone || '',
    deliveryAddress: '',
    instructions: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [confirmedOrders, setConfirmedOrders] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!isAuthenticated) {
      setApiError('Please sign in first so your order can be saved to your MongoDB account.');
      return;
    }

    const nextErrors = {};

    if (!formData.customerName.trim()) {
      nextErrors.customerName = 'Customer name is required.';
    }
    if (!formData.contactNumber.trim() || formData.contactNumber.trim().length < 8) {
      nextErrors.contactNumber = 'Enter a valid contact number.';
    }
    if (!formData.deliveryAddress.trim() || formData.deliveryAddress.trim().length < 8) {
      nextErrors.deliveryAddress = 'Please enter a full campus or local delivery address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    const result = await orderService.createOrdersFromCheckout(formData, cartItems);
    setSubmitting(false);

    if (!result.ok) {
      setApiError(result.error);
      return;
    }

    clearCart();
    setConfirmedOrders(result.orders);
    showToast(`Order ${result.orders[0]?.orderCode || ''} saved to MongoDB!`);
  };

  if (confirmedOrders) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-cream-200 rounded-3xl p-8 sm:p-10 shadow-soft text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-sage-100 text-sage-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
            Demo Order Confirmed!
          </h1>

          <p className="text-sm text-charcoal-600 leading-relaxed">
            Thank you for supporting local creators on MELORA. Your simulated order
            has been recorded locally and routed to the seller(s).
          </p>

          <div className="space-y-3 text-left pt-2">
            {confirmedOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-cream-50 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-bold text-charcoal-900">
                    {order.orderCode || order.id} • {order.sellerName}
                  </p>
                  <p className="text-xs text-charcoal-600">
                    {order.items.length} item(s) • Status: {order.status}
                  </p>
                </div>
                <span className="text-base font-bold text-terracotta-700">
                  {formatCurrency(order.total)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <Link
              to={isAuthenticated ? '/buyer-dashboard?tab=orders' : '/login'}
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
            >
              {isAuthenticated ? 'Track in Buyer Dashboard' : 'Sign in to Track Order'}
            </Link>
            <Link
              to="/marketplace"
              className="px-5 py-2.5 rounded-xl border border-cream-300 text-sm font-semibold text-charcoal-800 hover:bg-cream-100 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Add handmade items to your shopping cart before proceeding to checkout."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
            >
              Browse Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-600 hover:text-terracotta-600"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Cart
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-cream-200 rounded-3xl p-6 sm:p-8 shadow-soft space-y-5"
          noValidate
        >
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
              Demo Checkout
            </h1>
            <p className="text-sm text-charcoal-600">
              Provide delivery details so the maker can prepare and fulfill your order.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-peach-100/70 border border-peach-200 flex items-start gap-2.5 text-xs text-terracotta-700">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Database Connected:</strong> Confirming this order validates stock
              on the Express server and saves the order in MongoDB.
            </span>
          </div>

          {!isAuthenticated && (
            <div className="p-4 rounded-2xl bg-cream-100 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-2 text-charcoal-800 font-medium">
                <Lock className="w-4 h-4 text-terracotta-600 shrink-0" aria-hidden="true" />
                Sign in required to save orders to your account.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await loginAsDemoRole('buyer');
                    if (res.ok) {
                      setFormData((f) => ({
                        ...f,
                        customerName: res.user.fullName,
                        contactNumber: res.user.phone,
                      }));
                      showToast('Signed in as Demo Buyer');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-terracotta-500 text-cream-50 font-semibold"
                >
                  Quick Demo Buyer
                </button>
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="px-3 py-1.5 rounded-xl border border-cream-300 bg-white font-semibold"
                >
                  Sign In
                </Link>
              </div>
            </div>
          )}

          {apiError && <AuthAlert type="error" message={apiError} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="customerName"
              label="Customer name"
              value={formData.customerName}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              error={errors.customerName}
              required
            />

            <FormField
              id="contactNumber"
              label="Contact number"
              type="tel"
              value={formData.contactNumber}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              error={errors.contactNumber}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="deliveryAddress"
              className="block text-sm font-medium text-charcoal-900"
            >
              Delivery address <span className="text-terracotta-600">*</span>
            </label>
            <textarea
              id="deliveryAddress"
              name="deliveryAddress"
              rows={3}
              value={formData.deliveryAddress}
              onChange={handleChange}
              placeholder="Hostel block, department room, or neighborhood address..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white focus:outline-none ${
                errors.deliveryAddress
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-cream-300 focus:border-terracotta-500'
              }`}
            />
            {errors.deliveryAddress && (
              <p className="text-xs font-medium text-red-600">
                {errors.deliveryAddress}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="instructions"
              className="block text-sm font-medium text-charcoal-900"
            >
              Additional instructions <span className="text-xs text-charcoal-400">(Optional)</span>
            </label>
            <textarea
              id="instructions"
              name="instructions"
              rows={2}
              value={formData.instructions}
              onChange={handleChange}
              placeholder="Gift note, preferred campus pickup window, etc."
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white focus:outline-none focus:border-terracotta-500"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting
              ? 'Placing order...'
              : `Confirm Order (${formatCurrency(cartSummary.total)})`}
          </Button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-display font-semibold text-charcoal-900">
            Items in Your Order
          </h2>

          <div className="divide-y divide-cream-100">
            {cartItems.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-charcoal-900 truncate">{item.name}</p>
                  <p className="text-xs text-charcoal-600">
                    Qty {item.quantity} • {item.sellerName}
                  </p>
                </div>
                <span className="font-semibold text-charcoal-900 shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-cream-200 flex justify-between items-baseline">
            <span className="font-semibold text-charcoal-900">Total</span>
            <span className="text-2xl font-bold text-terracotta-700">
              {formatCurrency(cartSummary.total)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
