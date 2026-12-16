import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeader from '../../../components/common/SectionHeader';
import ProductCard from '../../../components/products/ProductCard';

export default function TrendingProductsSection({ products }) {
  return (
    <section
      id="trending"
      className="bg-cream-100/65 border-y border-cream-200/80 py-14 sm:py-18"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Popular This Week"
          title="Trending Creations"
          description="Handpicked ready-made pieces and customizable favorites loved by the campus community."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-cream-300 text-sm font-semibold text-charcoal-900 hover:border-terracotta-400 hover:text-terracotta-600 transition-colors"
            >
              Explore Marketplace
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
