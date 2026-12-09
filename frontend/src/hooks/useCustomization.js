import { useState, useEffect } from 'react';
import preferenceService from '../services/preferenceService';

const DEFAULT_PREFERENCES = {
  theme: 'dark',
  tempUnit: 'C', // 'C' or 'F'
  refreshIntervalSeconds: 30,
  pinnedMetrics: ['energy', 'temperature', 'occupancy', 'air_quality'],
  show2DVisualization: true,
  showQuickControls: true,
  showZoneAlerts: true,
  favoriteZones: ['z-201', 'z-204'],
};

export function useCustomization() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    preferenceService.getPreferences()
      .then((data) => {
        if (isMounted && data) {
          setPreferences((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => {
        // Fallback to localStorage or defaults if backend is initializing
        const saved = localStorage.getItem('buildiq_custom_prefs');
        if (saved) {
          try {
            setPreferences(JSON.parse(saved));
          } catch (e) {
            console.error('Failed to parse local preferences:', e);
          }
        }
      });

    return () => { isMounted = false; };
  }, []);

  const updatePreference = async (key, value) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    localStorage.setItem('buildiq_custom_prefs', JSON.stringify(updated));

    setIsSaving(true);
    try {
      await preferenceService.updatePreferences(updated);
    } catch (err) {
      console.warn('Backend preferences update warning:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const togglePinnedMetric = (metricId) => {
    const current = preferences.pinnedMetrics || [];
    const updated = current.includes(metricId)
      ? current.filter((id) => id !== metricId)
      : [...current, metricId];
    updatePreference('pinnedMetrics', updated);
  };

  return {
    preferences,
    updatePreference,
    togglePinnedMetric,
    isSaving,
    resetToDefault: async () => {
      setPreferences(DEFAULT_PREFERENCES);
      localStorage.setItem('buildiq_custom_prefs', JSON.stringify(DEFAULT_PREFERENCES));
      try {
        await preferenceService.resetPreferences();
      } catch (e) {}
    },
  };
}

export default useCustomization;
