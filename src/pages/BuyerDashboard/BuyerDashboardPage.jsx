import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ProductCard from '../../components/products/ProductCard';
import FormField from '../../components/forms/FormField';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { customRequestService } from '../../services/customRequestService';
import { formatCurrency } from '../../utils/formatCurrency';

export default function BuyerDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { wishlistIds, cartItems, cartCount, showToast } = useDemoStore();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    location: user.location || 'Campus Hostels',
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const refreshData = async () => {
    try {
      const [ordersList, reqsList, productsList] = await Promise.all([
        orderService.getOrdersByBuyer(),
        customRequestService.getRequestsByBuyer(),
        productService.getAllProducts(),
      ]);
      setOrders(ordersList);
      setRequests(reqsList);
      setAllProducts(productsList);
    } catch (err) {
      console.error('Failed to load buyer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [user?.id]);

  const wishlistProducts = useMemo(
    () => allProducts.filter((p) => wishlistIds.includes(p.id)),
    [allProducts, wishlistIds]
  );

  const handleTabChange = (tabId) => {
    if (tabId === 'cart') {
      navigate('/cart');
      return;
    }
    if (tabId === 'messages') {
      navigate('/messages');
      return;
    }
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleCancelOrder = async () => {
    if (!cancelTarget) return;
    const res = await orderService.cancelOrder(cancelTarget.id);
    if (!res.ok) {
      showToast(res.error || 'Could not cancel order', 'info');
      return;
    }
    await refreshData();
    showToast(`Order ${cancelTarget.orderCode || cancelTarget.id} cancelled`, 'info');
  };

  const handleProposalDecision = async (requestId, accepted) => {
    const res = await customRequestService.confirmProposal(requestId, accepted);
    if (!res.ok) {
      showToast(res.error || 'Action failed', 'info');
      return;
    }
    await refreshData();
    showToast(
      accepted
        ? 'Custom proposal confirmed! The seller can begin crafting.'
        : 'Proposal declined.'
    );
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    showToast('Buyer preferences saved');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'My Orders', icon: Package, badge: orders.length },
    { id: 'cart', label: 'Shopping Cart', icon: ShoppingBag, badge: cartCount },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, badge: wishlistProducts.length },
    { id: 'requests', label: 'Custom Requests', icon: Sparkles, badge: requests.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Cancelled'
  ).length;

  return (
    <DashboardLayout
      title="Buyer Dashboard"
      subtitle="Track your handmade orders, saved creations, and custom maker proposals."
      roleLabel="Buyer Account"
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onLogout={() => {
        logout();
        showToast('Signed out of Buyer Dashboard', 'info');
        navigate('/');
      }}
      headerAction={
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-xs sm:text-sm font-semibold hover:bg-terracotta-600 transition-colors"
        >
          Explore Marketplace
        </Link>
      }
    >
      {loading ? (
        <div className="h-72 rounded-3xl bg-cream-100 animate-pulse" />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Total Orders</p>
                  <p className="text-2xl font-display font-semibold text-charcoal-900 mt-1">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">In Progress</p>
                  <p className="text-2xl font-display font-semibold text-terracotta-600 mt-1">
                    {activeOrdersCount}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Wishlist Items</p>
                  <p className="text-2xl font-display font-semibold text-charcoal-900 mt-1">
                    {wishlistProducts.length}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Custom Requests</p>
                  <p className="text-2xl font-display font-semibold text-charcoal-900 mt-1">
                    {requests.length}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-display font-semibold text-charcoal-900">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders')}
                    className="text-xs font-semibold text-terracotta-600 hover:text-terracotta-700"
                  >
                    View all &rarr;
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-sm text-charcoal-600">
                    You haven&apos;t placed any orders yet. Add items from the Marketplace!
                  </p>
                ) : (
                  <div className="divide-y divide-cream-100">
                    {orders.slice(0, 3).map((order) => (
                      <div
                        key={order.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-semibold text-charcoal-900">
                            {order.orderCode || order.id} • {order.sellerName}
                          </p>
                          <p className="text-xs text-charcoal-600">
                            {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={order.status} />
                          <span className="text-sm font-bold text-charcoal-900">
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-cream-100 border border-cream-200 rounded-3xl p-6 space-y-3">
                <h2 className="text-base font-display font-semibold text-charcoal-900">
                  Recent Activity
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-charcoal-700">
                  <li>• {cartItems.length} product type(s) currently in your Shopping Cart</li>
                  <li>
                    • {requests.filter((r) => r.status === 'Quoted').length} custom request
                    quote(s) ready for review
                  </li>
                  <li>• {wishlistProducts.length} handmade creation(s) saved in your Wishlist</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders placed yet"
                  description="Explore local creations and complete checkout to track orders here."
                  action={
                    <Link
                      to="/marketplace"
                      className="inline-flex px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
                    >
                      Browse Marketplace
                    </Link>
                  }
                />
              ) : (
                orders.map((order) => {
                  const canCancel =
                    order.status === 'Pending' || order.status === 'Accepted';

                  return (
                    <div
                      key={order.id}
                      className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cream-100">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-bold text-base text-charcoal-900">
                              {order.orderCode || order.id}
                            </span>
                            <StatusBadge status={order.status} />
                          </div>
                          <p className="text-xs text-charcoal-600 mt-1">
                            Seller: <strong>{order.sellerName}</strong> • Placed{' '}
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-lg font-bold text-charcoal-900 mr-2">
                            {formatCurrency(order.total)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            Details
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(order)}
                              className="px-3 py-1.5 rounded-xl border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        {order.items.map((item) => (
                          <div
                            key={item.productId}
                            className="flex justify-between text-charcoal-700"
                          >
                            <span>
                              {item.name} × {item.quantity}
                            </span>
                            <span className="font-medium">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Your wishlist is empty"
                  description="Tap the heart icon on any product in the marketplace to save it for later."
                  action={
                    <Link
                      to="/marketplace"
                      className="inline-flex px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
                    >
                      Discover Creations
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Link
                  to="/custom-requests"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-xs font-semibold hover:bg-terracotta-600"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  New Custom Request
                </Link>
              </div>

              {requests.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No custom requests submitted"
                  description="Submit a personalized design brief to any maker who accepts custom orders."
                />
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-terracotta-600">
                            {req.requestCode || req.id}
                          </span>
                          <StatusBadge status={req.status} />
                        </div>
                        <h3 className="font-display font-semibold text-lg text-charcoal-900 mt-1">
                          {req.title}
                        </h3>
                        <p className="text-xs text-charcoal-600">
                          To: <strong>{req.sellerName}</strong> • Qty: {req.quantity} •
                          Budget: {formatCurrency(req.budget)} • Target: {req.preferredDate}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-charcoal-700 leading-relaxed">
                      {req.designDescription}
                    </p>

                    {req.sellerProposal && (
                      <div className="p-4 rounded-2xl bg-peach-100/60 border border-peach-200 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                            Seller Response
                          </p>
                          {req.sellerProposal.proposedPrice && (
                            <p className="text-sm font-bold text-charcoal-900">
                              Quote: {formatCurrency(req.sellerProposal.proposedPrice)} •{' '}
                              {req.sellerProposal.estimatedDays}
                            </p>
                          )}
                        </div>
                        <p className="text-sm text-charcoal-800">
                          {req.sellerProposal.responseNote}
                        </p>

                        {req.status === 'Quoted' && (
                          <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handleProposalDecision(req.id, true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-600 text-white text-xs font-semibold hover:opacity-90"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Confirm Proposal
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProposalDecision(req.id, false)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-cream-300 bg-white text-charcoal-800 text-xs font-semibold hover:bg-cream-100"
                            >
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {(activeTab === 'profile' || activeTab === 'settings') && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-8 shadow-soft space-y-5 max-w-2xl"
            >
              <h2 className="text-xl font-display font-semibold text-charcoal-900">
                {activeTab === 'profile' ? 'Buyer Profile' : 'Account Preferences'}
              </h2>
              <FormField
                id="buyer-name"
                label="Full name"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                }
              />
              <FormField
                id="buyer-phone"
                label="Phone number"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
              />
              <FormField
                id="buyer-location"
                label="Default delivery address / hostel"
                value={profileForm.location}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, location: e.target.value }))
                }
              />
              <Button type="submit">Save Preferences</Button>
            </form>
          )}
        </>
      )}

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Order Details — ${selectedOrder.orderCode || selectedOrder.id}`
            : 'Order'
        }
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-charcoal-600">Status</span>
              <StatusBadge status={selectedOrder.status} />
            </div>
            <div>
              <p className="text-xs font-semibold text-charcoal-400 uppercase">
                Delivery Info
              </p>
              <p className="text-charcoal-900 font-medium mt-1">
                {selectedOrder.buyerName} • {selectedOrder.buyerPhone}
              </p>
              <p className="text-charcoal-600">{selectedOrder.deliveryAddress}</p>
              {selectedOrder.notes && (
                <p className="text-xs text-terracotta-700 mt-1">
                  Note: {selectedOrder.notes}
                </p>
              )}
            </div>
            <div className="border-t border-cream-100 pt-3 space-y-2">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-cream-200 font-bold text-base">
                <span>Total</span>
                <span>{formatCurrency(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelOrder}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${cancelTarget?.orderCode || cancelTarget?.id}?`}
        confirmLabel="Yes, Cancel Order"
      />
    </DashboardLayout>
  );
}
