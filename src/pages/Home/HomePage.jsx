import { useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { sellerService } from '../../services/sellerService';
import { TESTIMONIALS } from '../../data/testimonials';
import HeroSection from './sections/HeroSection';
import FeaturedCategoriesSection from './sections/FeaturedCategoriesSection';
import TrendingProductsSection from './sections/TrendingProductsSection';
import FeaturedSellersSection from './sections/FeaturedSellersSection';
import HowItWorksSection from './sections/HowItWorksSection';
import WhyMeloraAndBenefitsSection from './sections/WhyMeloraAndBenefitsSection';
import TestimonialsAndCtaSection from './sections/TestimonialsAndCtaSection';

/**
 * MELORA Homepage.
 * Fetches live categories, trending products, and featured sellers from MongoDB via Express API.
 */
export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [featuredSellers, setFeaturedSellers] = useState([]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      productService.getCategories(),
      productService.getTrendingProducts(6),
      sellerService.getFeaturedSellers(4),
    ])
      .then(([cats, products, sellers]) => {
        if (!mounted) return;
        setCategories(cats);
        setTrendingProducts(products);
        setFeaturedSellers(sellers);
      })
      .catch((err) => {
        console.error('Failed to load homepage data:', err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <HeroSection />
      <FeaturedCategoriesSection categories={categories} />
      <TrendingProductsSection products={trendingProducts} />
      <FeaturedSellersSection sellers={featuredSellers} />
      <HowItWorksSection />
      <WhyMeloraAndBenefitsSection />
      <TestimonialsAndCtaSection testimonials={TESTIMONIALS} />
    </div>
  );
}
