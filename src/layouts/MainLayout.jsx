import Navbar from '../components/navbar/Navbar';
import Footer from '../components/footer/Footer';

/**
 * Shared page shell wrapping public marketplace pages with the Navbar and Footer.
 */
export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-charcoal-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
