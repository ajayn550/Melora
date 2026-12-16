import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  LayoutDashboard,
  MessageSquare,
  Minus,
  Package,
  Plus,
  PlusCircle,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import SmartImage from '../../components/common/SmartImage';
import ProductForm from '../../components/forms/ProductForm';
import FormField from '../../components/forms/FormField';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import { productService } from '../../services/productService';
import { orderService, ORDER_STATUSES } from '../../services/orderService';
import { customRequestService } from '../../services/customRequestService';
import { sellerService } from '../../services/sellerService';
import { formatCurrency } from '../../utils/formatCurrency';

export default function SellerDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showToast } = useDemoStore();

  const sellerId = user.sellerId;

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [respondingRequest, setRespondingRequest] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    proposedPrice: '',
    estimatedDays: '4 days',
    responseNote: '',
  });

  const [profileForm, setProfileForm] = useState({
    businessName: user.businessName || '',
    location: user.location || 'Campus Craft Hub',
    specialty: 'Handmade & customizable creations',
    bio: '',
    customOrdersAvailable: true,
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const refreshAll = async () => {
    try {
      const [cats, prodList, ordList, reqList, sellerData] = await Promise.all([
        productService.getCategories(),
        sellerId
          ? productService.getProductsBySeller(sellerId, { includeUnavailable: true })
          : Promise.resolve([]),
        orderService.getOrdersBySeller(),
        customRequestService.getRequestsBySeller(),
        sellerId ? sellerService.getSellerById(sellerId) : Promise.resolve(null),
      ]);

      setCategories(cats);
      setProducts(prodList);
      setOrders(ordList);
      setRequests(reqList);

      if (sellerData) {
        setProfileForm({
          businessName: sellerData.businessName || '',
          location: sellerData.location || '',
          specialty: sellerData.specialty || '',
          bio: sellerData.bio || '',
          customOrdersAvailable: sellerData.customOrdersAvailable ?? true,
        });
      }
    } catch (err) {
      console.error('Failed to load seller dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, [sellerId]);

  const handleTabChange = (tabId) => {
    if (tabId === 'messages') {
      navigate('/messages');
      return;
    }
    setEditingProduct(null);
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleProductSubmit = async (payload) => {
    const res = editingProduct
      ? await productService.updateProduct(editingProduct.id, payload)
      : await productService.addProduct(payload);

    if (!res.ok) {
      showToast(res.error || 'Failed to save product', 'info');
      return;
    }

    showToast(
      editingProduct
        ? `Updated "${payload.name}"`
        : `Published "${payload.name}" to Marketplace!`
    );
    setEditingProduct(null);
    await refreshAll();
    handleTabChange('manage-products');
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    const res = await productService.deleteProduct(deleteTarget.id);
    if (!res.ok) {
      showToast(res.error || 'Could not delete product', 'info');
      return;
    }
    await refreshAll();
    showToast(`Deleted "${deleteTarget.name}"`, 'info');
  };

  const handleAdjustStock = async (product, delta) => {
    const nextStock = Math.max(0, product.stock + delta);
    await productService.updateProduct(product.id, { stock: nextStock });
    await refreshAll();
  };

  const handleToggleAvailability = async (product) => {
    const nextVisible = product.isAvailable === false;
    await productService.updateProduct(product.id, { isAvailable: nextVisible });
    await refreshAll();
    showToast(
      nextVisible
        ? `"${product.name}" is now visible in Marketplace`
        : `"${product.name}" hidden from Marketplace`,
      'info'
    );
  };

  const handleOrderStatusChange = async (order, nextStatus) => {
    const res = await orderService.updateOrderStatus(order.id, nextStatus);
    if (!res.ok) {
      showToast(res.error || 'Could not update status', 'info');
      return;
    }
    await refreshAll();
    showToast(`Order ${order.orderCode || order.id} updated to ${nextStatus}`);
  };

  const openQuoteModal = (req) => {
    setRespondingRequest(req);
    setQuoteForm({
      proposedPrice: String(req.budget || ''),
      estimatedDays: '4 days',
      responseNote: '',
    });
  };

  const handleSendQuote = async (action) => {
    if (!respondingRequest) return;
    if (action === 'quote' && (!quoteForm.proposedPrice || !quoteForm.responseNote.trim())) {
      showToast('Enter a proposed price and brief note before sending quote', 'info');
      return;
    }

    const res = await customRequestService.respondToRequest(respondingRequest.id, {
      action,
      proposedPrice: quoteForm.proposedPrice,
      estimatedDays: quoteForm.estimatedDays,
      responseNote: quoteForm.responseNote,
    });

    if (!res.ok) {
      showToast(res.error || 'Failed to respond', 'info');
      return;
    }

    setRespondingRequest(null);
    await refreshAll();
    showToast(
      action === 'reject'
        ? `Request ${respondingRequest.requestCode || respondingRequest.id} declined`
        : `Quote sent for ${respondingRequest.requestCode || respondingRequest.id}!`
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await sellerService.updateMyProfile(profileForm);
    if (!res.ok) {
      showToast(res.error || 'Could not update profile', 'info');
      return;
    }
    await refreshAll();
    showToast('Seller profile updated in MongoDB!');
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'Completed').length;
  const pendingRequestsCount = requests.filter((r) => r.status === 'Pending').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-products', label: 'My Products', icon: ShoppingBag, badge: products.length },
    { id: 'add-product', label: 'Add Product', icon: PlusCircle },
    { id: 'manage-products', label: 'Manage Products', icon: Package },
    { id: 'orders', label: 'Incoming Orders', icon: Store, badge: pendingOrdersCount },
    { id: 'requests', label: 'Custom Requests', icon: Sparkles, badge: pendingRequestsCount },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Seller Profile', icon: Store },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <DashboardLayout
      title="Seller Dashboard"
      subtitle="Manage your handmade catalog, incoming customer orders, and custom requests."
      roleLabel="Seller Studio"
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onLogout={() => {
        logout();
        showToast('Signed out of Seller Dashboard', 'info');
        navigate('/');
      }}
      headerAction={
        <div className="flex items-center gap-2">
          {sellerId && (
            <Link
              to={`/sellers/${sellerId}`}
              className="px-3.5 py-2 rounded-xl border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100"
            >
              Public Storefront
            </Link>
          )}
          <button
            type="button"
            onClick={() => handleTabChange('add-product')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta-500 text-cream-50 text-xs font-semibold hover:bg-terracotta-600"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Add Product
          </button>
        </div>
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
                  <p className="text-xs font-medium text-charcoal-600">Total Products</p>
                  <p className="text-2xl font-display font-semibold text-charcoal-900 mt-1">
                    {products.length}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Total Orders</p>
                  <p className="text-2xl font-display font-semibold text-charcoal-900 mt-1">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Pending Orders</p>
                  <p className="text-2xl font-display font-semibold text-terracotta-600 mt-1">
                    {pendingOrdersCount}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs font-medium text-charcoal-600">Completed Orders</p>
                  <p className="text-2xl font-display font-semibold text-sage-600 mt-1">
                    {completedOrdersCount}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => handleTabChange('add-product')}
                  className="p-4 rounded-2xl bg-peach-100/70 border border-peach-200 text-left hover:bg-peach-100 transition-colors"
                >
                  <p className="text-sm font-semibold text-terracotta-700">+ Add New Product</p>
                  <p className="text-xs text-charcoal-600 mt-1">
                    Publish a ready-made or customizable craft
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('orders')}
                  className="p-4 rounded-2xl bg-white border border-cream-200 text-left hover:border-terracotta-300 transition-colors"
                >
                  <p className="text-sm font-semibold text-charcoal-900">
                    Review Incoming Orders ({pendingOrdersCount})
                  </p>
                  <p className="text-xs text-charcoal-600 mt-1">
                    Accept orders &amp; update fulfillment progress
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('requests')}
                  className="p-4 rounded-2xl bg-white border border-cream-200 text-left hover:border-terracotta-300 transition-colors"
                >
                  <p className="text-sm font-semibold text-charcoal-900">
                    Custom Requests ({pendingRequestsCount} awaiting quote)
                  </p>
                  <p className="text-xs text-charcoal-600 mt-1">
                    Propose pricing &amp; crafting timeline
                  </p>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4">
                  <h2 className="text-lg font-display font-semibold text-charcoal-900">
                    Recent Orders
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-charcoal-600">No incoming orders yet.</p>
                  ) : (
                    <div className="divide-y divide-cream-100">
                      {orders.slice(0, 4).map((order) => (
                        <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-charcoal-900">
                              {order.orderCode || order.id} • {order.buyerName}
                            </p>
                            <p className="text-xs text-charcoal-600">
                              {order.items.length} item(s) • {formatCurrency(order.total)}
                            </p>
                          </div>
                          <StatusBadge status={order.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4">
                  <h2 className="text-lg font-display font-semibold text-charcoal-900">
                    Product Performance &amp; Stock
                  </h2>
                  {products.length === 0 ? (
                    <p className="text-sm text-charcoal-600">No products listed yet.</p>
                  ) : (
                    <div className="divide-y divide-cream-100">
                      {products.slice(0, 4).map((p) => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-charcoal-900 truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-charcoal-600">
                              {formatCurrency(p.price)} • Rating {p.rating || 5.0}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              p.stock > 3
                                ? 'bg-sage-100 text-sage-600'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'add-product' || editingProduct) && (
            <ProductForm
              categories={categories}
              initialProduct={editingProduct}
              onSubmit={handleProductSubmit}
              onCancel={
                editingProduct
                  ? () => {
                      setEditingProduct(null);
                      handleTabChange('manage-products');
                    }
                  : null
              }
            />
          )}

          {(activeTab === 'my-products' || activeTab === 'manage-products') &&
            !editingProduct && (
              <div className="space-y-4">
                {products.length === 0 ? (
                  <EmptyState
                    icon={Package}
                    title="No products listed yet"
                    description="Add your first handmade or customizable creation to showcase it on MELORA."
                    action={
                      <button
                        type="button"
                        onClick={() => handleTabChange('add-product')}
                        className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
                      >
                        + Add Product
                      </button>
                    }
                  />
                ) : (
                  products.map((product) => (
                    <div
                      key={product.id}
                      className="bg-white border border-cream-200 rounded-2xl p-4 sm:p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                          <SmartImage
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-semibold text-base text-charcoal-900 truncate">
                              {product.name}
                            </h3>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                product.isAvailable !== false
                                  ? 'bg-sage-100 text-sage-600'
                                  : 'bg-cream-200 text-charcoal-700'
                              }`}
                            >
                              {product.isAvailable !== false ? 'Available' : 'Hidden'}
                            </span>
                          </div>
                          <p className="text-xs text-charcoal-600">
                            {product.category} • <strong>{formatCurrency(product.price)}</strong>
                            {product.isCustomizable ? ' • Customizable' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2 md:pt-0 border-t md:border-t-0 border-cream-100">
                        <div className="inline-flex items-center rounded-xl border border-cream-300 bg-cream-50 text-xs">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(product, -1)}
                            aria-label={`Decrease stock for ${product.name}`}
                            className="p-1.5 hover:text-terracotta-600"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-2 font-semibold">{product.stock} stock</span>
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(product, 1)}
                            aria-label={`Increase stock for ${product.name}`}
                            className="p-1.5 hover:text-terracotta-600"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(product)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100"
                        >
                          {product.isAvailable !== false ? 'Hide' : 'Show'}
                        </button>

                        <Link
                          to={`/products/${product.id}`}
                          aria-label={`View ${product.name}`}
                          className="p-2 rounded-xl border border-cream-300 text-charcoal-700 hover:bg-cream-100"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-2 rounded-xl border border-cream-300 text-charcoal-700 hover:bg-cream-100"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <EmptyState
                  icon={Store}
                  title="No incoming orders yet"
                  description="Orders placed by buyers for your products will appear here."
                />
              ) : (
                orders.map((order) => (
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
                          Customer: <strong>{order.buyerName}</strong> ({order.buyerPhone})
                        </p>
                        <p className="text-xs text-charcoal-600">
                          Address: {order.deliveryAddress}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-terracotta-700 mt-1">
                            Buyer note: {order.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-bold text-charcoal-900 mr-2">
                          {formatCurrency(order.total)}
                        </span>

                        {order.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOrderStatusChange(order, 'Accepted')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage-600 text-white text-xs font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOrderStatusChange(order, 'Cancelled')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                            >
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Reject
                            </button>
                          </>
                        )}

                        <select
                          aria-label={`Update status for order ${order.orderCode || order.id}`}
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs font-semibold bg-white focus:outline-none focus:border-terracotta-500"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1 text-sm">
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex justify-between text-charcoal-700">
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
                ))
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No custom requests yet"
                  description="When buyers submit custom design briefs to your studio, they appear here."
                />
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-terracotta-600">
                            {req.requestCode || req.id}
                          </span>
                          <StatusBadge status={req.status} />
                        </div>
                        <h3 className="font-display font-semibold text-lg text-charcoal-900">
                          {req.title}
                        </h3>
                        <p className="text-xs text-charcoal-600">
                          From: <strong>{req.buyerName}</strong> • Qty: {req.quantity} •
                          Target Budget: {formatCurrency(req.budget)} • Needed by:{' '}
                          {req.preferredDate}
                        </p>
                      </div>

                      {req.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => openQuoteModal(req)}
                          className="px-4 py-2 rounded-xl bg-terracotta-500 text-cream-50 text-xs font-semibold hover:bg-terracotta-600 shrink-0"
                        >
                          Review &amp; Respond
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-charcoal-700 leading-relaxed">
                      {req.designDescription}
                    </p>

                    {req.referenceImage && (
                      <div className="flex items-center gap-3 pt-1">
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-cream-200">
                          <SmartImage
                            src={req.referenceImage}
                            alt="Buyer reference"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-xs text-charcoal-500">Buyer reference image</span>
                      </div>
                    )}

                    {req.sellerProposal && (
                      <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 text-xs text-charcoal-700">
                        <strong>Your Response:</strong>{' '}
                        {req.sellerProposal.proposedPrice
                          ? `${formatCurrency(req.sellerProposal.proposedPrice)} (${req.sellerProposal.estimatedDays}) — `
                          : ''}
                        {req.sellerProposal.responseNote}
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
                Studio Profile &amp; Settings
              </h2>
              <FormField
                id="businessName"
                label="Shop / Business Name"
                value={profileForm.businessName}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, businessName: e.target.value }))
                }
              />
              <FormField
                id="seller-location"
                label="Campus / Local Hub Location"
                value={profileForm.location}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, location: e.target.value }))
                }
              />
              <FormField
                id="seller-specialty"
                label="Creative Specialty"
                value={profileForm.specialty}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, specialty: e.target.value }))
                }
              />
              <div className="space-y-1.5">
                <label htmlFor="seller-bio" className="block text-sm font-medium text-charcoal-900">
                  Maker Story / Bio
                </label>
                <textarea
                  id="seller-bio"
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm focus:outline-none focus:border-terracotta-500"
                />
              </div>
              <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-cream-200 bg-cream-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.customOrdersAvailable}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      customOrdersAvailable: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-terracotta-500"
                />
                <span className="text-sm font-medium text-charcoal-900">
                  Accept Customized Product Requests
                </span>
              </label>
              <Button type="submit">Save Studio Profile</Button>
            </form>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product Listing"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This removes it from MongoDB and the marketplace.`}
        confirmLabel="Delete Product"
      />

      <Modal
        isOpen={Boolean(respondingRequest)}
        onClose={() => setRespondingRequest(null)}
        title={
          respondingRequest
            ? `Respond to ${respondingRequest.requestCode || respondingRequest.id}`
            : 'Respond to Custom Request'
        }
      >
        {respondingRequest && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200 text-xs space-y-1">
              <p className="font-semibold text-charcoal-900">
                {respondingRequest.title}
              </p>
              <p className="text-charcoal-600">{respondingRequest.designDescription}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                id="proposedPrice"
                label="Proposed Price (₹)"
                type="number"
                value={quoteForm.proposedPrice}
                onChange={(e) =>
                  setQuoteForm((q) => ({ ...q, proposedPrice: e.target.value }))
                }
              />
              <FormField
                id="estimatedDays"
                label="Estimated Completion"
                value={quoteForm.estimatedDays}
                onChange={(e) =>
                  setQuoteForm((q) => ({ ...q, estimatedDays: e.target.value }))
                }
                placeholder="e.g. 5 days"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="responseNote"
                className="block text-sm font-medium text-charcoal-900"
              >
                Message to Buyer
              </label>
              <textarea
                id="responseNote"
                rows={3}
                value={quoteForm.responseNote}
                onChange={(e) =>
                  setQuoteForm((q) => ({ ...q, responseNote: e.target.value }))
                }
                placeholder="Share material notes, color options, or delivery plan..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm focus:outline-none focus:border-terracotta-500"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => handleSendQuote('reject')}>
                Decline Request
              </Button>
              <Button onClick={() => handleSendQuote('quote')}>
                Send Proposal to Buyer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
