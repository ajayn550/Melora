import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { productService } from '../../services/productService';
import ProductCard from '../../components/products/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

const PRICE_FILTERS = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-1000', label: '₹500 – ₹1,000' },
  { id: 'above-1000', label: 'Above ₹1,000' },
];

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [priceRange, setPriceRange] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([productService.getCategories(), productService.getAllProducts()])
      .then(([cats, products]) => {
        if (!active) return;
        setCategories(cats);
        setAllProducts(products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setPriceRange('all');
    setCollectionFilter('all');
    setSortBy('featured');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = allProducts.filter((product) => {
      if (selectedCategory !== 'all' && product.categorySlug !== selectedCategory) {
        return false;
      }

      if (query) {
        const haystack = `${product.name} ${product.shortDescription} ${product.category} ${product.sellerName}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (priceRange === 'under-500' && product.price >= 500) return false;
      if (priceRange === '500-1000' && (product.price < 500 || product.price > 1000)) {
        return false;
      }
      if (priceRange === 'above-1000' && product.price <= 1000) return false;

      if (collectionFilter === 'featured' && !product.isFeatured) return false;
      if (collectionFilter === 'trending' && !product.isTrending) return false;
      if (collectionFilter === 'customizable' && !product.isCustomizable) return false;

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'latest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [allProducts, selectedCategory, searchTerm, priceRange, collectionFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-cream-100 border border-cream-200 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge tone="peach">
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" aria-hidden="true" />
            Discover Local Creations
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-display font-semibold text-charcoal-900">
            MELORA Marketplace
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600">
            Browse ready-made goods and customizable creations crafted by student
            makers, homemakers, and emerging entrepreneurs.
          </p>
        </div>

        <p className="text-sm font-medium text-charcoal-700 shrink-0">
          Showing <strong className="text-charcoal-900">{filteredProducts.length}</strong>{' '}
          of {allProducts.length} creations
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-cream-200 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, crafts, or makers..."
              aria-label="Filter marketplace products by keyword"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cream-300 text-sm bg-cream-50/50 focus:bg-white focus:outline-none focus:border-terracotta-500"
            />
          </div>

          {/* Price Filter */}
          <div className="md:col-span-3">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price range"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white text-charcoal-800 focus:outline-none focus:border-terracotta-500"
            >
              {PRICE_FILTERS.map((pf) => (
                <option key={pf.id} value={pf.id}>
                  {pf.label}
                </option>
              ))}
            </select>
          </div>

          {/* Collection Filter */}
          <div className="md:col-span-2">
            <select
              value={collectionFilter}
              onChange={(e) => setCollectionFilter(e.target.value)}
              aria-label="Filter by collection"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white text-charcoal-800 focus:outline-none focus:border-terracotta-500"
            >
              <option value="all">All Collections</option>
              <option value="featured">Featured</option>
              <option value="trending">Trending</option>
              <option value="customizable">Customizable</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white text-charcoal-800 focus:outline-none focus:border-terracotta-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="latest">Sort: Latest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-500 shrink-0 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Categories:
          </span>
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-terracotta-500 text-cream-50'
                : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200'
            }`}
          >
            All ({allProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-terracotta-500 text-cream-50'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-2xl bg-cream-100 border border-cream-200 animate-pulse"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching creations found"
          description="Try clearing your search keyword or adjusting the category and price filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
