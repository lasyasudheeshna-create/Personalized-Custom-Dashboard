import api from './api';

export const buildingService = {
  /**
   * Health and connectivity check
   */
  async checkHealth() {
    return api.get('/health');
  },

  /**
   * Get overall smart building status and summary metrics
   */
  async getSummary() {
    return api.get('/building/summary');
  },

  /**
   * Get device counts summary: total, active, inactive
   */
  async getDeviceSummary() {
    return api.get('/building/devices/summary');
  },

  /**
   * Get all available floors
   */
  async getFloors() {
    return api.get('/building/floors');
  },

  /**
   * Get floor details including 2D layout and zone telemetry
   */
  async getFloorDetails(floorId) {
    return api.get(`/building/floors/${floorId}`);
  },

  /**
   * Create an empty room from its uploaded 2D plan image.
   */
  async addRoom(name, floorId, layoutFile) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('floor_id', floorId);
    formData.append('layout_file', layoutFile, 'room-plan.svg');
    return api.post('/building/zones', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getRoomLayoutUrl(zoneId) {
    return api.getUri({ url: `/building/rooms/${encodeURIComponent(zoneId)}/layout` });
  },

  /**
   * List devices for a given floor
   */
  async getDevices(floorId) {
    return api.get('/building/devices', { params: { floor_id: floorId } });
  },

  /**
   * Add a new IoT device to the 2D layout
   */
  async addDevice(deviceData) {
    return api.post('/building/devices', deviceData);
  },

  /**
   * Toggle device active/inactive state
   */
  async toggleDevice(deviceId) {
    return api.patch(`/building/devices/${deviceId}/toggle`);
  },

  /**
   * Remove a device from 2D layout
   */
  async deleteDevice(deviceId) {
    return api.delete(`/building/devices/${deviceId}`);
  },

  /**
   * Toggle an individual appliance ON or OFF in a room (optional explicit state prevents UI/backend drift)
   */
  async toggleAppliance(zoneId, applianceId, state = null) {
    return api.patch(`/building/zones/${zoneId}/appliances/${applianceId}/toggle`, null, {
      params: state !== null && state !== undefined ? { state } : undefined,
    });
  },

  /**
   * Direct fallback execution via Vite proxy (/feturtles-api -> http://10.4.21.219:8611)
   * when FastAPI has not yet restarted or did not dispatch hardware sync.
   */
  async executeHardwareFallback(hardware, state) {
    if (
      !hardware?.id ||
      !hardware?.ud_id ||
      hardware?.switch_no === undefined ||
      hardware?.switch_no === null
    ) {
      return null;
    }
    const payload = {
      intent: 'action.entities.EXEC',
      payload: {
        params: { _state: Boolean(state) },
        command: 'action.devices.commands.OnOff',
        device: {
          id: String(hardware.id),
          customData: {
            switch_no: Number(hardware.switch_no),
            ud_id: String(hardware.ud_id),
          },
        },
      },
    };
    const resp = await fetch('/feturtles-api/api/feturtles/devices/execute', {
      method: 'POST',
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    let data = null;
    try {
      data = await resp.json();
    } catch {
      data = null;
    }
    return { status: resp.status, ok: resp.ok, request: payload, data };
  },

  /**
   * Bind hardware actuator details (id, ud_id, switch_no) to an appliance
   */
  async updateApplianceHardware(zoneId, applianceId, hardware) {
    return api.patch(`/building/zones/${zoneId}/appliances/${applianceId}/hardware`, hardware);
  },

  /**
   * Clear hardware actuator binding from an appliance
   */
  async removeApplianceHardware(zoneId, applianceId) {
    return api.delete(`/building/zones/${zoneId}/appliances/${applianceId}/hardware`);
  },

  /**
   * Update 2D room map placement (drag from outside to room, power ON, move, or remove to outside)
   */
  async updateAppliancePlacement(zoneId, applianceId, placementData) {
    return api.patch(`/building/zones/${zoneId}/appliances/${applianceId}/placement`, placementData);
  },

  /**
   * Reset devices across a specific room (or all rooms if omitted) back to Available Devices
   */
  async resetAllToAvailable(zoneId = null) {
    return api.post('/building/reset-placement', null, {
      params: zoneId ? { zone_id: zoneId } : undefined,
    });
  },

  /**
   * Delete an appliance from a room (with fallback to /devices/{id} if needed)
   */
  async deleteAppliance(zoneId, applianceId) {
    try {
      return await api.delete(`/building/zones/${zoneId}/appliances/${applianceId}`);
    } catch (err) {
      if (err?.status === 404 && applianceId.startsWith('app-')) {
        const deviceId = applianceId.slice(4);
        return api.delete(`/building/devices/${deviceId}`);
      }
      throw err;
    }
  },

  /**
   * Set all appliances in a room ON or OFF
   */
  async setAllAppliances(zoneId, state) {
    return api.post(`/building/zones/${zoneId}/appliances/all`, { state });
  },

  /**
   * Toggle or update actuator controls in a zone (e.g., HVAC, Lighting, Air Purifier)
   */
  async controlZoneDevice(zoneId, deviceType, state) {
    return api.post(`/building/zones/${zoneId}/control`, {
      device_type: deviceType,
      state: state,
    });
  },
};

export default buildingService;
