import { apiClient, extractApiError } from './apiClient';

/**
 * Product & Category API service backed by MongoDB via Express.
 */
export const productService = {
  async getCategories() {
    const { data } = await apiClient.get('/products/categories');
    return data.categories || [];
  },

  async getAllProducts(params = {}) {
    const { data } = await apiClient.get('/products', { params });
    return data.products || [];
  },

  async getTrendingProducts(limit = 6) {
    const { data } = await apiClient.get('/products', {
      params: { trending: 'true' },
    });
    return (data.products || []).slice(0, limit);
  },

  async getProductDetails(productId) {
    const { data } = await apiClient.get(`/products/${productId}`);
    return {
      product: data.product || null,
      relatedProducts: data.relatedProducts || [],
    };
  },

  async getProductsBySeller(sellerId, { includeUnavailable = false } = {}) {
    const { data } = await apiClient.get(`/products/seller/${sellerId}`, {
      params: includeUnavailable ? { includeUnavailable: 'true' } : {},
    });
    return data.products || [];
  },

  async addProduct(payload) {
    try {
      const { data } = await apiClient.post('/products', payload);
      return { ok: true, product: data.product };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async updateProduct(productId, updates) {
    try {
      const { data } = await apiClient.patch(`/products/${productId}`, updates);
      return { ok: true, product: data.product };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async deleteProduct(productId) {
    try {
      await apiClient.delete(`/products/${productId}`);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },
};
