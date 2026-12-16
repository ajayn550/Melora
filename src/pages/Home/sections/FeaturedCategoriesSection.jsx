import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeader from '../../../components/common/SectionHeader';
import CategoryCard from '../../../components/products/CategoryCard';

export default function FeaturedCategoriesSection({ categories }) {
  return (
    <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
      <SectionHeader
        eyebrow="Browse by Craft"
        title="Featured Categories"
        description="Explore handmade creations across eight curated categories crafted by student creators, homemakers, and local micro-studios."
        action={
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-600 hover:text-terracotta-700"
          >
            View full catalog
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
