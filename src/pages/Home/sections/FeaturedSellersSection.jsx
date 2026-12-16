import SectionHeader from '../../../components/common/SectionHeader';
import SellerCard from '../../../components/products/SellerCard';

export default function FeaturedSellersSection({ sellers }) {
  return (
    <section id="sellers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
      <SectionHeader
        eyebrow="Meet the Makers"
        title="Featured Emerging Entrepreneurs"
        description="Get to know the students, homemakers, and neighborhood artisans behind every MELORA storefront."
      />

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {sellers.map((seller) => (
          <SellerCard key={seller.id} seller={seller} />
        ))}
      </div>
    </section>
  );
}
