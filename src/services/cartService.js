import { storageService } from './storageService';

const CART_STORAGE_KEY = 'melora_demo_cart';

/**
 * Shopping cart persistence & calculation service.
 */
export const cartService = {
  getCartItems() {
    return storageService.get(CART_STORAGE_KEY, []);
  },

  saveCartItems(items) {
    storageService.set(CART_STORAGE_KEY, items);
  },

  calculateSummary(items) {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const totalCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const deliveryFee = 0; // Campus pickup / local maker delivery included in demo
    return {
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      totalCount,
    };
  },
};
