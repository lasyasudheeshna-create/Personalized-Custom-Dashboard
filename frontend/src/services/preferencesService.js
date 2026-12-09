import api from './api';

export const preferencesService = {
  /**
   * Fetch saved user dashboard preferences from FastAPI
   */
  async getPreferences() {
    return api.get('/preferences');
  },

  /**
   * Update user preferences in FastAPI (theme, tempUnit, showReadings, showGrid, etc.)
   */
  async updatePreferences(preferences) {
    return api.put('/preferences', preferences);
  },

  /**
   * Reset user preferences back to defaults
   */
  async resetPreferences() {
    return api.post('/preferences/reset');
  },
};

export default preferencesService;
