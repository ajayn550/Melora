import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  MessageSquare,
  Package,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { productService } from '../../services/productService';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import SmartImage from '../../components/common/SmartImage';
import Badge from '../../components/common/Badge';
import ProductCard from '../../components/products/ProductCard';
import EmptyState from '../../components/common/EmptyState';

export default function SellerProfilePage() {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useDemoStore();

  const [seller, setSeller] = useState(null);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      sellerService.getSellerById(sellerId),
      productService.getProductsBySeller(sellerId),
    ])
      .then(([sellerData, products]) => {
        if (!active) return;
        setSeller(sellerData);
        setSellerProducts(products);
      })
      .catch(() => {
        if (active) setSeller(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sellerId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-72 rounded-3xl bg-cream-100 animate-pulse" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={Store}
          title="Seller Profile Not Found"
          description="We could not locate that local studio storefront."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Explore Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  const handleContactSeller = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { notice: 'Please sign in to message this creator.' },
      });
      return;
    }
    const res = await messageService.startOrGetConversation(seller.id);
    if (res.ok && res.conversation) {
      navigate(`/messages?conversationId=${res.conversation.id}`);
    } else {
      showToast(res.error || 'Could not start conversation', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-600 hover:text-terracotta-600"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Marketplace
      </Link>

      <section className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-9 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
              <SmartImage
                src={seller.avatar}
                alt={seller.businessName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="peach">{seller.roleTag}</Badge>
                {seller.customOrdersAvailable && (
                  <Badge tone="sage">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    Accepts Custom Requests
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
                {seller.businessName}
              </h1>

              <p className="text-sm font-medium text-charcoal-700">
                Founded by <strong>{seller.name}</strong>
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-600 pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-terracotta-500" aria-hidden="true" />
                  {seller.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-terracotta-500" aria-hidden="true" />
                  {sellerProducts.length} listed products
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-charcoal-800">
                  <Star className="w-3.5 h-3.5 text-terracotta-500 fill-terracotta-500" aria-hidden="true" />
                  {seller.rating} rating
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={handleContactSeller}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-charcoal-900 text-cream-50 text-sm font-semibold hover:bg-charcoal-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Contact Seller
            </button>

            {seller.customOrdersAvailable && (
              <Link
                to={`/custom-requests?sellerId=${seller.id}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Request Custom Order
              </Link>
            )}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-cream-100 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
              About This Studio
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">{seller.bio}</p>
          </div>
          <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-terracotta-600">
              Specialty
            </h2>
            <p className="text-sm font-medium text-charcoal-900">{seller.specialty}</p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-semibold text-charcoal-900">
            Creations by {seller.businessName}
          </h2>
          <span className="text-sm text-charcoal-600">{sellerProducts.length} items</span>
        </div>

        {sellerProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Listings Yet"
            description="This emerging entrepreneur hasn't published ready-made items yet."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sellerProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
