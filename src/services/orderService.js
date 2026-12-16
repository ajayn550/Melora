import { apiClient, extractApiError } from './apiClient';

export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Processing',
  'Ready',
  'Shipped',
  'Completed',
  'Cancelled',
];

/**
 * Order API service backed by MongoDB.
 */
export const orderService = {
  async createOrdersFromCheckout(checkoutDetails, cartItems) {
    try {
      const { data } = await apiClient.post('/orders', {
        ...checkoutDetails,
        items: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
        })),
      });
      return { ok: true, orders: data.orders || [] };
    } catch (error) {
      return { ok: false, error: extractApiError(error, 'Failed to place order.') };
    }
  },

  async getOrdersByBuyer() {
    const { data } = await apiClient.get('/orders/buyer');
    return data.orders || [];
  },

  async getOrdersBySeller() {
    const { data } = await apiClient.get('/orders/seller');
    return data.orders || [];
  },

  async updateOrderStatus(orderId, status) {
    try {
      const { data } = await apiClient.patch(`/orders/${orderId}/status`, { status });
      return { ok: true, order: data.order };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async cancelOrder(orderId) {
    return this.updateOrderStatus(orderId, 'Cancelled');
  },
};
