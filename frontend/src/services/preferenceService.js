import api from './api';

export const preferenceService = {
  /**
   * Get user personalized dashboard settings
   */
  async getPreferences() {
    return api.get('/preferences');
  },

  /**
   * Update personalized dashboard settings
   */
  async updatePreferences(preferences) {
    return api.put('/preferences', preferences);
  },

  /**
   * Reset preferences to system default
   */
  async resetPreferences() {
    return api.post('/preferences/reset');
  },
};

export default preferenceService;
