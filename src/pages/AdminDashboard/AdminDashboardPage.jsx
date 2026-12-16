import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Flag,
  FolderKanban,
  LayoutDashboard,
  Package,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/forms/FormField';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import { formatCurrency } from '../../utils/formatCurrency';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showToast } = useDemoStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    buyersCount: 0,
    sellersCount: 0,
    productsCount: 0,
    ordersCount: 0,
  });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState(() => adminService.getReports());
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const [removeTarget, setRemoveTarget] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  const refreshAdminData = async () => {
    try {
      const [overviewRes, usersList, productsList, catsList] = await Promise.all([
        adminService.getOverview(),
        adminService.getAllUsers(),
        productService.getAllProducts({ includeUnavailable: 'true' }),
        productService.getCategories(),
      ]);

      setStats(overviewRes.stats || stats);
      setActivity(overviewRes.activity || []);
      setUsers(usersList);
      setProducts(productsList);
      setCategories(catsList);
      setReports(adminService.getReports());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAdminData();
  }, []);

  const handleToggleUser = async (targetUser) => {
    const res = await adminService.toggleUserStatus(targetUser.id);
    if (!res.ok) {
      showToast(res.error || 'Could not update user', 'info');
      return;
    }
    await refreshAdminData();
    showToast(`${targetUser.fullName} marked as ${res.status}`, 'info');
  };

  const handleRemoveProduct = async () => {
    if (!removeTarget) return;
    const res = await productService.deleteProduct(removeTarget.id);
    if (!res.ok) {
      showToast(res.error || 'Failed to delete listing', 'info');
      return;
    }
    await refreshAdminData();
    showToast(`Removed "${removeTarget.name}" from MongoDB`, 'info');
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      showToast('Enter a category name', 'info');
      return;
    }
    const res = await adminService.addCategory({
      name: newCategoryName,
      shortDescription: newCategoryDesc,
    });
    if (!res.ok) {
      showToast(res.error || 'Could not add category', 'info');
      return;
    }
    setNewCategoryName('');
    setNewCategoryDesc('');
    await refreshAdminData();
    showToast(`Added category "${res.category.name}"`);
  };

  const handleResolveReport = (reportId, nextStatus) => {
    adminService.resolveReport(reportId, nextStatus);
    setReports(adminService.getReports());
    showToast(`Report ${reportId} marked ${nextStatus}`);
  };

  const openReportsCount = reports.filter((r) => r.status === 'Open').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, badge: users.length },
    { id: 'products', label: 'Product Listings', icon: Package, badge: products.length },
    { id: 'categories', label: 'Categories', icon: FolderKanban, badge: categories.length },
    { id: 'reports', label: 'Reported Content', icon: Flag, badge: openReportsCount },
    { id: 'activity', label: 'Platform Activity', icon: Activity },
  ];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Oversee users, product listings, craft categories, and community safety in MongoDB."
      roleLabel="Admin Control"
      user={user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={() => {
        logout();
        showToast('Signed out of Admin Dashboard', 'info');
        navigate('/');
      }}
    >
      {loading ? (
        <div className="h-72 rounded-3xl bg-cream-100 animate-pulse" />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs text-charcoal-600">Total Users</p>
                  <p className="text-2xl font-display font-semibold mt-1">{stats.totalUsers}</p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs text-charcoal-600">Buyers</p>
                  <p className="text-2xl font-display font-semibold mt-1">{stats.buyersCount}</p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs text-charcoal-600">Sellers</p>
                  <p className="text-2xl font-display font-semibold text-terracotta-600 mt-1">
                    {stats.sellersCount}
                  </p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
                  <p className="text-xs text-charcoal-600">Products</p>
                  <p className="text-2xl font-display font-semibold mt-1">{stats.productsCount}</p>
                </div>
                <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft col-span-2 sm:col-span-1">
                  <p className="text-xs text-charcoal-600">Total Orders</p>
                  <p className="text-2xl font-display font-semibold text-sage-600 mt-1">
                    {stats.ordersCount}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-3">
                <h2 className="text-lg font-display font-semibold text-charcoal-900">
                  Recent Platform Activity
                </h2>
                <ul className="divide-y divide-cream-100">
                  {activity.map((item) => (
                    <li key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <span className="text-charcoal-800">{item.message}</span>
                      <span className="text-xs text-charcoal-400 shrink-0">{item.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white border border-cream-200 rounded-3xl p-5 sm:p-6 shadow-soft space-y-4">
              <h2 className="text-lg font-display font-semibold text-charcoal-900">
                Registered Accounts ({users.length})
              </h2>
              <div className="divide-y divide-cream-100">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-charcoal-900">{u.fullName}</p>
                        <span className="text-[11px] uppercase font-semibold px-2 py-0.5 rounded-full bg-cream-100 text-charcoal-700">
                          {u.role}
                        </span>
                        <StatusBadge status={u.status} />
                      </div>
                      <p className="text-xs text-charcoal-600 mt-0.5">
                        {u.email} • {u.phone}
                      </p>
                    </div>

                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleToggleUser(u)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors self-start sm:self-center ${
                          u.status === 'suspended'
                            ? 'border-sage-600/30 bg-sage-100 text-sage-600 hover:opacity-90'
                            : 'border-red-200 text-red-700 hover:bg-red-50'
                        }`}
                      >
                        {u.status === 'suspended' ? 'Activate Account' : 'Suspend Account'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="bg-white border border-cream-200 rounded-3xl p-5 sm:p-6 shadow-soft space-y-4">
              <h2 className="text-lg font-display font-semibold text-charcoal-900">
                Marketplace Listings ({products.length})
              </h2>
              <div className="divide-y divide-cream-100">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-charcoal-900">{product.name}</p>
                      <p className="text-xs text-charcoal-600">
                        {product.category} • Seller: {product.sellerName} •{' '}
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRemoveTarget(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 self-start sm:self-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove Listing
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4"
              >
                <h2 className="text-lg font-display font-semibold text-charcoal-900">
                  Add New Category
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="newCategoryName"
                    label="Category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Digital Illustrations"
                  />
                  <FormField
                    id="newCategoryDesc"
                    label="Short description"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    placeholder="e.g. Custom wallpapers, stickers & zines"
                  />
                </div>
                <Button type="submit">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Category
                </Button>
              </form>

              <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-cream-50 border border-cream-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-charcoal-900">{cat.name}</p>
                      <p className="text-xs text-charcoal-600">{cat.shortDescription}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-cream-200 shrink-0">
                      {cat.productCount} items
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-4">
              <h2 className="text-lg font-display font-semibold text-charcoal-900">
                Reported Content Queue
              </h2>
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl bg-cream-50 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-terracotta-600">{rep.id}</span>
                      <StatusBadge status={rep.status} />
                    </div>
                    <p className="text-sm font-semibold text-charcoal-900">{rep.targetTitle}</p>
                    <p className="text-xs text-charcoal-600">
                      Reason: {rep.reason} • Reported by {rep.reportedBy}
                    </p>
                  </div>
                  {rep.status === 'Open' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleResolveReport(rep.id, 'Resolved')}
                        className="px-3 py-1.5 rounded-xl bg-sage-600 text-white text-xs font-semibold"
                      >
                        Mark Resolved
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolveReport(rep.id, 'Dismissed')}
                        className="px-3 py-1.5 rounded-xl border border-cream-300 bg-white text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="bg-white border border-cream-200 rounded-3xl p-6 shadow-soft space-y-3">
              <h2 className="text-lg font-display font-semibold text-charcoal-900">
                Platform Activity Log
              </h2>
              <ul className="divide-y divide-cream-100">
                {activity.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <span className="text-charcoal-800">{item.message}</span>
                    <span className="text-xs text-charcoal-400 shrink-0">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveProduct}
        title="Remove Flagged Listing"
        message={`Remove "${removeTarget?.name}" from MongoDB?`}
        confirmLabel="Remove Listing"
      />
    </DashboardLayout>
  );
}
