/**
 * Safe wrapper around browser localStorage.
 * Prevents crashes if localStorage is blocked or contains invalid JSON.
 */
export const storageService = {
  get(key, fallbackValue) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallbackValue;
      return JSON.parse(raw);
    } catch (error) {
      console.warn(`Failed to read "${key}" from localStorage:`, error);
      return fallbackValue;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Failed to write "${key}" to localStorage:`, error);
    }
  },
};
