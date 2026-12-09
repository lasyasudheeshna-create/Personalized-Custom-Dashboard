import { useState, useEffect, useCallback, useRef } from 'react';
import buildingService from '../services/buildingService';
import preferencesService from '../services/preferencesService';

const DEFAULT_COORDS = {
  'z-scrc-6': {
    light: { x: 440, y: 105 },
    ac: { x: 222, y: 105 },
    fan: { x: 350, y: 220 },
  },
  'z-scrc-3': {
    light: { x: 230, y: 130 },
    ac: { x: 330, y: 54 },
    fan: { x: 407, y: 204 },
  },
  'z-scrc-4': {
    light: { x: 245, y: 120 },
    ac: { x: 502, y: 53 },
    fan: { x: 245, y: 210 },
  },
  'z-5g': {
    light: { x: 220, y: 140 },
    ac: { x: 480, y: 110 },
    fan: { x: 350, y: 240 },
  },
};

// Default Feturtles hardware actuator mappings keyed by appliance id or (zoneId:NAME)
const DEFAULT_HARDWARE_MAP = {
  'app-scrc6-light': {
    id: '6a7c09385a4f7f2d0fe70d23',
    ud_id: '6a7c09385a4f7f2d0fe70d20',
    switch_no: 1,
  },
  'app-scrc6-light2': {
    id: '6a7c09385a4f7f2d0fe70d2c',
    ud_id: '6a7c09385a4f7f2d0fe70d20',
    switch_no: 4,
  },
  'app-scrc6-light3': {
    id: '6a855c74b6993bfa675049e1',
    ud_id: '6a855c74b6993bfa675049de',
    switch_no: 1,
  },
  'app-scrc6-fans': {
    id: '6a7c09385a4f7f2d0fe70d26',
    ud_id: '6a7c09385a4f7f2d0fe70d20',
    switch_no: 2,
  },
  'app-scrc6-fans2': {
    id: '6a7c09385a4f7f2d0fe70d29',
    ud_id: '6a7c09385a4f7f2d0fe70d20',
    switch_no: 3,
  },
  'app-scrc3-light': {
    id: '6aa12de34a0effb37c81c0f0',
    ud_id: '6aa12de34a0effb37c81c0ec',
    switch_no: 1,
  },
  'app-scrc3-light2': {
    id: '6aa12de34a0effb37c81c0f4',
    ud_id: '6aa12de34a0effb37c81c0ec',
    switch_no: 2,
  },
  'app-scrc3-fans': {
    id: '6aa12de34a0effb37c81c110',
    ud_id: '6aa12de34a0effb37c81c0ec',
    switch_no: 9,
  },
  'app-scrc3-fans2': {
    id: '6aa12de34a0effb37c81c0f8',
    ud_id: '6aa12de34a0effb37c81c0ec',
    switch_no: 3,
  },
};

const DEFAULT_ZONE_NAME_HARDWARE_MAP = {
  'z-scrc-6:L1': DEFAULT_HARDWARE_MAP['app-scrc6-light'],
  'z-scrc-6:L2': DEFAULT_HARDWARE_MAP['app-scrc6-light2'],
  'z-scrc-6:L3': DEFAULT_HARDWARE_MAP['app-scrc6-light3'],
  'z-scrc-6:F1': DEFAULT_HARDWARE_MAP['app-scrc6-fans'],
  'z-scrc-6:F2': DEFAULT_HARDWARE_MAP['app-scrc6-fans2'],
  'z-scrc-3:L1': DEFAULT_HARDWARE_MAP['app-scrc3-light'],
  'z-scrc-3:L2': DEFAULT_HARDWARE_MAP['app-scrc3-light2'],
  'z-scrc-3:F1': DEFAULT_HARDWARE_MAP['app-scrc3-fans'],
  'z-scrc-3:F2': DEFAULT_HARDWARE_MAP['app-scrc3-fans2'],
};

function getAppHardware(app, zoneId = null) {
  const staleScrc6InScrc3 =
    zoneId === 'z-scrc-3' && app?.hardware?.ud_id === '6a7c09385a4f7f2d0fe70d20';
  if (app?.hardware && !staleScrc6InScrc3) return app.hardware;
  if (app?.id && DEFAULT_HARDWARE_MAP[app.id]) return DEFAULT_HARDWARE_MAP[app.id];
  if (zoneId && app?.name) {
    return DEFAULT_ZONE_NAME_HARDWARE_MAP[`${zoneId}:${String(app.name).trim().toUpperCase()}`] || null;
  }
  return null;
}

// Normalize lights sequentially as L1, L2, L3... and fans as F1, F2, F3... per room
function normalizeZoneAppliancesList(appliances = [], enforceRoomBounds = false, zoneId = null) {
  let lightIdx = 0;
  let fanIdx = 0;
  return (appliances || [])
    .filter((app) => !['ac2', 'ac 2'].includes((app.name || '').trim().toLowerCase()))
    .map((app) => {
      let appName = (app.name || '').trim();
      const lowerName = appName.toLowerCase();
      let appType = (app.type || 'light').toLowerCase();
      if (appType === 'lighting' || lowerName.startsWith('light')) {
        appType = 'light';
      } else if (appType === 'hvac') {
        appType = 'ac';
      } else if (
        ['fan', 'fans'].includes(appType) ||
        lowerName.startsWith('fan') ||
        lowerName.startsWith('exhaust')
      ) {
        appType = 'fan';
      }

      if (appType === 'light') {
        lightIdx += 1;
        appName = `L${lightIdx}`;
      } else if (appType === 'fan') {
        fanIdx += 1;
        appName = `F${fanIdx}`;
      }

      const defaultHw =
        DEFAULT_HARDWARE_MAP[app.id] ||
        (zoneId ? DEFAULT_ZONE_NAME_HARDWARE_MAP[`${zoneId}:${appName.toUpperCase()}`] : undefined);
      const staleScrc6InScrc3 =
        zoneId === 'z-scrc-3' && app.hardware?.ud_id === '6a7c09385a4f7f2d0fe70d20';
      const hardware = (!staleScrc6InScrc3 && app.hardware) || defaultHw || undefined;

      if (!enforceRoomBounds) {
        return { ...app, name: appName, type: appType, ...(hardware ? { hardware } : {}) };
      }

      const isStatus = app.status === true;
      const inRoom = app.in_room === true || isStatus;
      return {
        ...app,
        name: appName,
        type: appType,
        status: isStatus,
        in_room: inRoom,
        x: inRoom ? app.x : null,
        y: inRoom ? app.y : null,
        ...(hardware ? { hardware } : {}),
      };
    });
}

// The 4 default SCRC Rooms with L1, F1, and AC - initially ALL available in "Available Devices"
const INITIAL_SCRC_ROOMS = [
  {
    id: 'z-scrc-3',
    name: 'Scrc Room 3',
    code: 'SCRC-03',
    type: 'Smart Research Lab',
    floor_id: 'floor-1',
    temperature_c: 22.4,
    humidity_pct: 46.0,
    co2_ppm: 435,
    occupancy: 12,
    x: 40.0,
    y: 40.0,
    w: 340.0,
    h: 160.0,
    appliances: [
      { id: 'app-scrc3-light', name: 'L1', type: 'light', status: false, power_w: 120, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc3-light'] },
      { id: 'app-scrc3-light2', name: 'L2', type: 'light', status: false, power_w: 120, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc3-light2'] },
      { id: 'app-scrc3-ac', name: 'AC', type: 'ac', status: false, power_w: 1500, in_room: false, x: null, y: null },
      { id: 'app-scrc3-fans', name: 'F1', type: 'fan', status: false, power_w: 75, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc3-fans'] },
      { id: 'app-scrc3-fans2', name: 'F2', type: 'fan', status: false, power_w: 75, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc3-fans2'] },
    ],
  },
  {
    id: 'z-scrc-6',
    name: 'Scrc Room 6',
    code: 'SCRC-06',
    type: 'Qualcomm Edge AI & Smart Building Lab',
    floor_id: 'floor-1',
    temperature_c: 21.8,
    humidity_pct: 48.0,
    co2_ppm: 480,
    occupancy: 16,
    x: 420.0,
    y: 40.0,
    w: 340.0,
    h: 160.0,
    appliances: [
      { id: 'app-scrc6-light', name: 'L1', type: 'light', status: false, power_w: 140, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc6-light'] },
      { id: 'app-scrc6-light2', name: 'L2', type: 'light', status: false, power_w: 140, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc6-light2'] },
      { id: 'app-scrc6-light3', name: 'L3', type: 'light', status: false, power_w: 60, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc6-light3'] },
      { id: 'app-scrc6-ac', name: 'AC', type: 'ac', status: false, power_w: 1800, in_room: false, x: null, y: null },
      { id: 'app-scrc6-fans', name: 'F1', type: 'fan', status: false, power_w: 85, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc6-fans'] },
      { id: 'app-scrc6-fans2', name: 'F2', type: 'fan', status: false, power_w: 85, in_room: false, x: null, y: null, hardware: DEFAULT_HARDWARE_MAP['app-scrc6-fans2'] },
    ],
  },
  {
    id: 'z-scrc-4',
    name: 'Scrc Room 4',
    code: 'SCRC-04',
    type: 'Collaboration & Meeting',
    floor_id: 'floor-1',
    temperature_c: 22.8,
    humidity_pct: 45.0,
    co2_ppm: 450,
    occupancy: 8,
    x: 40.0,
    y: 280.0,
    w: 340.0,
    h: 160.0,
    appliances: [
      { id: 'app-scrc4-light', name: 'L1', type: 'light', status: false, power_w: 100, in_room: false, x: null, y: null },
      { id: 'app-scrc4-ac', name: 'AC', type: 'ac', status: false, power_w: 1500, in_room: false, x: null, y: null },
      { id: 'app-scrc4-fans', name: 'F1', type: 'fan', status: false, power_w: 75, in_room: false, x: null, y: null },
    ],
  },
  {
    id: 'z-5g',
    name: '5G Room',
    code: '5G-LAB',
    type: '5G Infrastructure & Testbed',
    floor_id: 'floor-1',
    temperature_c: 19.5,
    humidity_pct: 42.0,
    co2_ppm: 410,
    occupancy: 4,
    x: 420.0,
    y: 280.0,
    w: 340.0,
    h: 160.0,
    appliances: [
      { id: 'app-5g-light', name: 'L1', type: 'light', status: false, power_w: 160, in_room: false, x: null, y: null },
      { id: 'app-5g-ac', name: 'AC', type: 'ac', status: false, power_w: 2200, in_room: false, x: null, y: null },
      { id: 'app-5g-fans', name: 'F1', type: 'fan', status: false, power_w: 110, in_room: false, x: null, y: null },
    ],
  },
];

const DEFAULT_PREFERENCES = {
  theme: 'dark',
  tempUnit: 'C',
  refreshIntervalSeconds: 30,
  pinnedMetrics: ['energy', 'temperature', 'occupancy', 'air_quality'],
  show2DVisualization: true,
  showQuickControls: true,
  showZoneAlerts: true,
  showReadings: true,
  showGrid: true,
  favoriteZones: ['z-scrc-3', 'z-scrc-4'],
};

function computeStatsFromZones(zones = []) {
  let totalDevices = 0;
  let activeDevices = 0;
  let activeWatts = 0;

  for (const z of zones) {
    for (const app of z.appliances || []) {
      totalDevices += 1;
      if (app.status) {
        activeDevices += 1;
        activeWatts += app.power_w || 100;
      }
    }
  }

  return {
    deviceSummary: {
      total_devices: totalDevices,
      active_devices: activeDevices,
      inactive_devices: Math.max(0, totalDevices - activeDevices),
    },
    totalPowerKw: Math.round((activeWatts / 1000) * 100) / 100,
  };
}

export function useBuildingData(initialFloorId = 'floor-1') {
  const [summary, setSummary] = useState({
    building_name: 'BuildIQ - SCRC Complex',
    status: 'Operational',
    total_power_kw: 0,
    avg_temp_c: 21.6,
    total_occupants: 40,
    avg_co2_ppm: 444,
    active_devices_count: 0,
    total_floors: 1,
  });
  const [deviceSummary, setDeviceSummary] = useState({ total_devices: 12, active_devices: 0, inactive_devices: 12 });
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [floors, setFloors] = useState([
    { id: 'floor-1', name: 'SCRC Building - Ground Floor', total_zones: 4 },
  ]);
  const [activeFloor, setActiveFloor] = useState({
    id: 'floor-1',
    name: 'SCRC Building - Ground Floor',
    zones: INITIAL_SCRC_ROOMS,
    width: 800,
    height: 480,
  });
  const [selectedZone, setSelectedZone] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  // Keep refs to prevent dependency cycles & debounce move sync
  const selectedZoneIdRef = useRef(null);
  selectedZoneIdRef.current = selectedZone?.id;
  const moveTimerRef = useRef(null);

  // Apply authoritative stats whenever zones change
  const applyStatsFromZones = useCallback((zones) => {
    const { deviceSummary: nextDevSummary, totalPowerKw } = computeStatsFromZones(zones);
    setDeviceSummary(nextDevSummary);
    setSummary((prev) => ({
      ...(prev || {}),
      total_power_kw: totalPowerKw,
      active_devices_count: nextDevSummary.active_devices,
      device_summary: nextDevSummary,
    }));
  }, []);

  // Load building state + preferences from FastAPI without wiping saved placements
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      await buildingService.checkHealth();
      setBackendConnected(true);

      const [summaryRes, devSummaryRes, floorsRes, floorDetail, prefsRes] = await Promise.all([
        buildingService.getSummary(),
        buildingService.getDeviceSummary(),
        buildingService.getFloors(),
        buildingService.getFloorDetails(initialFloorId),
        preferencesService.getPreferences().catch(() => null),
      ]);

      if (summaryRes) setSummary(summaryRes);
      if (devSummaryRes) setDeviceSummary(devSummaryRes);
      if (floorsRes && floorsRes.length > 0) setFloors(floorsRes);
      if (prefsRes) setPreferences((prev) => ({ ...prev, ...prefsRes }));

      if (floorDetail && floorDetail.zones && floorDetail.zones.length > 0) {
        // Normalize lights (L1, L2, L3...) and fans (F1, F2, F3...) per room
        const normalizedZones = floorDetail.zones.map((z) => {
          return {
            ...z,
            appliances: normalizeZoneAppliancesList(z.appliances || [], true, z.id),
          };
        });

        setActiveFloor({ ...floorDetail, zones: normalizedZones });
        applyStatsFromZones(normalizedZones);

        if (selectedZoneIdRef.current) {
          const match = normalizedZones.find((z) => z.id === selectedZoneIdRef.current);
          if (match) setSelectedZone(match);
        }
      }
    } catch (err) {
      console.warn('FastAPI backend offline or slow, using stable local SCRC state:', err);
      setBackendConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [initialFloorId, applyStatsFromZones]);

  const handleAddRoom = useCallback(async (name, layoutFile) => {
    if (!activeFloor) {
      throw new Error('Select a floor before adding a room.');
    }

    const room = await buildingService.addRoom(name.trim(), activeFloor.id, layoutFile);
    const newZone = {
      ...room,
      appliances: normalizeZoneAppliancesList(room.appliances || [], true, room.id),
    };

    setActiveFloor((prevFloor) => {
      if (!prevFloor || prevFloor.id !== newZone.floor_id) return prevFloor;
      const zones = [...prevFloor.zones, newZone];
      applyStatsFromZones(zones);
      return {
        ...prevFloor,
        width: Math.max(prevFloor.width || 800, newZone.x + newZone.w + 40),
        zones,
      };
    });
    setFloors((prevFloors) =>
      prevFloors.map((floor) =>
        floor.id === newZone.floor_id
          ? {
              ...floor,
              total_zones: (floor.total_zones || 0) + 1,
              width: Math.max(floor.width || 800, newZone.x + newZone.w + 40),
            }
          : floor
      )
    );
    setSelectedZone(newZone);
    return newZone;
  }, [activeFloor, applyStatsFromZones]);

  // Initial load once on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Update & persist user preferences via FastAPI /api/preferences
  const handleUpdatePreferences = useCallback((partialPrefs) => {
    setPreferences((prev) => {
      const nextPrefs = { ...prev, ...partialPrefs };
      preferencesService.updatePreferences(nextPrefs).catch((err) => {
        console.warn('Preferences sync note:', err);
      });
      return nextPrefs;
    });
  }, []);

  const handleResetPreferences = useCallback(async () => {
    try {
      const reset = await preferencesService.resetPreferences();
      if (reset) setPreferences(reset);
    } catch {
      setPreferences(DEFAULT_PREFERENCES);
    }
  }, []);

  // Switch floor
  const changeFloor = async (floorId) => {
    try {
      setIsLoading(true);
      const floorDetail = await buildingService.getFloorDetails(floorId);
      if (floorDetail && floorDetail.zones) {
        const sanitizedZones = floorDetail.zones.map((z) => ({
          ...z,
          appliances: normalizeZoneAppliancesList(z.appliances || [], false, z.id),
        }));
        setActiveFloor({ ...floorDetail, zones: sanitizedZones });
        applyStatsFromZones(sanitizedZones);
      }
      setSelectedZone(null);
    } catch (err) {
      console.error('Failed to change floor:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Add new device to a room (persisted via FastAPI)
  const handleAddDevice = async (deviceData) => {
    const isOnline = (deviceData.status || 'active') === 'active';
    let appType = (deviceData.type || 'lighting').toLowerCase();
    if (['lighting'].includes(appType)) appType = 'light';
    else if (['hvac'].includes(appType)) appType = 'ac';
    else if (['fan', 'fans'].includes(appType)) appType = 'fan';

    const powerMap = { ac: 1500, fan: 75, light: 120, temperature: 15 };
    const powerW = powerMap[appType] || 100;

    const targetZone = activeFloor?.zones?.find((z) => z.id === deviceData.zone_id);
    const existingCount = (targetZone?.appliances || []).filter((a) => a.type === appType).length;
    const assignedName =
      appType === 'light'
        ? `L${existingCount + 1}`
        : appType === 'fan'
        ? `F${existingCount + 1}`
        : deviceData.name.trim();

    // Calculate clean placement strictly inside the room box
    let targetX = 260;
    let targetY = 160;
    if (targetZone) {
      const existingInRoom = (targetZone.appliances || []).filter((a) => a.in_room);
      const count = existingInRoom.length;
      targetX = Math.max(94, Math.min(606, 180 + ((count * 90) % 360)));
      targetY = Math.max(74, Math.min(340, 120 + (Math.floor((count * 90) / 360) * 80) % 180));
    }

    let createdId = `app-${Date.now()}`;

    try {
      const payload = {
        name: assignedName,
        type: deviceData.type,
        zone_id: deviceData.zone_id,
        floor_id: deviceData.floor_id || 'floor-1',
        status: deviceData.status || 'active',
        x: targetX,
        y: targetY,
        ...(deviceData.hardware ? { hardware: deviceData.hardware } : {}),
      };

      const res = await buildingService.addDevice(payload);
      if (res && res.id) {
        createdId = `app-${res.id}`;
      }
    } catch (err) {
      console.warn('FastAPI addDevice note (using optimistic local sync):', err);
    }

    const newAppliance = {
      id: createdId,
      name: assignedName,
      type: appType,
      status: isOnline,
      power_w: powerW,
      in_room: true,
      x: targetX,
      y: targetY,
      ...(deviceData.hardware ? { hardware: deviceData.hardware } : {}),
    };

    // 1. Add to activeFloor and recompute authoritative stats
    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === deviceData.zone_id) {
          return {
            ...z,
            appliances: normalizeZoneAppliancesList([...(z.appliances || []), newAppliance], false, z.id),
          };
        }
        return z;
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    // 2. Add to selectedZone if currently open
    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== deviceData.zone_id) return prevZone;
      return {
        ...prevZone,
        appliances: normalizeZoneAppliancesList([...(prevZone.appliances || []), newAppliance], false, prevZone.id),
      };
    });

    return newAppliance;
  };

  // Helper: dispatch via FastAPI first; fall back to Vite Feturtles proxy if FastAPI didn't execute hardware sync
  const syncHardwareIfNeeded = async (backendPromise, dispatches = []) => {
    let backendHandled = false;
    try {
      const res = await backendPromise;
      backendHandled = Boolean(
        res &&
          (Object.prototype.hasOwnProperty.call(res, 'hardware_sync') ||
            res.hardware_handled === true)
      );
    } catch (err) {
      console.warn('Backend sync note:', err);
    }

    if (!backendHandled && dispatches.length > 0) {
      await Promise.all(
        dispatches
          .filter((d) => d && d.hardware)
          .map((d) =>
            buildingService.executeHardwareFallback(d.hardware, d.state).catch((err) => {
              console.warn('Feturtles hardware fallback error:', err);
            })
          )
      );
    }
  };

  // Toggle individual appliance (Light, Fan, AC, or any added device)
  const handleToggleAppliance = (zoneId, applianceId) => {
    const currentZone = activeFloor?.zones?.find((z) => z.id === zoneId);
    const currentApp = currentZone?.appliances?.find((a) => a.id === applianceId);
    let nextStatus = currentApp ? !currentApp.status : true;
    let nextInRoom = true;
    let nextX = null;
    let nextY = null;
    const targetHardware = getAppHardware(currentApp, zoneId);

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          const updatedApps = (z.appliances || []).map((app) => {
            if (app.id === applianceId) {
              nextStatus = !app.status;
              const def = DEFAULT_COORDS[zoneId]?.[app.type] || { x: 300, y: 180 };
              nextInRoom = nextStatus ? true : app.in_room;
              nextX = nextStatus ? (app.x || def.x) : app.x;
              nextY = nextStatus ? (app.y || def.y) : app.y;
              return {
                ...app,
                status: nextStatus,
                in_room: nextInRoom,
                x: nextX,
                y: nextY,
              };
            }
            return app;
          });
          return { ...z, appliances: updatedApps };
        }
        return z;
      });

      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: (prevZone.appliances || []).map((app) =>
          app.id === applianceId
            ? { ...app, status: nextStatus, in_room: nextInRoom, x: nextX, y: nextY }
            : app
        ),
      };
    });

    // Sync exact target state + coordinates to FastAPI (with Feturtles proxy fallback)
    syncHardwareIfNeeded(
      buildingService.toggleAppliance(zoneId, applianceId, nextStatus),
      targetHardware ? [{ hardware: targetHardware, state: nextStatus }] : []
    );
  };

  // Turn all appliances in a room ON or OFF
  const handleSetAllAppliances = (zoneId, state) => {
    const currentZone = activeFloor?.zones?.find((z) => z.id === zoneId);
    const changedHardware = (currentZone?.appliances || [])
      .filter((app) => Boolean(app.status) !== Boolean(state) && getAppHardware(app, zoneId))
      .map((app) => ({ hardware: getAppHardware(app, zoneId), state: Boolean(state) }));

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          const updatedApps = (z.appliances || []).map((app) => {
            const def = DEFAULT_COORDS[zoneId]?.[app.type] || { x: 300, y: 180 };
            return {
              ...app,
              status: state,
              in_room: state ? true : app.in_room,
              x: state ? (app.x || def.x) : app.x,
              y: state ? (app.y || def.y) : app.y,
            };
          });
          return { ...z, appliances: updatedApps };
        }
        return z;
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: (prevZone.appliances || []).map((app) => {
          const def = DEFAULT_COORDS[zoneId]?.[app.type] || { x: 300, y: 180 };
          return {
            ...app,
            status: state,
            in_room: state ? true : app.in_room,
            x: state ? (app.x || def.x) : app.x,
            y: state ? (app.y || def.y) : app.y,
          };
        }),
      };
    });

    syncHardwareIfNeeded(buildingService.setAllAppliances(zoneId, state), changedHardware);
  };

  // Drag-and-Drop: Place appliance from Available Devices dock into 2D room map
  const handlePlaceAppliance = (zoneId, applianceId, x = 200, y = 140, turnOn = false) => {
    const currentZone = activeFloor?.zones?.find((z) => z.id === zoneId);
    const currentApp = currentZone?.appliances?.find((a) => a.id === applianceId);
    const statusChanged = Boolean(currentApp?.status) !== Boolean(turnOn);
    const targetHardware = getAppHardware(currentApp, zoneId);

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          const updatedApps = (z.appliances || []).map((app) => {
            if (app.id === applianceId) {
              return {
                ...app,
                in_room: true,
                status: turnOn,
                x: Math.round(x),
                y: Math.round(y),
              };
            }
            return app;
          });
          return { ...z, appliances: updatedApps };
        }
        return z;
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: (prevZone.appliances || []).map((app) =>
          app.id === applianceId
            ? { ...app, in_room: true, status: turnOn, x: Math.round(x), y: Math.round(y) }
            : app
        ),
      };
    });

    syncHardwareIfNeeded(
      buildingService.updateAppliancePlacement(zoneId, applianceId, {
        in_room: true,
        status: turnOn,
        x: Math.round(x),
        y: Math.round(y),
      }),
      statusChanged && targetHardware ? [{ hardware: targetHardware, state: Boolean(turnOn) }] : []
    );
  };

  // Remove appliance back to outside dock -> Turns OFF
  const handleRemoveAppliance = (zoneId, applianceId) => {
    const currentZone = activeFloor?.zones?.find((z) => z.id === zoneId);
    const currentApp = currentZone?.appliances?.find((a) => a.id === applianceId);
    const wasOn = Boolean(currentApp?.status);
    const targetHardware = getAppHardware(currentApp, zoneId);

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          const updatedApps = (z.appliances || []).map((app) => {
            if (app.id === applianceId) {
              return { ...app, in_room: false, status: false, x: null, y: null };
            }
            return app;
          });
          return { ...z, appliances: updatedApps };
        }
        return z;
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: (prevZone.appliances || []).map((app) =>
          app.id === applianceId
            ? { ...app, in_room: false, status: false, x: null, y: null }
            : app
        ),
      };
    });

    syncHardwareIfNeeded(
      buildingService.updateAppliancePlacement(zoneId, applianceId, {
        in_room: false,
        status: false,
        x: null,
        y: null,
      }),
      wasOn && targetHardware ? [{ hardware: targetHardware, state: false }] : []
    );
  };

  // Move appliance inside 2D room map (immediate UI update + debounced FastAPI save)
  const handleMoveAppliance = (zoneId, applianceId, x, y) => {
    const roundedX = Math.round(x);
    const roundedY = Math.round(y);

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          const updatedApps = (z.appliances || []).map((app) => {
            if (app.id === applianceId) {
              return { ...app, x: roundedX, y: roundedY };
            }
            return app;
          });
          return { ...z, appliances: updatedApps };
        }
        return z;
      });
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: (prevZone.appliances || []).map((app) =>
          app.id === applianceId ? { ...app, x: roundedX, y: roundedY } : app
        ),
      };
    });

    if (moveTimerRef.current) clearTimeout(moveTimerRef.current);
    moveTimerRef.current = setTimeout(() => {
      buildingService.updateAppliancePlacement(zoneId, applianceId, {
        in_room: true,
        x: roundedX,
        y: roundedY,
      }).catch(() => {});
    }, 150);
  };

  // Reset appliances in a specific room (or all rooms if zoneId omitted) back to Available Devices
  const handleResetAllToAvailable = (zoneId = null) => {
    const activeHardware = (activeFloor?.zones || [])
      .filter((z) => !zoneId || z.id === zoneId)
      .flatMap((z) =>
        (z.appliances || [])
          .filter((app) => app.status && getAppHardware(app, z.id))
          .map((app) => ({ hardware: getAppHardware(app, z.id), state: false }))
      );

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = (prevFloor.zones || []).map((z) => {
        if (zoneId && z.id !== zoneId) return z;
        return {
          ...z,
          appliances: normalizeZoneAppliancesList(z.appliances || [], false, z.id).map((app) => ({
            ...app,
            in_room: false,
            status: false,
            x: null,
            y: null,
          })),
        };
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || (zoneId && prevZone.id !== zoneId)) return prevZone;
      return {
        ...prevZone,
        appliances: normalizeZoneAppliancesList(prevZone.appliances || [], false, prevZone.id).map((app) => ({
          ...app,
          in_room: false,
          status: false,
          x: null,
          y: null,
        })),
      };
    });

    syncHardwareIfNeeded(buildingService.resetAllToAvailable(zoneId), activeHardware);
  };

  // Delete an individual appliance and recompute summaries + sequential naming
  const handleDeleteAppliance = (zoneId, applianceId) => {
    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      const updatedZones = prevFloor.zones.map((z) => {
        if (z.id === zoneId) {
          return {
            ...z,
            appliances: normalizeZoneAppliancesList(
              (z.appliances || []).filter((app) => app.id !== applianceId),
              false,
              z.id
            ),
          };
        }
        return z;
      });
      applyStatsFromZones(updatedZones);
      return { ...prevFloor, zones: updatedZones };
    });

    setSelectedZone((prevZone) => {
      if (!prevZone || prevZone.id !== zoneId) return prevZone;
      return {
        ...prevZone,
        appliances: normalizeZoneAppliancesList(
          (prevZone.appliances || []).filter((app) => app.id !== applianceId),
          false,
          prevZone.id
        ),
      };
    });

    buildingService.deleteAppliance(zoneId, applianceId).catch(() => {});
  };

  // Bind or clear hardware actuator mapping (id, ud_id, switch_no) for an appliance
  const handleUpdateApplianceHardware = async (zoneId, applianceId, hardware) => {
    const normalizedHw =
      hardware && hardware.id && hardware.ud_id && hardware.switch_no !== '' && hardware.switch_no !== null
        ? {
            id: String(hardware.id).trim(),
            ud_id: String(hardware.ud_id).trim(),
            switch_no: Number(hardware.switch_no),
          }
        : null;

    const applyUpdate = (apps) =>
      (apps || []).map((app) =>
        app.id === applianceId ? { ...app, hardware: normalizedHw } : app
      );

    setActiveFloor((prevFloor) => {
      if (!prevFloor) return prevFloor;
      return {
        ...prevFloor,
        zones: prevFloor.zones.map((z) =>
          z.id === zoneId ? { ...z, appliances: applyUpdate(z.appliances) } : z
        ),
      };
    });

    setSelectedZone((prevZone) =>
      prevZone && prevZone.id === zoneId
        ? { ...prevZone, appliances: applyUpdate(prevZone.appliances) }
        : prevZone
    );

    if (normalizedHw) {
      return buildingService.updateApplianceHardware(zoneId, applianceId, normalizedHw);
    }
    return buildingService.removeApplianceHardware(zoneId, applianceId);
  };

  return {
    summary,
    deviceSummary,
    preferences,
    updatePreferences: handleUpdatePreferences,
    resetPreferences: handleResetPreferences,
    floors,
    activeFloor,
    selectedZone,
    setSelectedZone,
    isLoading,
    backendConnected,
    refresh: fetchData,
    changeFloor,
    addRoom: handleAddRoom,
    addDevice: handleAddDevice,
    deleteAppliance: handleDeleteAppliance,
    toggleAppliance: handleToggleAppliance,
    setAllAppliances: handleSetAllAppliances,
    placeAppliance: handlePlaceAppliance,
    removeAppliance: handleRemoveAppliance,
    moveAppliance: handleMoveAppliance,
    resetAllToAvailable: handleResetAllToAvailable,
    updateApplianceHardware: handleUpdateApplianceHardware,
  };
}

export default useBuildingData;
