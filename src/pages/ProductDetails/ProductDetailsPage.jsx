import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Heart,
  MessageSquare,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { sellerService } from '../../services/sellerService';
import { messageService } from '../../services/messageService';
import { formatCurrency } from '../../utils/formatCurrency';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAuth } from '../../context/AuthContext';
import SmartImage from '../../components/common/SmartImage';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ProductCard from '../../components/products/ProductCard';
import EmptyState from '../../components/common/EmptyState';

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart, isWishlisted, toggleWishlist, showToast } = useDemoStore();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQuantity(1);

    productService
      .getProductDetails(productId)
      .then(async ({ product: prod, relatedProducts: related }) => {
        if (!active) return;
        setProduct(prod);
        setRelatedProducts(related);
        if (prod) {
          const imgs = prod.gallery?.length ? prod.gallery : [prod.image];
          setSelectedImage(imgs[0]);
          const sellerData = await sellerService.getSellerById(prod.sellerId).catch(() => null);
          if (active) setSeller(sellerData);
        }
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-96 rounded-3xl bg-cream-100 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Product Not Found"
          description="This creation may have been removed by the seller or admin."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
          }
        />
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const saved = isWishlisted(product.id);
  const maxQty = Math.max(1, product.stock || 10);

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const handleContactSeller = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { notice: 'Please sign in to message this seller.' },
      });
      return;
    }

    const res = await messageService.startOrGetConversation(product.sellerId);
    if (res.ok && res.conversation) {
      navigate(`/messages?conversationId=${res.conversation.id}`);
    } else {
      showToast(res.error || 'Could not start conversation', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-charcoal-600">
        <Link to="/marketplace" className="hover:text-terracotta-600 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Marketplace
        </Link>
        <span>/</span>
        <Link
          to={`/marketplace?category=${product.categorySlug}`}
          className="hover:text-terracotta-600"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-charcoal-900 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-cream-100 border border-cream-200 shadow-soft">
            <SmartImage
              src={selectedImage || product.image}
              alt={product.name}
              eager
              fallbackText={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {gallery.map((imgUrl, index) => (
                <button
                  key={`${imgUrl}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    selectedImage === imgUrl
                      ? 'border-terracotta-500 ring-2 ring-terracotta-200'
                      : 'border-cream-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage
                    src={imgUrl}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="peach">{product.category}</Badge>
              {product.isCustomizable && (
                <Badge tone="terracotta">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  Customizable
                </Badge>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700 ml-auto">
                <Star className="w-4 h-4 text-terracotta-500 fill-terracotta-500" aria-hidden="true" />
                {product.rating || 4.9}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-display font-semibold text-charcoal-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-charcoal-900">
                {formatCurrency(product.price)}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  product.stock > 0 ? 'text-sage-600' : 'text-red-600'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {product.stock > 0
                  ? `${product.stock} in stock • Ready to ship`
                  : 'Currently out of stock'}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
            {product.description || product.shortDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-xs">
            <div>
              <span className="text-charcoal-400 uppercase tracking-wider font-semibold">
                Materials
              </span>
              <p className="text-charcoal-900 font-medium mt-1">
                {product.materials || 'Small-batch handmade craft materials'}
              </p>
            </div>
            <div>
              <span className="text-charcoal-400 uppercase tracking-wider font-semibold inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Crafting Lead Time
              </span>
              <p className="text-charcoal-900 font-medium mt-1">
                {product.turnaroundDays || '3–4 days'}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-cream-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-charcoal-700 hover:text-terracotta-600"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-4 text-sm font-semibold text-charcoal-900 min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-charcoal-700 hover:text-terracotta-600"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                  saved
                    ? 'border-terracotta-400 bg-terracotta-50 text-terracotta-700'
                    : 'border-cream-300 bg-white text-charcoal-700 hover:border-terracotta-300'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                {saved ? 'Saved to Wishlist' : 'Save to Wishlist'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                size="lg"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, quantity)}
                className="w-full"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Add to Cart
              </Button>

              <Button
                variant="secondary"
                size="lg"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="w-full"
              >
                Buy Now
              </Button>
            </div>

            {product.isCustomizable && (
              <Link
                to={`/custom-requests?productId=${product.id}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-peach-100 border border-terracotta-200 text-terracotta-700 text-sm font-semibold hover:bg-peach-200 transition-colors"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Request Customization for This Piece
              </Link>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white border border-cream-200 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
                <SmartImage
                  src={seller?.avatar || '/images/seller-ananya.svg'}
                  alt={product.sellerName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs text-charcoal-400 font-medium">Crafted by</p>
                <Link
                  to={`/sellers/${product.sellerId}`}
                  className="font-display font-semibold text-base text-charcoal-900 hover:text-terracotta-600"
                >
                  {product.sellerName}
                </Link>
                {seller && <p className="text-xs text-charcoal-600">{seller.location}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to={`/sellers/${product.sellerId}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100"
              >
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
                Visit Shop
              </Link>
              <button
                type="button"
                onClick={handleContactSeller}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-charcoal-900 text-cream-50 text-xs font-semibold hover:bg-charcoal-700"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                Message
              </button>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-cream-200 space-y-6">
          <h2 className="text-2xl font-display font-semibold text-charcoal-900">
            Related Creations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
