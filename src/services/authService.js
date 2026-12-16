import { apiClient, extractApiError, TOKEN_STORAGE_KEY } from './apiClient';
import { storageService } from './storageService';
import { disconnectSocket } from './socketClient';

const SESSION_STORAGE_KEY = 'melora_demo_session';

const DEMO_EMAILS = {
  buyer: 'buyer@melora.demo',
  seller: 'seller@melora.demo',
  admin: 'admin@melora.demo',
};

function saveAuthSession(token, user) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (err) {
    console.warn('Could not save JWT token:', err);
  }
  storageService.set(SESSION_STORAGE_KEY, user);
}

/**
 * Full-stack Authentication Service backed by Express, bcrypt, JWT & MongoDB.
 */
export const authService = {
  getSession() {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return null;
    return storageService.get(SESSION_STORAGE_KEY, null);
  },

  getDashboardPath(role) {
    if (role === 'seller') return '/seller-dashboard';
    if (role === 'admin') return '/admin';
    return '/buyer-dashboard';
  },

  async login({ email, password }) {
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      saveAuthSession(data.token, data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return { ok: false, error: extractApiError(error, 'Invalid email or password.') };
    }
  },

  async loginByDemoRole(role) {
    const email = DEMO_EMAILS[role];
    if (!email) {
      return { ok: false, error: 'Unknown demo role.' };
    }
    return this.login({ email, password: 'melora123' });
  },

  async register({ fullName, email, phone, password, role, businessName }) {
    try {
      const { data } = await apiClient.post('/auth/register', {
        fullName,
        email,
        phone,
        password,
        role,
        businessName,
      });
      saveAuthSession(data.token, data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return { ok: false, error: extractApiError(error, 'Registration failed.') };
    }
  },

  async verifyCurrentSession() {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return null;

    try {
      const { data } = await apiClient.get('/auth/me');
      storageService.set(SESSION_STORAGE_KEY, data.user);
      return data.user;
    } catch {
      this.logout();
      return null;
    }
  },

  async requestPasswordReset(email) {
    try {
      const { data } = await apiClient.post('/auth/forgot-password', { email });
      return { ok: true, message: data.message };
    } catch (error) {
      return { ok: false, error: extractApiError(error) };
    }
  },

  logout() {
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (err) {
      console.warn('Failed to clear session:', err);
    }
    disconnectSocket();
  },
};
