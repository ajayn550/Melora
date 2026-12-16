import { apiClient, extractApiError } from './apiClient';

/**
 * Custom Product Requests API service backed by MongoDB.
 */
export const customRequestService = {
  async createRequest(payload) {
    try {
      const { data } = await apiClient.post('/custom-requests', payload);
      return { ok: true, request: data.request };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async getRequestsByBuyer() {
    const { data } = await apiClient.get('/custom-requests/buyer');
    return data.requests || [];
  },

  async getRequestsBySeller() {
    const { data } = await apiClient.get('/custom-requests/seller');
    return data.requests || [];
  },

  async respondToRequest(requestId, payload) {
    try {
      const { data } = await apiClient.patch(
        `/custom-requests/${requestId}/respond`,
        payload
      );
      return { ok: true, request: data.request };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async confirmProposal(requestId, accepted) {
    try {
      const { data } = await apiClient.patch(
        `/custom-requests/${requestId}/confirm`,
        { accepted }
      );
      return { ok: true, request: data.request };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },
};
