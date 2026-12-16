import { apiClient, extractApiError } from './apiClient';
import { INITIAL_REPORTS } from '../data/adminReports';
import { storageService } from './storageService';

const REPORTS_KEY = 'melora_demo_reports';

/**
 * Admin moderation & analytics API service backed by MongoDB.
 */
export const adminService = {
  async getOverview() {
    const { data } = await apiClient.get('/admin/overview');
    return data;
  },

  async getAllUsers() {
    const { data } = await apiClient.get('/admin/users');
    return data.users || [];
  },

  async toggleUserStatus(userId) {
    try {
      const { data } = await apiClient.patch(`/admin/users/${userId}/status`);
      return { ok: true, status: data.status };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  async addCategory(payload) {
    try {
      const { data } = await apiClient.post('/admin/categories', payload);
      return { ok: true, category: data.category };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  getReports() {
    const existing = storageService.get(REPORTS_KEY, null);
    if (existing === null) {
      storageService.set(REPORTS_KEY, INITIAL_REPORTS);
      return INITIAL_REPORTS;
    }
    return existing;
  },

  resolveReport(reportId, resolutionStatus) {
    const reports = this.getReports();
    const updated = reports.map((rep) =>
      rep.id === reportId ? { ...rep, status: resolutionStatus } : rep
    );
    storageService.set(REPORTS_KEY, updated);
    return updated;
  },
};
