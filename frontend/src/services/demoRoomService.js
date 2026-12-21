import api from './api';

export const demoRoomService = {
  async getStatus() {
    return api.get('/demo-room');
  },

  async controlChannels(payload) {
    return api.post('/labview/control', payload);
  },

  async updateLayout(layoutPreset) {
    return api.put('/demo-room/layout', { layout_preset: layoutPreset });
  },

  async addDevice(type, x = null, y = null, name = null, powerW = null) {
    return api.post('/demo-room/appliances', {
      type,
      x,
      y,
      ...(name ? { name } : {}),
      ...(powerW !== null ? { power_w: powerW } : {}),
    });
  },

  async deleteDevice(applianceId) {
    return api.delete(`/demo-room/appliances/${applianceId}`);
  },

  async updatePlacement(applianceId, placement) {
    return api.put(`/demo-room/appliances/${applianceId}/placement`, placement);
  },

  async toggleAppliance(applianceId, status = null) {
    return api.post(`/demo-room/appliances/${applianceId}/toggle`, { status });
  },

  async resetRoom() {
    return api.post('/demo-room/reset');
  },

  async uploadLayout(file, name = '', includeStarterDevices = true) {
    const formData = new FormData();
    formData.append('layout_file', file);
    formData.append('name', name || '');
    formData.append('include_starter_devices', includeStarterDevices ? 'true' : 'false');
    return api.post('/demo-room/layouts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async selectLayout(layoutId) {
    return api.put(`/demo-room/layouts/${encodeURIComponent(layoutId)}/select`);
  },

  async renameLayout(layoutId, name) {
    return api.put(`/demo-room/layouts/${encodeURIComponent(layoutId)}/rename`, { name });
  },

  async deleteLayout(layoutId) {
    return api.delete(`/demo-room/layouts/${encodeURIComponent(layoutId)}`);
  },

  getLayoutImageUrl(imagePath) {
    if (!imagePath) return null;
    const base = api.getUri({ url: imagePath });
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}v=${ASSET_VERSION}`;
  },
};

const ASSET_VERSION = Date.now() + 3;

export default demoRoomService;
