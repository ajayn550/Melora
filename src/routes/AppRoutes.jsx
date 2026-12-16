import { Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../pages/Home/HomePage';
import LoginPage from '../pages/Auth/LoginPage';
import RegisterPage from '../pages/Auth/RegisterPage';
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage';
import MarketplacePage from '../pages/Marketplace/MarketplacePage';
import ProductDetailsPage from '../pages/ProductDetails/ProductDetailsPage';
import SellerProfilePage from '../pages/SellerProfile/SellerProfilePage';
import CartPage from '../pages/Cart/CartPage';
import CheckoutPage from '../pages/Checkout/CheckoutPage';
import CustomRequestsPage from '../pages/CustomRequests/CustomRequestsPage';
import MessagesPage from '../pages/Messages/MessagesPage';
import BuyerDashboardPage from '../pages/BuyerDashboard/BuyerDashboardPage';
import SellerDashboardPage from '../pages/SellerDashboard/SellerDashboardPage';
import AdminDashboardPage from '../pages/AdminDashboard/AdminDashboardPage';
import ModulePreviewPage from '../pages/Preview/ModulePreviewPage';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />

        {/* Module 2: Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Module 3 & 4: Marketplace, Product Details & Seller Storefronts */}
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/products/:productId" element={<ProductDetailsPage />} />
        <Route path="/sellers/:sellerId" element={<SellerProfilePage />} />

        {/* Module 7, 8 & 9: Cart, Checkout, Custom Requests & Messaging */}
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/custom-requests" element={<CustomRequestsPage />} />
        <Route path="/messages" element={<MessagesPage />} />

        {/* Module 5, 6 & 11: Protected Role-Based Dashboards */}
        <Route
          path="/buyer-dashboard"
          element={
            <ProtectedRoute allowedRoles={['buyer']}>
              <BuyerDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller-dashboard"
          element={
            <ProtectedRoute allowedRoles={['seller']}>
              <SellerDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <ModulePreviewPage
              moduleLabel="404 • Route Not Found"
              title="Page Not Found"
              description="The page you requested does not exist. Return to the MELORA homepage or browse the marketplace."
            />
          }
        />
      </Routes>
    </MainLayout>
  );
}
