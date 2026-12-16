import { apiClient, extractApiError } from './apiClient';

/**
 * Buyer-Seller Messaging API service (paired with Socket.IO for live updates).
 */
export const messageService = {
  async getConversations() {
    const { data } = await apiClient.get('/messages/conversations');
    return data.conversations || [];
  },

  async startOrGetConversation(sellerId) {
    try {
      const { data } = await apiClient.post('/messages/conversations', { sellerId });
      return { ok: true, conversation: data.conversation };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async sendMessage(conversationKey, text) {
    try {
      const { data } = await apiClient.post(
        `/messages/conversations/${conversationKey}`,
        { text }
      );
      return {
        ok: true,
        message: data.message,
        conversation: data.conversation,
      };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async markConversationRead(conversationKey) {
    try {
      await apiClient.patch(`/messages/conversations/${conversationKey}/read`);
    } catch {
      // Ignore read-receipt failure
    }
  },
};
