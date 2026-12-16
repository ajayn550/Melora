import { createContext, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { cartService } from '../services/cartService';
import Toast from '../components/common/Toast';

const DemoStoreContext = createContext(null);

const WISHLIST_STORAGE_KEY = 'melora_demo_wishlist';

/**
 * Shared application store for wishlist, shopping cart, and toast feedback.
 */
const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id));

export function DemoStoreProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() =>
    storageService.get(WISHLIST_STORAGE_KEY, []).filter(isMongoId)
  );
  const [cartItems, setCartItems] = useState(() =>
    cartService.getCartItems().filter((item) => isMongoId(item.id))
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    storageService.set(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    cartService.saveCartItems(cartItems);
  }, [cartItems]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  const toggleWishlist = (product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      const updated = exists
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id];

      showToast(
        exists
          ? `Removed "${product.name}" from wishlist`
          : `Saved "${product.name}" to wishlist`
      );
      return updated;
    });
  };

  const isWishlisted = (productId) => wishlistIds.includes(productId);

  const addToCart = (product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          sellerId: product.sellerId,
          sellerName: product.sellerName,
          stock: product.stock,
          quantity: qty,
        },
      ];
    });

    showToast(`Added "${product.name}" to your demo cart`);
  };

  const updateCartQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartSummary = cartService.calculateSummary(cartItems);

  return (
    <DemoStoreContext.Provider
      value={{
        wishlistIds,
        wishlistCount: wishlistIds.length,
        cartItems,
        cartCount: cartSummary.totalCount,
        cartSummary,
        isWishlisted,
        toggleWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        showToast,
      }}
    >
      {children}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const context = useContext(DemoStoreContext);
  if (!context) {
    throw new Error('useDemoStore must be used inside a DemoStoreProvider');
  }
  return context;
}
