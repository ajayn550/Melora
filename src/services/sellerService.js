import { apiClient, extractApiError } from './apiClient';

/**
 * Seller Profile API service backed by MongoDB.
 */
export const sellerService = {
  async getAllSellers() {
    const { data } = await apiClient.get('/sellers');
    return data.sellers || [];
  },

  async getFeaturedSellers(limit = 4) {
    const { data } = await apiClient.get('/sellers', {
      params: { featured: 'true' },
    });
    return (data.sellers || []).slice(0, limit);
  },

  async getSellerById(sellerId) {
    const { data } = await apiClient.get(`/sellers/${sellerId}`);
    return data.seller || null;
  },

  async updateMyProfile(updates) {
    try {
      const { data } = await apiClient.patch('/sellers/me', updates);
      return { ok: true, seller: data.seller };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },
};
