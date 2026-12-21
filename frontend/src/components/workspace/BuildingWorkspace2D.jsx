import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Grid,
  MapPin,
  Sparkles,
  Zap,
  Thermometer,
  Layers,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Move,
  LogOut,
  Maximize2,
  Check,
  Power,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import buildingService from '../../services/buildingService';
import { vectorizeFloorPlan } from '../../utils/vectorizeFloorPlan';
import BulbSymbol from '../common/BulbSymbol';
import FanSymbol from '../common/FanSymbol';
import AcSymbol from '../common/AcSymbol';

function formatTemp(tempC, unit = 'C') {
  const val = Number(tempC ?? 22);
  if ((unit || 'C').toUpperCase() === 'F') {
    return `${((val * 9) / 5 + 32).toFixed(1)}°F`;
  }
  return `${val.toFixed(1)}°C`;
}

// Normalize standalone appliance names
function getApplianceName(name) {
  if (!name) return '';
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
  const lightMatch = lower.match(/^light\s*(\d+)$/i);
  if (lower === 'light') return 'L1';
  if (lightMatch) return `L${lightMatch[1]}`;

  const fanMatch = lower.match(/^(?:fan|fans|exhaust)\s*(\d+)$/i);
  if (['fan', 'fans', 'exhaust'].includes(lower)) return 'F1';
  if (fanMatch) return `F${fanMatch[1]}`;

  return trimmed;
}

// Truncate helper to ensure appliance names never overlap
function formatName(name, maxChars = 9) {
  const displayName = getApplianceName(name);
  if (displayName.length <= maxChars) return displayName;
  return displayName.substring(0, maxChars - 1) + '…';
}

// Compute sequential display names per room (Lights -> L1, L2, L3...; Fans -> F1, F2, F3...)
function withSequentialDeviceNames(appliances = []) {
  let lightIdx = 0;
  let fanIdx = 0;
  return (appliances || [])
    .filter((a) => !['ac2', 'ac 2'].includes((a.name || '').trim().toLowerCase()))
    .map((app) => {
      const t = (app.type || '').toLowerCase();
      const nm = (app.name || '').trim().toLowerCase();
      if (t === 'light' || t === 'lighting' || nm.startsWith('light')) {
        lightIdx += 1;
        return { ...app, type: 'light', name: `L${lightIdx}` };
      }
      if (
        t === 'fan' ||
        t === 'fans' ||
        nm.startsWith('fan') ||
        nm.startsWith('exhaust')
      ) {
        fanIdx += 1;
        return { ...app, type: 'fan', name: `F${fanIdx}` };
      }
      return app;
    });
}

// Icon helper by appliance type
function getApplianceIcon(type) {
  const t = (type || '').toLowerCase();
  if (t === 'light' || t === 'lighting') return BulbSymbol;
  if (t === 'fan' || t === 'fans') return FanSymbol;
  if (t === 'ac' || t === 'hvac') return AcSymbol;
  if (t === 'temperature') return Thermometer;
  return Zap;
}

// Color and styling helper by appliance type & status
function getApplianceStyle(type, isOn) {
  const t = (type || '').toLowerCase();
  if (t === 'light' || t === 'lighting') {
    return {
      name: 'L1',
      themeColor: '#f59e0b',
      cardActive: 'bg-[#1f1a0e] border-amber-600/70 shadow-xs',
      iconBoxActive: 'bg-[#33240e] border-[#b45309]',
      iconColor: 'text-amber-400',
      textColor: 'text-amber-400',
      readingColor: 'text-amber-400',
      switchBg: 'bg-amber-500',
      svgFill: isOn ? '#1f1b0e' : '#080f20',
      svgStroke: isOn ? '#f59e0b' : '#3b2f17',
      svgTagFill: isOn ? '#063d2e' : '#111b33',
      svgTagStroke: isOn ? '#059669' : '#1e2c4d',
      svgTagText: isOn ? '#34d399' : '#64748b',
      svgIconBoxFill: isOn ? '#2e210a' : '#0f182e',
      svgIconBoxStroke: isOn ? '#78350f' : '#1c2847',
      svgIconColor: isOn ? 'text-amber-400' : 'text-slate-500',
      svgReadingColor: isOn ? '#fbbf24' : '#64748b',
    };
  }
  if (t === 'fan' || t === 'fans') {
    return {
      name: 'F1',
      themeColor: '#0d9488',
      cardActive: 'bg-[#0b1f24] border-teal-600/70 shadow-xs',
      iconBoxActive: 'bg-[#0f3438] border-[#0f766e]',
      iconColor: 'text-teal-300',
      textColor: 'text-teal-400',
      readingColor: 'text-teal-400',
      switchBg: 'bg-teal-500',
      svgFill: isOn ? '#092124' : '#080f20',
      svgStroke: isOn ? '#0d9488' : '#173636',
      svgTagFill: isOn ? '#063d2e' : '#111b33',
      svgTagStroke: isOn ? '#059669' : '#1e2c4d',
      svgTagText: isOn ? '#34d399' : '#64748b',
      svgIconBoxFill: isOn ? '#0c3034' : '#0f182e',
      svgIconBoxStroke: isOn ? '#115e59' : '#1c2847',
      svgIconColor: isOn ? 'text-teal-300' : 'text-slate-500',
      svgReadingColor: isOn ? '#2dd4bf' : '#64748b',
    };
  }
  if (t === 'ac' || t === 'hvac') {
    return {
      name: 'AC',
      themeColor: '#2563eb',
      cardActive: 'bg-[#0b1938] border-blue-600/70 shadow-xs',
      iconBoxActive: 'bg-[#102758] border-[#1d4ed8]',
      iconColor: 'text-sky-400',
      textColor: 'text-sky-400',
      readingColor: 'text-sky-400',
      switchBg: 'bg-blue-600',
      svgFill: isOn ? '#0a1d3d' : '#080f20',
      svgStroke: isOn ? '#2563eb' : '#172747',
      svgTagFill: isOn ? '#063d2e' : '#111b33',
      svgTagStroke: isOn ? '#059669' : '#1e2c4d',
      svgTagText: isOn ? '#34d399' : '#64748b',
      svgIconBoxFill: isOn ? '#0f2754' : '#0f182e',
      svgIconBoxStroke: isOn ? '#1d4ed8' : '#1c2847',
      svgIconColor: isOn ? 'text-sky-400' : 'text-slate-500',
      svgReadingColor: isOn ? '#60a5fa' : '#64748b',
    };
  }
  return {
    name: 'Appliance',
    themeColor: '#0ea5e9',
    cardActive: 'bg-[#12193b] border-cyan-600/70 shadow-xs',
    iconBoxActive: 'bg-[#132857] border-[#0284c7]',
    iconColor: 'text-cyan-400',
    textColor: 'text-cyan-400',
    readingColor: 'text-cyan-400',
    switchBg: 'bg-cyan-600',
    svgFill: isOn ? '#0d1838' : '#080f20',
    svgStroke: isOn ? '#0ea5e9' : '#172547',
    svgTagFill: isOn ? '#063d2e' : '#111b33',
    svgTagStroke: isOn ? '#059669' : '#1e2c4d',
    svgTagText: isOn ? '#34d399' : '#64748b',
    svgIconBoxFill: isOn ? '#11224a' : '#0f182e',
    svgIconBoxStroke: isOn ? '#0369a1' : '#1c2847',
    svgIconColor: isOn ? 'text-cyan-400' : 'text-slate-500',
    svgReadingColor: isOn ? '#38bdf8' : '#64748b',
  };
}

export function BuildingWorkspace2D({
  floor,
  selectedZone,
  preferences = {},
  onUpdatePreferences,
  onSelectZone,
  onToggleAppliance,
  onSetAllAppliances,
  onPlaceAppliance,
  onRemoveAppliance,
  onMoveAppliance,
  onDeleteAppliance,
  onResetAllToAvailable,
  onOpenAddDevice,
  onOpenAddRoom,
  roomToOpenId,
  onRoomOpened,
  theme = 'dark',
}) {
  const isLightTheme = theme === 'light';
  // View mode: 'overview' or room id ('z-scrc-3', 'z-scrc-6', 'z-scrc-4', 'z-5g')
  const [activeView, setActiveView] = useState('overview');
  const showReadings = preferences?.showReadings ?? true;
  const showGrid = preferences?.showGrid ?? true;
  const tempUnit = preferences?.tempUnit || 'C';

  // Drag & drop state
  const [isDraggingOverRoom, setIsDraggingOverRoom] = useState(false);
  const [isDraggingOverOverview, setIsDraggingOverOverview] = useState(false);
  const [draggingAppliance, setDraggingAppliance] = useState(null);

  // Repositioning within room state
  const [movingAppId, setMovingAppId] = useState(null);
  const dragStartRef = useRef({ x: 0, y: 0, moved: false });

  const roomSvgRef = useRef(null);
  const overviewSvgRef = useRef(null);

  const { zones = [], width = 800, height = 480, name = 'Floor' } = floor || {};

  // Active zone when in dedicated room view
  const currentRoom = zones.find((z) => z.id === activeView);
  const [legacyLayout, setLegacyLayout] = useState({ roomId: null, url: null, error: '' });

  useEffect(() => {
    if (!roomToOpenId) return;
    if (roomToOpenId === 'overview') {
      setActiveView('overview');
      onSelectZone(null);
      onRoomOpened?.();
      return;
    }
    const room = zones.find((zone) => zone.id === roomToOpenId);
    if (room) {
      setActiveView(room.id);
      onSelectZone(room);
      onRoomOpened?.();
    }
  }, [roomToOpenId, zones, onSelectZone, onRoomOpened]);

  useEffect(() => {
    if (!currentRoom?.layout_image || currentRoom.layout_format === 'svg') return undefined;

    const roomId = currentRoom.id;
    let cancelled = false;
    let objectUrl = null;
    setLegacyLayout({ roomId, url: null, error: '' });

    const vectorizeLegacyLayout = async () => {
      try {
        const response = await fetch(buildingService.getRoomLayoutUrl(roomId));
        if (!response.ok) {
          throw new Error(`Room plan request failed (${response.status}).`);
        }
        const svg = await vectorizeFloorPlan(await response.blob());
        objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setLegacyLayout({ roomId, url: objectUrl, error: '' });
      } catch (error) {
        if (!cancelled) {
          setLegacyLayout({
            roomId,
            url: null,
            error: error?.message || 'Unable to convert this room plan.',
          });
        }
      }
    };

    vectorizeLegacyLayout();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [currentRoom?.id, currentRoom?.layout_image, currentRoom?.layout_format]);

  const roomLayoutUrl = currentRoom?.layout_format === 'svg'
    ? buildingService.getRoomLayoutUrl(currentRoom.id)
    : legacyLayout.roomId === currentRoom?.id
      ? legacyLayout.url
      : null;
  const roomLayoutError = legacyLayout.roomId === currentRoom?.id ? legacyLayout.error : '';

  // Guaranteed clean appliances: lights sequentially L1, L2, L3... and fans F1, F2, F3...
  const currentRoomAppliances = withSequentialDeviceNames(currentRoom?.appliances || []);

  // Default coordinate helpers inside any room blueprint (700x440)
  const getDefaultPositionsForZone = (zoneId) => {
    if (zoneId === 'z-scrc-6') {
      return {
        light: { x: 440, y: 105 },
        ac: { x: 222, y: 105 },
        fan: { x: 350, y: 220 },
      };
    }
    if (zoneId === 'z-scrc-3') {
      return {
        light: { x: 230, y: 130 },
        ac: { x: 330, y: 54 },
        fan: { x: 407, y: 204 },
      };
    }
    if (zoneId === 'z-scrc-4') {
      return {
        light: { x: 245, y: 120 },
        ac: { x: 502, y: 53 },
        fan: { x: 245, y: 210 },
      };
    }
    return {
      light: { x: 220, y: 140 },
      ac: { x: 480, y: 110 },
      fan: { x: 350, y: 240 },
    };
  };

  const defaultPositions = getDefaultPositionsForZone(currentRoom?.id);

  // Switch to room map
  const openRoomMap = (zone) => {
    setActiveView(zone.id);
    onSelectZone(zone);
  };

  // Back to overview (clear selectedZone so the right-side room dock does not open automatically)
  const returnToOverview = () => {
    setActiveView('overview');
    if (onSelectZone) {
      onSelectZone(null);
    }
  };

  // Parse drag payload from Available Devices dock
  const parseDragPayload = (e) => {
    const raw = e.dataTransfer?.getData('text/plain');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) return parsed;
      } catch {
        return { id: raw, zoneId: draggingAppliance?.zoneId || currentRoom?.id };
      }
    }
    return draggingAppliance;
  };

  // Handle Drag Start from Available Devices Dock (ONLY the symbol is dragged)
  const handleDragStartAvailable = (e, app, zoneId = currentRoom?.id) => {
    e.stopPropagation();
    const payload = { id: app.id, zoneId };
    setDraggingAppliance(payload);
    e.dataTransfer.setData('text/plain', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
    if (e.dataTransfer.setDragImage && e.currentTarget) {
      e.dataTransfer.setDragImage(e.currentTarget, 20, 20);
    }
  };

  // Handle Drag Over Room Blueprint
  const handleRoomDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDraggingOverRoom) setIsDraggingOverRoom(true);
  };

  const handleRoomDragLeave = (e) => {
    e.preventDefault();
    setIsDraggingOverRoom(false);
  };

  // Handle Drop into Room Blueprint -> Drops symbol in ready mode so clicking it toggles ON/OFF!
  const handleRoomDrop = (e) => {
    e.preventDefault();
    setIsDraggingOverRoom(false);
    const payload = parseDragPayload(e);
    const appId = payload?.id;
    if (!appId || !currentRoom) return;

    const existingApp = currentRoomAppliances.find((a) => a.id === appId);
    const preserveStatus = existingApp?.in_room ? Boolean(existingApp.status) : false;

    if (roomSvgRef.current) {
      const rect = roomSvgRef.current.getBoundingClientRect();
      const scaleX = 700 / rect.width;
      const scaleY = 440 / rect.height;
      let roomX = (e.clientX - rect.left) * scaleX;
      let roomY = (e.clientY - rect.top) * scaleY;

      // Clamp strictly within architectural room interior walls:
      // Inner floor area is x: 68..632, y: 48..372. Compact symbol is 42x42 (+label below).
      roomX = Math.max(94, Math.min(606, roomX));
      roomY = Math.max(74, Math.min(340, roomY));

      if (onPlaceAppliance) {
        // Drop in ready state (or keep ON status if already placed in room)
        onPlaceAppliance(currentRoom.id, appId, roomX, roomY, preserveStatus);
      }
    } else {
      if (onPlaceAppliance) {
        onPlaceAppliance(currentRoom.id, appId, 350, 210, preserveStatus);
      }
    }

    setDraggingAppliance(null);
  };

  // Handle Drag Over & Drop on Building Overview
  const handleOverviewDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDraggingOverOverview) setIsDraggingOverOverview(true);
  };

  const handleOverviewDragLeave = (e) => {
    e.preventDefault();
    setIsDraggingOverOverview(false);
  };

  const handleOverviewDrop = (e) => {
    e.preventDefault();
    setIsDraggingOverOverview(false);
    const payload = parseDragPayload(e);
    const appId = payload?.id;
    const sourceZoneId = payload?.zoneId;
    if (!appId || !sourceZoneId || !onPlaceAppliance) return;

    const targetZone = zones.find((z) => z.id === sourceZoneId);
    const rawApp = (targetZone?.appliances || []).find((a) => a.id === appId);
    const normalizedApp = withSequentialDeviceNames(targetZone?.appliances || []).find((a) => a.id === appId);
    const appType = normalizedApp?.type || rawApp?.type || 'light';
    const zoneDefaults = getDefaultPositionsForZone(sourceZoneId);
    const def = zoneDefaults[appType] || { x: 300, y: 180 };

    onPlaceAppliance(sourceZoneId, appId, def.x, def.y, true);
    setDraggingAppliance(null);
  };

  // 1-Click Deploy & Turn ON from Available Devices card
  const handleDeployAndTurnOn = (app, zoneId = currentRoom?.id) => {
    if (!zoneId || !onPlaceAppliance) return;
    const zoneDefaults = getDefaultPositionsForZone(zoneId);
    const def = zoneDefaults[app.type] || { x: 300, y: 180 };
    onPlaceAppliance(zoneId, app.id, def.x, def.y, true);
  };

  // In-Room Reposition Drag
  const handlePointerDownPlaced = (e, app) => {
    e.stopPropagation();
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setMovingAppId(app.id);
  };

  const handlePointerMoveCanvas = (e) => {
    if (!movingAppId || !currentRoom || !roomSvgRef.current) return;
    const dist = Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y);
    if (dist > 4) {
      dragStartRef.current.moved = true;
    }

    const rect = roomSvgRef.current.getBoundingClientRect();
    const scaleX = 700 / rect.width;
    const scaleY = 440 / rect.height;
    let roomX = (e.clientX - rect.left) * scaleX;
    let roomY = (e.clientY - rect.top) * scaleY;

    // Clamp strictly within architectural room interior walls (x: 94..606, y: 74..340)
    roomX = Math.max(94, Math.min(606, roomX));
    roomY = Math.max(74, Math.min(340, roomY));

    if (onMoveAppliance) {
      onMoveAppliance(currentRoom.id, movingAppId, roomX, roomY);
    }
  };

  const handlePointerUpCanvas = () => {
    setMovingAppId(null);
  };

  const isRoomView = activeView !== 'overview' && Boolean(currentRoom);
  const overviewRoomOffsets = new Map();
  const overviewRows = new Map();
  zones.forEach((zone) => {
    const row = overviewRows.get(zone.y) || [];
    row.push(zone);
    overviewRows.set(zone.y, row);
  });
  overviewRows.forEach((row) => {
    const sortedRow = [...row].sort((a, b) => a.x - b.x);
    const rowWidth = sortedRow.reduce((total, zone) => total + (zone.w || 340), 0) + (sortedRow.length - 1) * 40;
    let positionX = Math.max(40, (width - rowWidth) / 2);
    sortedRow.forEach((zone) => {
      overviewRoomOffsets.set(zone.id, {
        x: positionX - zone.x,
        y: zone.y < height / 2 ? height * 0.025 : -height * 0.025,
      });
      positionX += (zone.w || 340) + 40;
    });
  });
  const overviewRoomGroups = zones.map((z) => ({
    zone: z,
    appliances: withSequentialDeviceNames(z.appliances || []),
  }));
  const totalOverviewDevices = overviewRoomGroups.reduce((sum, g) => sum + g.appliances.length, 0);

  // Shared Available Device card used in both Room View and Building Overview
  const renderAvailableDeviceCard = (app, zoneId) => {
    const isInRoom = Boolean(app.in_room);
    const isOn = Boolean(app.status);
    const style = getApplianceStyle(app.type, isOn);
    const IconComponent = getApplianceIcon(app.type);

    return (
      <div
        key={`${zoneId}-${app.id}`}
        className="group relative p-3.5 rounded-xl border-2 border-dashed border-[#1f376a] hover:border-cyan-500/70 bg-[#0c1834] hover:bg-[#0f2148] transition-all shadow-lg"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {/* ONLY the Symbol is draggable */}
            <div
              draggable="true"
              onDragStart={(e) => handleDragStartAvailable(e, app, zoneId)}
              title={
                isInRoom
                  ? `Drag ${getApplianceName(app.name)} symbol to reposition in 2D Map`
                  : `Drag ${getApplianceName(app.name)} symbol into 2D Map`
              }
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all shrink-0 cursor-grab active:cursor-grabbing shadow-md ${
                isInRoom && isOn
                  ? `${style.iconBoxActive} ${style.iconColor}`
                  : 'bg-[#0c1c3e] border-cyan-500/80 hover:border-cyan-300 hover:bg-[#122756] text-cyan-300 shadow-cyan-500/15'
              }`}
            >
              {app.type === 'fan' ? (
                <FanSymbol className="w-5 h-5" spinning={isOn} />
              ) : (
                <IconComponent className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-tight truncate">
                {getApplianceName(app.name)}
              </div>
              <div className="mt-1 flex items-center">
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded border whitespace-nowrap ${
                    isInRoom
                      ? isOn
                        ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60 font-semibold'
                        : 'bg-[#0b2347] text-cyan-300 border-cyan-700/60 font-semibold'
                      : 'bg-[#09152e] text-slate-400 border-[#192b54]'
                  }`}
                >
                  {isInRoom ? (isOn ? 'ON in Room' : 'In Room (OFF)') : 'OFF outside'}
                </span>
              </div>
            </div>
          </div>

          {/* Controls: Eject from map (if placed), Delete Added Device, Deploy / Toggle Power */}
          <div className="flex items-center gap-1 shrink-0">
            {isInRoom && (
              <button
                onClick={() => onRemoveAppliance(zoneId, app.id)}
                className="w-7 h-7 rounded-lg bg-[#101c3d] hover:bg-amber-900/50 text-slate-400 hover:text-amber-300 border border-[#1d3264] hover:border-amber-500/60 transition flex items-center justify-center"
                title={`Remove ${getApplianceName(app.name)} from 2D Map`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
            {app.id.startsWith('app-dev-') && onDeleteAppliance && (
              <button
                onClick={() => onDeleteAppliance(zoneId, app.id)}
                className="w-7 h-7 rounded-lg bg-[#101c3d] hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 border border-[#1d3264] hover:border-rose-600/60 transition flex items-center justify-center"
                title={`Delete ${getApplianceName(app.name)}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() =>
                isInRoom
                  ? onToggleAppliance(zoneId, app.id)
                  : handleDeployAndTurnOn(app, zoneId)
              }
              className={`w-7 h-7 rounded-lg transition shadow-md flex items-center justify-center shrink-0 ${
                isInRoom
                  ? isOn
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                    : 'bg-[#101c3d] hover:bg-emerald-600/80 text-slate-300 hover:text-white border border-[#1d3264]'
                  : 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-emerald-600/30'
              }`}
              title={
                isInRoom
                  ? isOn
                    ? `Turn ${getApplianceName(app.name)} OFF`
                    : `Turn ${getApplianceName(app.name)} ON`
                  : 'Deploy into room & Turn ON'
              }
            >
              <Power className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`flex flex-col h-full rounded-2xl border shadow-2xl overflow-hidden select-none transition-colors duration-200 ${
        isLightTheme
          ? 'bg-white border-slate-200'
          : 'bg-[#081024] border-[#16254a]'
      }`}
    >
      {/* Top Workspace Navigation Toolbar */}
      <div
        className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 transition-colors ${
          isLightTheme
            ? 'bg-slate-50 border-slate-200'
            : 'bg-[#091226] border-[#16254a]'
        }`}
      >
        {/* Left: Single selector for the overview and all room blueprints */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex min-w-[220px] max-w-[320px] items-center rounded-xl border border-[#1b2f5c] bg-[#0c1630] text-cyan-300 transition hover:border-cyan-700">
            {activeView === 'overview' ? (
              <Layers className="pointer-events-none absolute left-3 h-3.5 w-3.5" />
            ) : (
              <MapPin className="pointer-events-none absolute left-3 h-3.5 w-3.5" />
            )}
            <select
              aria-label="Select a room or building overview"
              value={activeView}
              onChange={(event) => {
                if (event.target.value === 'overview') {
                  returnToOverview();
                  return;
                }
                const zone = zones.find((item) => item.id === event.target.value);
                if (zone) openRoomMap(zone);
              }}
              className="w-full cursor-pointer appearance-none rounded-xl bg-transparent py-2 pl-9 pr-9 text-xs font-semibold text-slate-100 outline-none"
            >
              <option value="overview" className="bg-[#0c1630]">Building Overview</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id} className="bg-[#0c1630]">
                  {zone.name} ({zone.code})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-cyan-300" />
          </div>
          {onOpenAddRoom && (
            <button
              type="button"
              onClick={onOpenAddRoom}
              title="Create a room with a generated 2D layout"
              className="flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-700/70 bg-[#0b1833] px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400 hover:bg-[#10234a] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add Room</span>
            </button>
          )}
        </div>

        {/* Right: Add Device Button */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={onOpenAddDevice}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/30 transition-colors"
            style={{ outline: 'none' }}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Device</span>
          </button>
        </div>
      </div>

      {/* Main Content Area: Shared Available Devices Dock + Dedicated Room Map OR Floor Overview */}
      <div
        onPointerMove={handlePointerMoveCanvas}
        onPointerUp={handlePointerUpCanvas}
        className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-[#060d1f]"
      >
        {/* LEFT: AVAILABLE DEVICES DOCK (Visible in both Building Overview & Room Views) */}
        <div className="w-full md:w-80 lg:w-88 border-r border-[#16254a] bg-[#091226] flex flex-col shrink-0 p-4 overflow-y-auto">
          {/* Header Badge */}
          <div className="flex items-center justify-between pb-3 border-b border-[#1b2f5c]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0e1f42] border border-cyan-600/50 flex items-center justify-center text-cyan-400 shadow-sm">
                <Move className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-100">
                  Available Devices
                </h3>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#10224a] text-cyan-300 border border-cyan-800">
              Ready to Deploy
            </span>
          </div>

          {/* Available Devices List */}
          <div className="flex-1 space-y-3 min-h-0 pt-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>
                Available Devices ({isRoomView ? currentRoomAppliances.length : totalOverviewDevices})
              </span>
            </div>

            {isRoomView ? (
              currentRoomAppliances.length > 0 ? (
                currentRoomAppliances.map((app) => renderAvailableDeviceCard(app, currentRoom.id))
              ) : (
                <div className="p-4 rounded-xl bg-[#091730] border border-[#1a2d59] text-center space-y-1.5">
                  <p className="text-xs font-bold text-white">No Available Devices</p>
                  <p className="text-[11px] text-slate-400">
                    Click &ldquo;Add Device&rdquo; in the top bar to add appliances to this room.
                  </p>
                </div>
              )
            ) : totalOverviewDevices > 0 ? (
              overviewRoomGroups.map(({ zone, appliances }) => (
                <div key={zone.id} className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => openRoomMap(zone)}
                      className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 transition"
                      title={`Open ${zone.name} 2D blueprint`}
                    >
                      <span>{zone.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#0f2552] text-blue-300 border border-[#1d3b75]">
                        {zone.code}
                      </span>
                    </button>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {appliances.length} {appliances.length === 1 ? 'device' : 'devices'}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {appliances.map((app) => renderAvailableDeviceCard(app, zone.id))}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-[#091730] border border-[#1a2d59] text-center space-y-1.5">
                <p className="text-xs font-bold text-white">No Available Devices</p>
                <p className="text-[11px] text-slate-400">
                  Click &ldquo;Add Device&rdquo; in the top bar to add appliances.
                </p>
              </div>
            )}
          </div>

          {/* Back Button (only shown inside dedicated Room View) */}
          {isRoomView && (
            <div className="pt-3 border-t border-[#1b2f5c] mt-auto">
              <button
                onClick={returnToOverview}
                className="w-full py-2 px-3 rounded-xl bg-[#0d1c3e] hover:bg-[#122858] border border-blue-700/50 text-blue-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Campus Overview</span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT: DEDICATED 2D ROOM MAP OR BUILDING OVERVIEW */}
        {isRoomView ? (
          /* ========================================================
             DEDICATED 2D ARCHITECTURAL ROOM BLUEPRINT
             ======================================================== */
          <div className="flex-1 flex flex-col min-h-0 relative">
            {/* Room Blueprint Header Bar */}
            <div className="px-5 py-3 border-b border-[#16254a] bg-[#081229] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0d224d] border border-cyan-500/50 flex items-center justify-center text-cyan-300 shadow-md">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold text-white tracking-tight">
                      {currentRoom.name}
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#0f285c] text-cyan-300 border border-cyan-700/60">
                      {currentRoom.code}
                    </span>
                  </div>
                </div>
              </div>

              {/* Room Batch Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onResetAllToAvailable(currentRoom.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#142347] hover:bg-[#1c3266] text-amber-300 border border-amber-600/50 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                  title={`Move ${currentRoom.name} devices back to Available Devices`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Available</span>
                </button>
                <button
                  onClick={() => onSetAllAppliances(currentRoom.id, true)}
                  className="px-3 py-1.5 rounded-xl bg-[#063b2c] hover:bg-[#094d39] text-emerald-300 border border-emerald-600/70 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>All ON</span>
                </button>
                <button
                  onClick={() => onSetAllAppliances(currentRoom.id, false)}
                  className="px-3 py-1.5 rounded-xl bg-[#101e42] hover:bg-[#162b5c] text-slate-300 border border-[#1f376d] text-xs font-bold transition flex items-center gap-1.5"
                >
                  <span>All OFF</span>
                </button>
              </div>
            </div>

            {/* Interactive Blueprint Canvas & Drop Target */}
            <div
              className={`flex-1 relative flex items-center justify-center p-4 sm:p-6 overflow-hidden ${
                showGrid
                  ? isLightTheme
                    ? 'blueprint-grid-light'
                    : 'blueprint-grid'
                  : isLightTheme
                    ? 'bg-slate-50'
                    : 'bg-[#060d1f]'
              } ${isDraggingOverRoom ? 'bg-[#071738]/90 ring-4 ring-cyan-500/50' : ''}`}
              onDragOver={handleRoomDragOver}
              onDragLeave={handleRoomDragLeave}
              onDrop={handleRoomDrop}
            >
              {/* Drop Target Visual Banner when dragging */}
              {isDraggingOverRoom && (
                <div className="absolute top-6 z-40 px-6 py-2.5 rounded-2xl bg-cyan-600 text-white font-extrabold text-sm shadow-2xl flex items-center gap-2 animate-bounce border-2 border-white">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>Drop here inside {currentRoom.name}, then click it to turn it ON!</span>
                </div>
              )}

              {/* SVG 2D Dedicated Room Blueprint (700 x 440) */}
              <svg
                ref={roomSvgRef}
                viewBox="0 0 700 440"
                className="w-full max-w-4xl h-auto drop-shadow-2xl select-none"
                style={{ outline: 'none' }}
              >
                <defs>
                  {/* Subtle Grid Pattern */}
                  <pattern id="room-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0e1f3d" strokeWidth="0.8" />
                  </pattern>

                  {/* Radial Light Aura */}
                  <radialGradient id="light-aura" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                    <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>

                  {/* Radial AC Breeze Aura */}
                  <radialGradient id="ac-aura" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.40" />
                    <stop offset="60%" stopColor="#0284c7" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
                  </radialGradient>

                  {/* Radial Fan Aura */}
                  <radialGradient id="fan-aura" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.38" />
                    <stop offset="60%" stopColor="#0f766e" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
                  </radialGradient>

                  {/* Strict Architectural Interior Walls ClipPath (Zero spill outside room walls) */}
                  <clipPath id="room-inner-walls-clip">
                    <rect x="68" y="48" width="564" height="324" rx="10" />
                  </clipPath>
                </defs>

                {/* 1. Outside Boundary Canvas Background */}
                <rect x="10" y="10" width="680" height="420" fill="#071026" rx="16" />

                {/* 2. Room Outer Perimeter Walls (Structural Architecture) */}
                <rect
                  x="60"
                  y="40"
                  width="580"
                  height="340"
                  rx="16"
                  fill="#09142b"
                  stroke="#1b3469"
                  strokeWidth="5"
                />
                <rect
                  x="68"
                  y="48"
                  width="564"
                  height="324"
                  rx="10"
                  fill="url(#room-grid)"
                  stroke="#152852"
                  strokeWidth="1.5"
                />

                {currentRoom.layout_image && roomLayoutUrl && (
                  <image
                    href={roomLayoutUrl}
                    x="68"
                    y="48"
                    width="564"
                    height="324"
                    preserveAspectRatio="xMidYMid meet"
                    clipPath="url(#room-inner-walls-clip)"
                  />
                )}
                {currentRoom.layout_image && !roomLayoutUrl && !roomLayoutError && (
                  <text x="350" y="214" textAnchor="middle" fill="#38bdf8" fontSize="12">
                    Converting room plan to blueprint...
                  </text>
                )}
                {roomLayoutError && (
                  <text x="350" y="214" textAnchor="middle" fill="#fda4af" fontSize="11">
                    {roomLayoutError}
                  </text>
                )}

                {/* Shared architecture and furniture for rooms without a custom blueprint */}
                {!currentRoom.layout_image && !['z-scrc-6', 'z-scrc-3', 'z-scrc-4'].includes(currentRoom.id) ? (
                  <>
                    <text x="610" y="70" textAnchor="end" fill="#47608f" fontSize="10" fontWeight="700">
                      ▲ NORTH
                    </text>

                    {/* Architectural Windows on Top Wall */}
                    <rect x="160" y="38" width="120" height="4" fill="#38bdf8" />
                    <rect x="420" y="38" width="120" height="4" fill="#38bdf8" />
                    <text x="220" y="34" fill="#38bdf8" fontSize="8" textAnchor="middle" fontWeight="600">
                      EXTERIOR GLAZING
                    </text>
                    <text x="480" y="34" fill="#38bdf8" fontSize="8" textAnchor="middle" fontWeight="600">
                      EXTERIOR GLAZING
                    </text>

                    {/* Architectural Doorway & 90° Swing Arc (Bottom Wall) */}
                    <g transform="translate(180, 380)">
                      <rect x="-5" y="-5" width="70" height="10" fill="#071026" />
                      <line x1="0" y1="0" x2="42" y2="-42" stroke="#60a5fa" strokeWidth="2.5" />
                      <path
                        d="M 60 0 A 60 60 0 0 1 0 -60"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <text x="75" y="-8" fill="#60a5fa" fontSize="9" fontWeight="700">
                        MAIN ENTRANCE DOOR
                      </text>
                    </g>
                  </>
                ) : null}

                {/* Room-Specific Interior Architecture: SCRC ROOM 3 (REAL-WORLD PHOTO MAPPING - CORNER LABELS ONLY) */}
                {currentRoom.id === 'z-scrc-3' && (
                  <g opacity="0.95">
                    {/* Architectural Exterior Windows (Left Wall) */}
                    <line x1="60" y1="80" x2="60" y2="155" stroke="#38bdf8" strokeWidth="2.5" />
                    <line x1="60" y1="175" x2="60" y2="250" stroke="#38bdf8" strokeWidth="2.5" />
                    <line x1="60" y1="270" x2="60" y2="345" stroke="#38bdf8" strokeWidth="2.5" />

                    {/* Architectural Windows (Top Wall) */}
                    <line x1="180" y1="40" x2="280" y2="40" stroke="#38bdf8" strokeWidth="2.5" />

                    {/* ========================================================
                        CORNER 1: TOP-LEFT (DEV WORKSTATIONS & SPLIT AC)
                        ======================================================== */}
                    <text x="78" y="66" fill="#38bdf8" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                      DEV WORKSTATIONS
                    </text>

                    {/* Dev Pod 01 (Top-Left) */}
                    <g transform="translate(76, 76)">
                      <rect x="0" y="0" width="76" height="58" rx="4" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="58" x2="76" y2="58" stroke="#2563eb" strokeWidth="1.5" />
                      <rect x="4" y="14" width="6" height="28" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="15" y="22" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="38" cy="27" r="1.8" fill="#64748b" />
                      <circle cx="92" cy="30" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 99 23 Q 105 30 99 37" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* Dev Pod 02 (Middle-Left with Dual Monitors & Partition) */}
                    <g transform="translate(76, 144)">
                      <rect x="0" y="0" width="76" height="66" rx="4" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="66" x2="76" y2="66" stroke="#2563eb" strokeWidth="1.5" />
                      <rect x="4" y="8" width="6" height="22" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="4" y="36" width="6" height="22" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="15" y="27" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="38" cy="32" r="1.8" fill="#64748b" />
                      <circle cx="92" cy="33" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 99 26 Q 105 33 99 40" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        CORNER 3: BOTTOM-LEFT (ADMIN DESK & PRINTING STATION)
                        ======================================================== */}
                    {/* Admin Workstation Desk */}
                    <g transform="translate(76, 222)">
                      <rect x="0" y="0" width="88" height="66" rx="5" fill="#0e1d40" stroke="#1d3b75" strokeWidth="1.2" />
                      <rect x="4" y="16" width="6" height="32" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <circle cx="7" cy="12" r="1.5" fill="#10b981" />
                      <rect x="15" y="14" width="12" height="9" rx="1" fill="#f59e0b" opacity="0.85" />
                      <rect x="15" y="27" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="104" cy="33" r="9.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.5" />
                      <path d="M 112 24 Q 119 33 112 42" fill="none" stroke="#60a5fa" strokeWidth="2.2" />
                    </g>

                    {/* Dedicated Office Printer / Scanner Stand (Exact match to photo foreground) */}
                    <g transform="translate(76, 298)">
                      <rect x="0" y="0" width="56" height="42" rx="4" fill="#0a152e" stroke="#2563eb" strokeWidth="1" />
                      <rect x="4" y="4" width="48" height="34" rx="3" fill="#14264d" stroke="#38bdf8" strokeWidth="0.8" />
                      <rect x="8" y="12" width="40" height="4" fill="#38bdf8" opacity="0.7" />
                      <circle cx="44" cy="28" r="1.5" fill="#10b981" />
                    </g>

                    <text x="78" y="365" fill="#38bdf8" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                      ADMIN & PRINT DESK
                    </text>

                    {/* ========================================================
                        BACK WALL: CASSETTE AC & DIGITAL TELEMETRY SCREENS
                        ======================================================== */}
                    {/* Ceiling Cassette AC Unit (Top Wall) */}
                    <g transform="translate(290, 44)">
                      <rect x="0" y="0" width="85" height="18" rx="4" fill="#0f2248" stroke="#38bdf8" strokeWidth="1.5" />
                      <line x1="6" y1="12" x2="79" y2="12" stroke="#38bdf8" strokeWidth="1.5" />
                      <circle cx="76" cy="5" r="1.8" fill="#10b981" />
                      <text x="42" y="11" textAnchor="middle" fill="#93c5fd" fontSize="6.5" fontWeight="700" letterSpacing="0.5">
                        SPLIT AC
                      </text>
                    </g>

                    {/* Monitoring Wall Displays Header */}
                    <text x="465" y="38" textAnchor="middle" fill="#60a5fa" fontSize="7" fontWeight="700" letterSpacing="0.8">
                      MONITORING WALL
                    </text>

                    {/* Digital Monitoring Dashboard Displays (Telemetry & CCTV Screens) */}
                    <g transform="translate(395, 46)">
                      <rect x="0" y="0" width="70" height="13" rx="2" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.2" />
                      <line x1="6" y1="7" x2="64" y2="7" stroke="#ffffff" strokeWidth="0.8" opacity="0.8" />
                    </g>
                    <g transform="translate(475, 46)">
                      <rect x="0" y="0" width="60" height="13" rx="2" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.2" />
                      <line x1="6" y1="7" x2="54" y2="7" stroke="#38bdf8" strokeWidth="0.8" opacity="0.8" />
                    </g>

                    {/* ========================================================
                        CENTER: CONFERENCE MEETING TABLE (PURE PICTORIAL - NO TEXT)
                        ======================================================== */}
                    <g transform="translate(335, 160)">
                      {/* Conference Table Surface */}
                      <rect x="0" y="0" width="145" height="88" rx="8" fill="#0e2147" stroke="#2563eb" strokeWidth="2" />
                      {/* Wood Inlay Border */}
                      <rect x="7" y="7" width="131" height="74" rx="5" fill="#0b1736" stroke="#1d3b75" strokeWidth="1" strokeDasharray="4 2" />

                      {/* 3 Laptops on Table */}
                      <g transform="translate(30, 32) rotate(10)">
                        <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" />
                        <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0284c7" opacity="0.85" />
                        <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                      </g>
                      <g transform="translate(72, 26)">
                        <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.8" />
                        <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0ea5e9" opacity="0.9" />
                        <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                      </g>
                      <g transform="translate(115, 32) rotate(-10)">
                        <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" />
                        <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0284c7" opacity="0.85" />
                        <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                      </g>

                      {/* Meeting Papers / Notepads */}
                      <rect x="65" y="52" width="14" height="18" rx="1" fill="#162952" stroke="#47608f" strokeWidth="0.6" />

                      {/* Conference Chairs Around Table */}
                      {/* Top Chairs */}
                      <circle cx="30" cy="-16" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 22 -21 Q 30 -26 38 -21" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="72" cy="-16" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 64 -21 Q 72 -26 80 -21" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="115" cy="-16" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 107 -21 Q 115 -26 123 -21" fill="none" stroke="#60a5fa" strokeWidth="2" />

                      {/* Bottom Chairs */}
                      <circle cx="30" cy="104" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 22 109 Q 30 114 38 109" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="72" cy="104" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 64 109 Q 72 114 80 109" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="115" cy="104" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 107 109 Q 115 114 123 109" fill="none" stroke="#60a5fa" strokeWidth="2" />

                      {/* Side Chairs */}
                      <circle cx="-15" cy="44" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M -20 36 Q -25 44 -20 52" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="160" cy="44" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 165 36 Q 170 44 165 52" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        CORNER 2: TOP-RIGHT (ILLUMINATED SHOWCASE & DEMO BOARDS)
                        ======================================================== */}
                    {/* Illuminated Showcase Cabinet (Warm Amber Glow matching photo) */}
                    <g transform="translate(586, 70)">
                      <text x="23" y="-8" textAnchor="middle" fill="#f59e0b" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                        SHOWCASE CABINET
                      </text>
                      <rect x="0" y="0" width="46" height="82" rx="4" fill="#141c2e" stroke="#f59e0b" strokeWidth="1.2" />
                      <rect x="4" y="5" width="38" height="22" rx="2" fill="#f59e0b" opacity="0.3" />
                      <rect x="4" y="31" width="38" height="22" rx="2" fill="#f59e0b" opacity="0.4" />
                      <rect x="4" y="57" width="38" height="20" rx="2" fill="#f59e0b" opacity="0.3" />
                    </g>

                    {/* Wall-Mounted IoT Circuit Demo Boards (Right Wall matching photo) */}
                    {/* Panel 1: Green LED Schematic Matrix Display */}
                    <rect x="618" y="165" width="14" height="62" rx="2" fill="#091830" stroke="#10b981" strokeWidth="1.2" />
                    <circle cx="625" cy="175" r="2" fill="#10b981" />
                    <circle cx="625" cy="188" r="2" fill="#10b981" />
                    <circle cx="625" cy="201" r="2" fill="#10b981" />
                    <circle cx="625" cy="214" r="2" fill="#10b981" />

                    {/* Panel 2: Cyan/Multi-Color Smart Telemetry Board */}
                    <rect x="618" y="240" width="14" height="55" rx="2" fill="#091830" stroke="#38bdf8" strokeWidth="1.2" />
                    <circle cx="625" cy="250" r="2" fill="#38bdf8" />
                    <circle cx="625" cy="264" r="2" fill="#f59e0b" />
                    <circle cx="625" cy="278" r="2" fill="#06b6d4" />



                    {/* ========================================================
                        CORNER 4: BOTTOM-RIGHT (MAIN ENTRANCE DOORWAY)
                        ======================================================== */}
                    <g transform="translate(545, 372)">
                      <rect x="-5" y="-5" width="60" height="10" fill="#071026" />
                      <line x1="0" y1="0" x2="-42" y2="-42" stroke="#60a5fa" strokeWidth="2.5" />
                      <path d="M -60 0 A 60 60 0 0 1 0 -60" fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="-30" cy="-30" r="2.2" fill="#e2e8f0" />
                      <text x="-68" y="-8" textAnchor="end" fill="#60a5fa" fontSize="8" fontWeight="700" letterSpacing="0.8">
                        MAIN ENTRANCE
                      </text>
                    </g>
                  </g>
                )}

                {/* Room-Specific Interior Architecture: SCRC ROOM 6 (CORNER LABELS ONLY - CENTER PURE PICTORIAL) */}
                {currentRoom.id === 'z-scrc-6' && (
                  <g opacity="0.95">
                    {/* ========================================================
                        CORNER 1: TOP-LEFT (DEV WORKSTATIONS & SPLIT AC)
                        ======================================================== */}
                    <text x="78" y="78" fill="#38bdf8" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                      DEV PODS
                    </text>

                    {/* Dev Pod 01 */}
                    <g transform="translate(78, 86)">
                      <rect x="0" y="0" width="68" height="64" rx="6" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="64" x2="68" y2="64" stroke="#2563eb" strokeWidth="1.5" />
                      <rect x="4" y="16" width="6" height="32" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <line x1="4" y1="32" x2="10" y2="32" stroke="#64748b" strokeWidth="2" />
                      <rect x="14" y="23" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="38" cy="28" r="1.8" fill="#64748b" />
                      <circle cx="82" cy="32" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 89 25 Q 95 32 89 39" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* Dev Pod 02 (Dual Monitors) */}
                    <g transform="translate(78, 150)">
                      <rect x="0" y="0" width="68" height="64" rx="6" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="64" x2="68" y2="64" stroke="#2563eb" strokeWidth="1.5" />
                      <rect x="4" y="8" width="6" height="20" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="4" y="32" width="6" height="20" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="14" y="23" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="38" cy="28" r="1.8" fill="#64748b" />
                      <circle cx="82" cy="32" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 89 25 Q 95 32 89 39" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* Dev Pod 03 */}
                    <g transform="translate(78, 220)">
                      <rect x="0" y="0" width="68" height="64" rx="6" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <rect x="4" y="16" width="6" height="32" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="14" y="18" width="15" height="11" rx="1.5" fill="#0e2448" stroke="#60a5fa" strokeWidth="0.8" />
                      <rect x="14" y="34" width="18" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="82" cy="32" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 89 25 Q 95 32 89 39" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        CENTER: SIGNATURE OVAL COLLABORATIVE RESEARCH TABLE
                        ======================================================== */}
                    {/* Outer Table Surface */}
                    <ellipse cx="350" cy="220" rx="92" ry="58" fill="#0e1f44" stroke="#2563eb" strokeWidth="2.2" />
                    {/* Inner Wood Inlay Bezel */}
                    <ellipse cx="350" cy="220" rx="84" ry="50" fill="#0a1733" stroke="#1d3b75" strokeWidth="1" strokeDasharray="4 2" />

                    {/* 3 Open Laptops on Table */}
                    {/* Laptop 1 (Left) */}
                    <g transform="translate(290, 210) rotate(12)">
                      <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" />
                      <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0284c7" opacity="0.85" />
                      <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                    </g>
                    {/* Laptop 2 (Center-Right) */}
                    <g transform="translate(350, 195)">
                      <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.8" />
                      <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0ea5e9" opacity="0.9" />
                      <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                    </g>
                    {/* Laptop 3 (Right) */}
                    <g transform="translate(410, 214) rotate(-12)">
                      <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" />
                      <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0284c7" opacity="0.85" />
                      <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                    </g>

                    {/* Notebook / Papers */}
                    <rect x="330" y="234" width="13" height="17" rx="1" fill="#162952" stroke="#47608f" strokeWidth="0.6" />

                    {/* 6 Ergonomic Swivel Mesh Office Chairs */}
                    {/* Top Row Chairs */}
                    <g>
                      <circle cx="280" cy="152" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 272 147 Q 280 142 288 147" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="350" cy="146" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 342 141 Q 350 136 358 141" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="420" cy="152" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 412 147 Q 420 142 428 147" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>
                    {/* Bottom Row Chairs */}
                    <g>
                      <circle cx="285" cy="288" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 277 293 Q 285 298 293 293" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="350" cy="294" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 342 299 Q 350 304 358 299" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="415" cy="288" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 407 293 Q 415 298 423 293" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        CORNER 2: TOP-RIGHT (SMART SHOWCASE & CORRIDOR ACCESS)
                        ======================================================== */}
                    {/* Top-Right Showcase Header */}
                    <text x="587" y="78" textAnchor="middle" fill="#38bdf8" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                      SMART SHOWCASE
                    </text>

                    {/* Demonstration Counter Shelf */}
                    <rect x="550" y="84" width="75" height="154" rx="8" fill="#0d1b38" stroke="#1d3b75" strokeWidth="1.5" />

                    {/* Top Shelf: 3 Smart Sensor Dots */}
                    <rect x="554" y="88" width="67" height="50" rx="4" fill="#09142c" stroke="#162952" strokeWidth="0.8" />
                    <circle cx="567" cy="113" r="4.5" fill="#f59e0b" />
                    <circle cx="587" cy="113" r="4.5" fill="#10b981" />
                    <circle cx="607" cy="113" r="4.5" fill="#06b6d4" />

                    {/* Middle Section: Glowing Red Neon Strip & Controller (Pure Pictorial) */}
                    <rect x="554" y="146" width="67" height="86" rx="4" fill="#111c38" stroke="#f43f5e" strokeWidth="1.2" />
                    {/* Glowing Red LED Strip */}
                    <line x1="552" y1="146" x2="552" y2="232" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
                    <line x1="552" y1="146" x2="552" y2="232" stroke="#fb7185" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
                    {/* Hardware Controller Module */}
                    <rect x="562" y="162" width="51" height="24" rx="2" fill="#0b1328" stroke="#334155" strokeWidth="0.8" />
                    <circle cx="574" cy="174" r="2.5" fill="#10b981" />
                    <circle cx="584" cy="174" r="2.5" fill="#38bdf8" />
                    <circle cx="594" cy="174" r="2.5" fill="#f59e0b" />
                    <rect x="566" y="194" width="43" height="30" rx="2" fill="#080e1e" stroke="#1e293b" strokeWidth="0.8" />

                    {/* Viewing Stools along Counter */}
                    <circle cx="530" cy="113" r="8" fill="#112248" stroke="#38bdf8" strokeWidth="1" />
                    <circle cx="530" cy="165" r="8" fill="#112248" stroke="#38bdf8" strokeWidth="1" />
                    <circle cx="530" cy="217" r="8" fill="#112248" stroke="#38bdf8" strokeWidth="1" />

                    {/* ========================================================
                        BACK WALL (TOP): SPLIT AC, DIGITAL DISPLAY, CORRIDOR ACCESS
                        ======================================================== */}
                    {/* Wall-Mounted Split AC Unit (Top-Left Corner Appliance) */}
                    <g transform="translate(178, 44)">
                      <rect x="0" y="0" width="85" height="18" rx="4" fill="#0f2248" stroke="#38bdf8" strokeWidth="1.5" />
                      <line x1="6" y1="12" x2="79" y2="12" stroke="#38bdf8" strokeWidth="1.5" />
                      <circle cx="76" cy="5" r="1.8" fill="#10b981" />
                      <text x="42" y="11" textAnchor="middle" fill="#93c5fd" fontSize="6.5" fontWeight="700" letterSpacing="0.5">
                        SPLIT AC
                      </text>
                    </g>

                    {/* Free-Standing 65" Digital Presentation Screen on Stand (Pure Pictorial) */}
                    <g transform="translate(290, 58)">
                      <rect x="0" y="0" width="120" height="13" rx="3" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.8" />
                      <line x1="35" y1="13" x2="35" y2="25" stroke="#94a3b8" strokeWidth="2.5" />
                      <line x1="85" y1="13" x2="85" y2="25" stroke="#94a3b8" strokeWidth="2.5" />
                      <line x1="25" y1="25" x2="95" y2="25" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
                    </g>

                    {/* Glazed Corridor Door / Partition (Top-Right Corner) */}
                    <text x="495" y="38" textAnchor="middle" fill="#60a5fa" fontSize="7" fontWeight="700" letterSpacing="0.8">
                      CORRIDOR ACCESS
                    </text>
                    <rect x="460" y="44" width="70" height="6" rx="2" fill="#08142c" stroke="#38bdf8" strokeWidth="1.2" />





                    {/* ========================================================
                        CORNER 3: BOTTOM-LEFT (MAIN ENTRANCE DOORWAY)
                        ======================================================== */}
                    <g transform="translate(195, 372)">
                      <rect x="-5" y="-5" width="60" height="10" fill="#071026" />
                      <line x1="0" y1="0" x2="42" y2="-42" stroke="#60a5fa" strokeWidth="2.5" />
                      <path d="M 60 0 A 60 60 0 0 1 0 -60" fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" />
                      <text x="66" y="-8" fill="#60a5fa" fontSize="8" fontWeight="700" letterSpacing="0.8">
                        MAIN ENTRANCE
                      </text>
                    </g>

                    {/* ========================================================
                        CORNER 4: BOTTOM-RIGHT (DEMO & STAGING)
                        ======================================================== */}
                    <g transform="translate(587, 360)">
                      <text x="0" y="0" textAnchor="middle" fill="#47608f" fontSize="7.5" fontWeight="700" letterSpacing="0.8">
                        DEMO & STAGING
                      </text>
                    </g>
                  </g>
                )}

                {/* Room-Specific Interior Architecture: SCRC ROOM 4 (BIG TABLE IN MIDDLE, 3 DESK TABLES TOWARDS DOOR) */}
                {currentRoom.id === 'z-scrc-4' && (
                  <g opacity="0.95">
                    {/* Architectural Windows (Back Wall & Right Wall) */}
                    <line x1="160" y1="40" x2="260" y2="40" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />
                    <line x1="280" y1="40" x2="380" y2="40" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />
                    <line x1="640" y1="80" x2="640" y2="160" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />
                    <line x1="640" y1="180" x2="640" y2="260" stroke="#38bdf8" strokeWidth="2.5" opacity="0.6" />

                    {/* ========================================================
                        CENTER: BIG TABLE IN MIDDLE (PURE PICTORIAL - NO TEXT)
                        ======================================================== */}
                    <g transform="translate(145, 155)">
                      {/* Big Lab Work Table Surface */}
                      <rect x="0" y="0" width="200" height="110" rx="8" fill="#0e2147" stroke="#2563eb" strokeWidth="2" />
                      {/* Inner Inlay Work Mat */}
                      <rect x="8" y="8" width="184" height="94" rx="5" fill="#0b1736" stroke="#1d3b75" strokeWidth="1" strokeDasharray="4 2" />

                      {/* Pure Pictorial Items on Table */}
                      {/* Laptop Left */}
                      <g transform="translate(36, 35) rotate(8)">
                        <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" />
                        <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0284c7" opacity="0.85" />
                        <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                      </g>
                      {/* Hardware Prototype / Test Board Center */}
                      <g transform="translate(100, 32)">
                        <rect x="-14" y="-9" width="28" height="18" rx="2" fill="#064e3b" stroke="#10b981" strokeWidth="0.8" />
                        <rect x="-10" y="-6" width="8" height="6" rx="1" fill="#047857" />
                        <circle cx="6" cy="-2" r="1.5" fill="#f59e0b" />
                        <circle cx="6" cy="4" r="1.5" fill="#38bdf8" />
                      </g>
                      {/* Laptop / Notebook Right */}
                      <g transform="translate(160, 40) rotate(-6)">
                        <rect x="-9" y="-6" width="18" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.8" />
                        <rect x="-7" y="-5" width="14" height="6" rx="1" fill="#0ea5e9" opacity="0.9" />
                        <line x1="-8" y1="2" x2="8" y2="2" stroke="#94a3b8" strokeWidth="0.5" />
                      </g>
                      {/* Lab Notepad / Documents */}
                      <rect x="90" y="66" width="20" height="15" rx="1.5" fill="#162952" stroke="#47608f" strokeWidth="0.6" />
                    </g>

                    {/* Ergonomic Swivel Mesh Chairs around Big Middle Table */}
                    {/* Top Row Chairs */}
                    <g>
                      <circle cx="185" cy="142" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 177 137 Q 185 132 193 137" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="245" cy="142" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 237 137 Q 245 132 253 137" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="305" cy="142" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 297 137 Q 305 132 313 137" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>
                    {/* Bottom Row Chairs */}
                    <g>
                      <circle cx="185" cy="278" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 177 283 Q 185 288 193 283" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="245" cy="278" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 237 283 Q 245 288 253 283" fill="none" stroke="#60a5fa" strokeWidth="2" />
                      <circle cx="305" cy="278" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 297 283 Q 305 288 313 283" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>
                    {/* Left End Chair */}
                    <g>
                      <circle cx="132" cy="210" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 127 202 Q 122 210 127 218" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        TOWARDS THE DOOR: 3 DESK TABLES (RIGHT SIDE TOWARDS ENTRANCE)
                        ======================================================== */}
                    {/* Top-Right Label: DEV WORKSTATIONS */}
                    <text x="570" y="34" textAnchor="end" fill="#38bdf8" fontSize="7.5" fontWeight="800" letterSpacing="0.8">
                      DEV WORKSTATIONS
                    </text>

                    {/* Wall-Mounted Split AC Unit */}
                    <g transform="translate(460, 44)">
                      <rect x="0" y="0" width="85" height="18" rx="4" fill="#0f2248" stroke="#38bdf8" strokeWidth="1.5" />
                      <line x1="6" y1="12" x2="79" y2="12" stroke="#38bdf8" strokeWidth="1.5" />
                      <circle cx="76" cy="5" r="1.8" fill="#10b981" />
                      <text x="42" y="11" textAnchor="middle" fill="#93c5fd" fontSize="6.5" fontWeight="700" letterSpacing="0.5">
                        SPLIT AC
                      </text>
                    </g>

                    {/* Desk Table 1 (Top) */}
                    <g transform="translate(440, 72)">
                      <rect x="0" y="0" width="130" height="64" rx="4" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="0" x2="130" y2="0" stroke="#2563eb" strokeWidth="2.5" />
                      <rect x="25" y="6" width="30" height="6" rx="1" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="28" y="20" width="20" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="56" cy="25" r="1.8" fill="#64748b" />
                      <rect x="98" y="8" width="14" height="22" rx="1.5" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
                      <circle cx="38" cy="52" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 31 59 Q 38 65 45 59" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* Desk Table 2 (Middle) */}
                    <g transform="translate(440, 154)">
                      <rect x="0" y="0" width="130" height="64" rx="4" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="0" x2="130" y2="0" stroke="#2563eb" strokeWidth="2.5" />
                      <rect x="15" y="6" width="28" height="6" rx="1" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="50" y="6" width="26" height="6" rx="1" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <rect x="28" y="20" width="20" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="56" cy="25" r="1.8" fill="#64748b" />
                      <circle cx="38" cy="52" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 31 59 Q 38 65 45 59" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* Desk Table 3 (Bottom - Leading Towards Door) */}
                    <g transform="translate(440, 236)">
                      <rect x="0" y="0" width="130" height="68" rx="4" fill="#0e1d40" stroke="#1d3b75" strokeWidth="1.2" />
                      <line x1="0" y1="0" x2="130" y2="0" stroke="#2563eb" strokeWidth="2.5" />
                      <rect x="12" y="2" width="6" height="6" fill="#facc15" rx="0.5" />
                      <rect x="22" y="2" width="6" height="6" fill="#f43f5e" rx="0.5" />
                      <rect x="20" y="8" width="30" height="6" rx="1" fill="#1e293b" stroke="#f59e0b" strokeWidth="1" />
                      <rect x="62" y="10" width="16" height="12" rx="1" fill="#10b981" stroke="#34d399" strokeWidth="0.6" />
                      <rect x="84" y="10" width="12" height="10" rx="1" fill="#f59e0b" opacity="0.8" />
                      <rect x="26" y="24" width="20" height="11" rx="1" fill="#080e1e" stroke="#334155" strokeWidth="0.8" />
                      <circle cx="54" cy="29" r="1.8" fill="#64748b" />
                      <circle cx="38" cy="54" r="8.5" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                      <path d="M 31 61 Q 38 67 45 61" fill="none" stroke="#60a5fa" strokeWidth="2" />
                    </g>

                    {/* ========================================================
                        MAIN ENTRANCE DOORWAY (BOTTOM-RIGHT CORNER)
                        ======================================================== */}
                    <g transform="translate(560, 372)">
                      <rect x="-5" y="-5" width="60" height="10" fill="#071026" />
                      <line x1="0" y1="0" x2="-42" y2="-42" stroke="#60a5fa" strokeWidth="2.5" />
                      <path d="M -60 0 A 60 60 0 0 1 0 -60" fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="-30" cy="-30" r="2.2" fill="#e2e8f0" />
                      <text x="-68" y="-8" textAnchor="end" fill="#60a5fa" fontSize="8" fontWeight="700" letterSpacing="0.8">
                        MAIN ENTRANCE
                      </text>
                    </g>
                  </g>
                )}

                {!currentRoom.layout_image && !['z-scrc-3', 'z-scrc-4', 'z-scrc-6', 'z-5g'].includes(currentRoom.id) && (
                  <g opacity="0.95">
                    {/* Wall-mounted presentation display */}
                    <rect x="286" y="76" width="128" height="8" rx="3" fill="#0c1a37" stroke="#38bdf8" strokeWidth="1.2" />
                    <rect x="293" y="78" width="114" height="3" rx="1" fill="#0ea5e9" opacity="0.55" />
                    <text x="350" y="96" textAnchor="middle" fill="#38bdf8" fontSize="7" fontWeight="700" letterSpacing="0.8">
                      PRESENTATION DISPLAY
                    </text>

                    {/* Shared collaboration table */}
                    <rect x="238" y="153" width="224" height="112" rx="10" fill="#0e2147" stroke="#2563eb" strokeWidth="2" />
                    <rect x="247" y="162" width="206" height="94" rx="6" fill="#0b1736" stroke="#1d3b75" strokeWidth="1" strokeDasharray="4 2" />
                    <rect x="283" y="183" width="34" height="23" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                    <rect x="287" y="186" width="26" height="14" rx="1" fill="#0284c7" opacity="0.8" />
                    <rect x="382" y="183" width="34" height="23" rx="2" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" />
                    <rect x="386" y="186" width="26" height="14" rx="1" fill="#0ea5e9" opacity="0.8" />
                    <rect x="337" y="211" width="26" height="20" rx="3" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
                    <circle cx="345" cy="218" r="2" fill="#f59e0b" />
                    <circle cx="355" cy="224" r="2" fill="#38bdf8" />

                    {/* Seating around the shared table */}
                    {[278, 350, 422].map((x) => (
                      <g key={`generic-top-chair-${x}`}>
                        <circle cx={x} cy="139" r="8" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                        <path d={`M ${x - 7} 134 Q ${x} 129 ${x + 7} 134`} fill="none" stroke="#60a5fa" strokeWidth="2" />
                        <circle cx={x} cy="279" r="8" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                        <path d={`M ${x - 7} 284 Q ${x} 289 ${x + 7} 284`} fill="none" stroke="#60a5fa" strokeWidth="2" />
                      </g>
                    ))}
                    <circle cx="222" cy="209" r="8" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />
                    <circle cx="478" cy="209" r="8" fill="#112248" stroke="#3b82f6" strokeWidth="1.2" />

                    {/* Side storage and a small plant */}
                    <rect x="88" y="144" width="76" height="84" rx="5" fill="#0c1736" stroke="#1d3b75" strokeWidth="1.2" />
                    <line x1="88" y1="172" x2="164" y2="172" stroke="#2563eb" strokeWidth="1" />
                    <line x1="88" y1="200" x2="164" y2="200" stroke="#2563eb" strokeWidth="1" />
                    <text x="126" y="160" textAnchor="middle" fill="#647da8" fontSize="7" fontWeight="700">STORAGE</text>
                    <path d="M 517 311 L 517 291 M 517 300 Q 505 294 506 286 Q 516 288 517 296 M 517 304 Q 529 297 530 289 Q 520 291 517 300" fill="none" stroke="#34d399" strokeWidth="2" />
                    <path d="M 507 311 Q 517 307 527 311 L 525 319 L 509 319 Z" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1" />
                    <text x="350" y="335" textAnchor="middle" fill="#47608f" fontSize="8" fontWeight="700" letterSpacing="1">
                      COLLABORATION AREA
                    </text>
                  </g>
                )}

                {currentRoom.id === 'z-5g' && (
                  <g opacity="0.85">
                    <rect
                      x="100"
                      y="100"
                      width="100"
                      height="200"
                      rx="6"
                      fill="#0e1f42"
                      stroke="#1d3b75"
                      strokeWidth="1.5"
                    />
                    <text
                      x="150"
                      y="205"
                      textAnchor="middle"
                      fill="#4d6f9e"
                      fontSize="9"
                      fontWeight="700"
                      letterSpacing="1"
                    >
                      5G RF RACKS
                    </text>
                    <rect
                      x="500"
                      y="100"
                      width="100"
                      height="200"
                      rx="6"
                      fill="#0e1f42"
                      stroke="#1d3b75"
                      strokeWidth="1.5"
                    />
                    <text
                      x="550"
                      y="205"
                      textAnchor="middle"
                      fill="#4d6f9e"
                      fontSize="9"
                      fontWeight="700"
                      letterSpacing="1"
                    >
                      BASE STATIONS
                    </text>
                  </g>
                )}

                {/* 3. SIMULATION ILLUMINATION AURAS & PLACED APPLIANCES (STRICTLY CLIPPED INSIDE ROOM WALLS) */}
                <g clipPath="url(#room-inner-walls-clip)">
                  {currentRoomAppliances
                    .filter((a) => a.in_room && a.status)
                    .map((app) => {
                      const posX = Math.max(94, Math.min(606, app.x || defaultPositions[app.type]?.x || 350));
                      const posY = Math.max(74, Math.min(340, app.y || defaultPositions[app.type]?.y || 210));

                      if (app.type === 'light') {
                        return (
                          <circle
                            key={`aura-${app.id}`}
                            cx={posX}
                            cy={posY}
                            r="120"
                            fill="url(#light-aura)"
                            pointerEvents="none"
                          />
                        );
                      }
                      if (app.type === 'ac') {
                        return (
                          <circle
                            key={`aura-${app.id}`}
                            cx={posX}
                            cy={posY}
                            r="130"
                            fill="url(#ac-aura)"
                            pointerEvents="none"
                          />
                        );
                      }
                      if (app.type === 'fan') {
                        return (
                          <circle
                            key={`aura-${app.id}`}
                            cx={posX}
                            cy={posY}
                            r="100"
                            fill="url(#fan-aura)"
                            pointerEvents="none"
                          />
                        );
                      }
                      return null;
                    })}

                  {/* 4. PLACED APPLIANCE SYMBOLS (COMPACT SYMBOL ONLY - CLICK TO TOGGLE, DRAG TO MOVE) */}
                  {currentRoomAppliances
                    .filter((a) => a.in_room)
                    .map((app) => {
                      const isOn = app.status;
                      const style = getApplianceStyle(app.type, isOn);
                      const IconComponent = getApplianceIcon(app.type);
                      const posX = Math.max(94, Math.min(606, app.x || defaultPositions[app.type]?.x || 350));
                      const posY = Math.max(74, Math.min(340, app.y || defaultPositions[app.type]?.y || 210));
                      const displayName = getApplianceName(app.name);

                      return (
                        <g
                          key={`placed-${app.id}`}
                          transform={`translate(${posX - 21}, ${posY - 21})`}
                          className="group cursor-grab active:cursor-grabbing"
                          onPointerDown={(e) => handlePointerDownPlaced(e, app)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!dragStartRef.current.moved) {
                              onToggleAppliance(currentRoom.id, app.id);
                            }
                          }}
                          style={{ outline: 'none' }}
                          title={`${displayName} (${isOn ? `${app.power_w || 100}W ON` : 'OFF'}) • Click to toggle, Drag to move`}
                        >
                          {/* Compact Rounded-Square Symbol Box */}
                          <rect
                            x="0"
                            y="0"
                            width="42"
                            height="42"
                            rx="11"
                            fill={isOn ? style.svgFill : '#0b1938'}
                            stroke={isOn ? style.svgStroke : '#06b6d4'}
                            strokeWidth={isOn ? '2.2' : '1.8'}
                            className="transition-colors drop-shadow-lg"
                          />

                          {/* Centered Device Symbol */}
                          <g transform="translate(11, 11)">
                            {app.type === 'fan' ? (
                              <FanSymbol
                                size={20}
                                className={isOn ? style.svgIconColor : 'text-cyan-300'}
                                spinning={isOn}
                              />
                            ) : (
                              <IconComponent size={20} className={isOn ? style.svgIconColor : 'text-cyan-300'} />
                            )}
                          </g>

                          {/* Hover-only Return to Available Devices Button */}
                          <g
                            transform="translate(39, 3)"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveAppliance(currentRoom.id, app.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            title="Return to Available Devices"
                          >
                            <circle
                              cx="0"
                              cy="0"
                              r="7"
                              fill="#0f1f42"
                              stroke="#38bdf8"
                              strokeWidth="1"
                            />
                            <text
                              x="0"
                              y="3"
                              textAnchor="middle"
                              fill="#e2e8f0"
                              fontSize="8.5"
                              fontWeight="800"
                            >
                              ×
                            </text>
                          </g>

                          {/* Compact Symbol Name Label (e.g. L1) */}
                          <text
                            x="21"
                            y="55"
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="10"
                            fontWeight="800"
                            letterSpacing="0.3"
                          >
                            {displayName}
                          </text>
                        </g>
                      );
                    })}
                </g>
              </svg>
            </div>

            {/* Bottom Floating Hint Bar */}
            <div className="p-3 bg-[#081229] border-t border-[#16254a] flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>
                  Tip: Drag any device symbol from Available Devices into the room, then click it to turn it ON/OFF!
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  FastAPI Sync Active
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================
             CAMPUS FLOOR OVERVIEW
             ======================================================== */
          <div
            className={`relative flex-1 min-h-0 overflow-hidden ${
              isLightTheme ? 'blueprint-grid-light' : 'blueprint-grid'
            } flex items-center justify-center p-4 sm:p-6 select-none ${
              isDraggingOverOverview ? 'bg-[#071738]/90 ring-4 ring-cyan-500/50' : ''
            }`}
            onDragOver={handleOverviewDragOver}
            onDragLeave={handleOverviewDragLeave}
            onDrop={handleOverviewDrop}
          >
            {isDraggingOverOverview && (
              <div className="absolute top-6 z-40 px-6 py-2.5 rounded-2xl bg-cyan-600 text-white font-extrabold text-sm shadow-2xl flex items-center gap-2 animate-bounce border-2 border-white">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Drop here to deploy device into its room &amp; turn ON!</span>
              </div>
            )}
            <svg
              ref={overviewSvgRef}
              viewBox={`0 0 ${width} ${height}`}
              className="w-full max-w-7xl max-h-full h-auto drop-shadow-xl"
              style={{ outline: 'none' }}
            >
            {/* Outer Campus Boundary */}
            <rect
              x="16"
              y="16"
              width={width - 32}
              height={height - 32}
              fill="#091226"
              stroke="#1b2f5c"
              strokeWidth="3.5"
              rx="16"
            />
            <rect
              x="22"
              y="22"
              width={width - 44}
              height={height - 44}
              fill="none"
              stroke="#121f3d"
              strokeWidth="1.5"
              rx="12"
            />

            {/* Floor rooms */}
            {zones.map((zone) => {
              const isZoneSelected = selectedZone?.id === zone.id;
              const apps = withSequentialDeviceNames(zone.appliances || []);
              const totalApps = apps.length;
              const rowOffset = overviewRoomOffsets.get(zone.id) || { x: 0, y: 0 };

              // Responsive pod calculation: Strictly contain all device pods inside the room box
              // zone.w = 340, zone.h = 160
              let podW = 90;
              let podH = 64;
              let gap = 10;
              let isGrid = false;
              let row0Count = totalApps;
              let row1Count = 0;

              if (totalApps <= 3) {
                podW = 90;
                podH = 64;
                gap = 10;
                isGrid = false;
                row0Count = totalApps;
              } else if (totalApps === 4) {
                // 4 pods in a single sleek row: 4 * 68 + 3 * 8 = 296px (22px margin on left & right)
                podW = 68;
                podH = 64;
                gap = 8;
                isGrid = false;
                row0Count = 4;
              } else {
                // 5 or more pods: balanced 2-row layout with zero overlap against telemetry footer
                isGrid = true;
                row0Count = Math.ceil(totalApps / 2);
                row1Count = totalApps - row0Count;
                podW = row0Count <= 3 ? 90 : 68;
                gap = row0Count <= 3 ? 10 : 8;
                podH = 38;
              }

              const totalRow0W = row0Count * podW + (row0Count > 1 ? (row0Count - 1) * gap : 0);
              const startRow0X = zone.x + Math.max(12, (zone.w - totalRow0W) / 2);

              const totalRow1W = row1Count * podW + (row1Count > 1 ? (row1Count - 1) * gap : 0);
              const startRow1X = zone.x + Math.max(12, (zone.w - totalRow1W) / 2);

              return (
                <g
                  key={zone.id}
                  transform={`translate(${rowOffset.x} ${rowOffset.y})`}
                  style={{ outline: 'none' }}
                >
                  {/* Strict Room Box ClipPath: Physically prevents any pod from crossing the room wall */}
                  <defs>
                    <clipPath id={`room-box-clip-${zone.id}`}>
                      <rect
                        x={zone.x + 2}
                        y={zone.y + 2}
                        width={zone.w - 4}
                        height={zone.h - 4}
                        rx="12"
                      />
                    </clipPath>
                  </defs>

                  {/* Room Container Rect */}
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.w}
                    height={zone.h}
                    rx="14"
                    fill={isZoneSelected ? '#0f1f45' : '#0c1630'}
                    stroke={isZoneSelected ? '#3b82f6' : '#1d3161'}
                    strokeWidth={isZoneSelected ? '2.5' : '1.5'}
                    onClick={() => onSelectZone(zone)}
                    className="cursor-pointer transition-colors"
                    style={{ outline: 'none' }}
                  />

                  {/* Room Header Strip */}
                  <rect
                    x={zone.x + 8}
                    y={zone.y + 8}
                    width={zone.w - 16}
                    height="28"
                    rx="8"
                    fill={isZoneSelected ? '#162b5c' : '#111d3c'}
                    onClick={() => onSelectZone(zone)}
                    className="cursor-pointer hover:fill-[#172c60] transition-colors"
                    style={{ outline: 'none' }}
                  />
                  <text
                    x={zone.x + 18}
                    y={zone.y + 26}
                    fill="#ffffff"
                    fontSize="13"
                    fontWeight="700"
                    onClick={() => openRoomMap(zone)}
                    className="cursor-pointer hover:underline"
                    title={`Click to open ${zone.name} 2D blueprint`}
                  >
                    {zone.name}
                  </text>

                  {/* Quick Room Power Controls in Header (Operate Room from Overview) */}
                  <g transform={`translate(${zone.x + zone.w - 156}, ${zone.y + 13.5})`}>
                    <g
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetAllAppliances(zone.id, true);
                        onSelectZone(zone);
                      }}
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                      title={`Turn ALL appliances in ${zone.name} ON`}
                    >
                      <rect x="0" y="0" width="31" height="16" rx="3" fill="#064e3b" stroke="#10b981" strokeWidth="0.8" />
                      <text x="15.5" y="11" textAnchor="middle" fill="#34d399" fontSize="6.8" fontWeight="800">
                        ALL ON
                      </text>
                    </g>
                    <g
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetAllAppliances(zone.id, false);
                        onSelectZone(zone);
                      }}
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                      title={`Turn ALL appliances in ${zone.name} OFF`}
                    >
                      <rect x="35" y="0" width="34" height="16" rx="3" fill="#141f38" stroke="#253a66" strokeWidth="0.8" />
                      <text x="52" y="11" textAnchor="middle" fill="#94a3b8" fontSize="6.8" fontWeight="800">
                        ALL OFF
                      </text>
                    </g>
                  </g>

                  <text
                    x={zone.x + zone.w - 18}
                    y={zone.y + 26}
                    fill="#93c5fd"
                    fontSize="11"
                    fontWeight="600"
                    textAnchor="end"
                    onClick={() => openRoomMap(zone)}
                    className="cursor-pointer hover:underline"
                    title={`Click to open ${zone.name} 2D blueprint`}
                  >
                    {zone.code} ↗
                  </text>

                  {/* Subtle Architectural Watermark for SCRC Room 6 in Floor Plan */}
                  {zone.id === 'z-scrc-6' && (
                    <g opacity="0.25" pointerEvents="none">
                      {/* Oval Desk Silhouette */}
                      <ellipse cx={zone.x + zone.w / 2} cy={zone.y + 80} rx="46" ry="24" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" />
                      {/* Left Wall Workstation Dev Pods */}
                      <rect x={zone.x + 12} y={zone.y + 42} width="16" height="72" rx="3" fill="#0d1b38" stroke="#2563eb" strokeWidth="0.8" />
                      {/* Right Wall Demo Counter */}
                      <rect x={zone.x + zone.w - 28} y={zone.y + 42} width="16" height="72" rx="3" fill="#0d1b38" stroke="#0284c7" strokeWidth="0.8" />
                      {/* Red LED Showcase Strip */}
                      <line x1={zone.x + zone.w - 28} y1={zone.y + 60} x2={zone.x + zone.w - 28} y2={zone.y + 95} stroke="#f43f5e" strokeWidth="1.5" />
                    </g>
                  )}

                  {/* Appliance Pods (Strictly clipped & positioned inside room box) */}
                  <g clipPath={`url(#room-box-clip-${zone.id})`}>
                    {apps.map((app, i) => {
                      const isOn = app.status;
                      const style = getApplianceStyle(app.type, isOn);
                      const IconComponent = getApplianceIcon(app.type);
                      const clipId = `clip-${zone.id}-${app.id}`;

                      let currentPodX = 0;
                      let currentPodY = 0;

                      if (!isGrid) {
                        currentPodX = startRow0X + i * (podW + gap);
                        currentPodY = zone.y + 46;
                      } else {
                        const inRow1 = i >= row0Count;
                        const colIdx = inRow1 ? (i - row0Count) : i;
                        currentPodX = (inRow1 ? startRow1X : startRow0X) + colIdx * (podW + gap);
                        currentPodY = inRow1 ? (zone.y + 86) : (zone.y + 42);
                      }

                      const label = formatName(app.name, podW <= 70 ? 7 : 9);

                      return (
                        <g
                          key={app.id}
                          transform={`translate(${currentPodX}, ${currentPodY})`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleAppliance(zone.id, app.id);
                            onSelectZone(zone);
                          }}
                          className="cursor-pointer transition-all hover:brightness-110"
                          style={{ outline: 'none' }}
                          title={isOn ? `Click to turn OFF ${app.name}` : `Click to turn ON ${app.name}`}
                        >
                          <defs>
                            <clipPath id={clipId}>
                              <rect x="0" y="0" width={podW - (podW <= 70 ? 10 : 14)} height="16" />
                            </clipPath>
                          </defs>

                          {/* Pod Base */}
                          <rect
                            x="0"
                            y="0"
                            width={podW}
                            height={podH}
                            rx="8"
                            fill={style.svgFill}
                            stroke={style.svgStroke}
                            strokeWidth={isOn ? '1.5' : '1'}
                            className="transition-colors"
                          />

                          {!isGrid ? (
                            /* Standard / 4-device single row layout (podH = 64) */
                            <>
                              {/* Status Tag */}
                              <rect
                                x={podW - (podW <= 70 ? 24 : 28)}
                                y={podW <= 70 ? 6 : 7}
                                width={podW <= 70 ? 20 : 24}
                                height={podW <= 70 ? 12 : 13}
                                rx="3"
                                fill={style.svgTagFill}
                                stroke={style.svgTagStroke}
                                strokeWidth="0.8"
                              />
                              <text
                                x={podW - (podW <= 70 ? 14 : 16)}
                                y={podW <= 70 ? 15 : 16.5}
                                textAnchor="middle"
                                fill={style.svgTagText}
                                fontSize={podW <= 70 ? "7.5" : "8.5"}
                                fontWeight="700"
                              >
                                {isOn ? 'ON' : 'OFF'}
                              </text>

                              {/* Icon Square */}
                              <rect
                                x={podW <= 70 ? 6 : 8}
                                y={podW <= 70 ? 6 : 7}
                                width={podW <= 70 ? 18 : 20}
                                height={podW <= 70 ? 18 : 20}
                                rx="4"
                                fill={style.svgIconBoxFill}
                                stroke={style.svgIconBoxStroke}
                                strokeWidth="0.8"
                              />
                              <g transform={`translate(${podW <= 70 ? 9 : 11}, ${podW <= 70 ? 9 : 10})`}>
                                {app.type === 'fan' ? (
                                  <FanSymbol
                                    size={podW <= 70 ? 12 : 14}
                                    className={style.svgIconColor}
                                    spinning={isOn}
                                  />
                                ) : (
                                  <IconComponent size={podW <= 70 ? 12 : 14} className={style.svgIconColor} />
                                )}
                              </g>

                              {/* Name */}
                              <g transform={`translate(${podW <= 70 ? 6 : 8}, ${isOn ? 32 : 36})`} clipPath={`url(#${clipId})`}>
                                <text x="0" y="11" fill="#ffffff" fontSize={podW <= 70 ? "10" : "11"} fontWeight="700">
                                  {label}
                                </text>
                              </g>

                              {/* Wattage / Status (Only when active) */}
                              {isOn && (
                                <text
                                  x={podW <= 70 ? 6 : 8}
                                  y="56"
                                  fill={style.svgReadingColor}
                                  fontSize={podW <= 70 ? "8" : "9"}
                                  fontWeight="600"
                                >
                                  {app.power_w || 100}W
                                </text>
                              )}
                            </>
                          ) : (
                            /* 2-row compact layout (podH = 38) */
                            <>
                              <rect
                                x="5"
                                y="9"
                                width="20"
                                height="20"
                                rx="4"
                                fill={style.svgIconBoxFill}
                                stroke={style.svgIconBoxStroke}
                                strokeWidth="0.8"
                              />
                              <g transform="translate(8, 12)">
                                {app.type === 'fan' ? (
                                  <FanSymbol size={14} className={style.svgIconColor} spinning={isOn} />
                                ) : (
                                  <IconComponent size={14} className={style.svgIconColor} />
                                )}
                              </g>
                              <rect
                                x={podW - 22}
                                y="4"
                                width="18"
                                height="11"
                                rx="3"
                                fill={style.svgTagFill}
                                stroke={style.svgTagStroke}
                                strokeWidth="0.8"
                              />
                              <text
                                x={podW - 13}
                                y="12.5"
                                textAnchor="middle"
                                fill={style.svgTagText}
                                fontSize="7"
                                fontWeight="700"
                              >
                                {isOn ? 'ON' : 'OFF'}
                              </text>
                              <g transform={`translate(30, ${isOn ? 7 : 12})`} clipPath={`url(#${clipId})`}>
                                <text x="0" y="10" fill="#ffffff" fontSize="9.5" fontWeight="700">
                                  {label}
                                </text>
                              </g>
                              {isOn && (
                                <text
                                  x="30"
                                  y="29"
                                  fill={style.svgReadingColor}
                                  fontSize="8"
                                  fontWeight="600"
                                >
                                  {app.power_w || 100}W
                                </text>
                              )}
                            </>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* Telemetry Footer */}
                  {showReadings && (
                    <g transform={`translate(${zone.x + 16}, ${zone.y + zone.h - 12})`}>
                      <text fill="#94a3b8" fontSize="10" fontWeight="500">
                        🌡️ {formatTemp(zone.temperature_c, tempUnit)} &nbsp;•&nbsp; 👥 {zone.occupancy} People &nbsp;•&nbsp; 🍃 {zone.co2_ppm}ppm
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* DYNAMIC ROOM APPLIANCE CONTROL DOCK (Right Side in Overview) */}
          {selectedZone && (
            <div className="absolute top-4 right-4 z-30 w-88 sm:w-96 max-h-[calc(100%-2rem)] flex flex-col bg-[#0c1836]/98 backdrop-blur-md border border-[#1e3466] rounded-2xl shadow-2xl p-5 select-none text-white">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-[#1b2f5c] pb-3.5 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0e224d] border border-blue-700/60 text-blue-400 flex items-center justify-center shadow-sm">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base leading-tight">
                      {selectedZone.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0e224d] text-blue-300 border border-blue-700/60">
                        {selectedZone.code}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onSelectZone(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  style={{ outline: 'none' }}
                >
                  ✕
                </button>
              </div>

              {/* Enter Room 2D Blueprint Button */}
              <button
                onClick={() => openRoomMap(selectedZone)}
                className="mt-3 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Open {selectedZone.name} 2D Blueprint Map</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* Environmental Conditions */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs my-3 shrink-0">
                <div className="p-2 rounded-xl bg-[#0f1d40] border border-[#1b2f5c]">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Temp</span>
                  <span className="font-bold text-white">{formatTemp(selectedZone.temperature_c, tempUnit)}</span>
                </div>
                <div className="p-2 rounded-xl bg-[#0f1d40] border border-[#1b2f5c]">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">People</span>
                  <span className="font-bold text-white">{selectedZone.occupancy}</span>
                </div>
                <div className="p-2 rounded-xl bg-[#0f1d40] border border-[#1b2f5c]">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">CO2</span>
                  <span className="font-bold text-white">{selectedZone.co2_ppm}</span>
                </div>
                <div className="p-2 rounded-xl bg-[#0f1d40] border border-[#1b2f5c]">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Humidity</span>
                  <span className="font-bold text-white">{selectedZone.humidity_pct}%</span>
                </div>
              </div>

              {/* Appliances Title & Controls */}
              <div className="flex items-center justify-between mb-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Room Appliances ({selectedZone.appliances?.length || 0})
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() => onSetAllAppliances(selectedZone.id, true)}
                    className="px-2.5 py-1 rounded-lg bg-[#063325] text-emerald-300 border border-[#0f6b4f] font-semibold hover:bg-[#084734] transition"
                    style={{ outline: 'none' }}
                  >
                    All ON
                  </button>
                  <button
                    onClick={() => onSetAllAppliances(selectedZone.id, false)}
                    className="px-2.5 py-1 rounded-lg bg-[#101c3d] text-slate-300 border border-[#1b2f5c] font-semibold hover:bg-[#152552] transition"
                    style={{ outline: 'none' }}
                  >
                    All OFF
                  </button>
                </div>
              </div>

              {/* Scrollable Appliances List */}
              <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
                {withSequentialDeviceNames(selectedZone.appliances || []).map((app) => {
                  const isOn = app.status;
                  const style = getApplianceStyle(app.type, isOn);
                  const IconComponent = getApplianceIcon(app.type);

                  return (
                    <div
                      key={app.id}
                      onClick={() => onToggleAppliance(selectedZone.id, app.id)}
                      className={`p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isOn
                          ? style.cardActive
                          : 'bg-[#0e1834] border-[#1a2c58] hover:border-[#223b75]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                            isOn
                              ? style.iconBoxActive
                              : 'bg-[#121e40] border-[#1e2f5c] text-slate-500'
                          }`}
                        >
                          {app.type === 'fan' ? (
                            <FanSymbol className={`w-4 h-4 ${isOn ? style.iconColor : ''}`} spinning={isOn} />
                          ) : (
                            <IconComponent className={`w-4 h-4 ${isOn ? style.iconColor : ''}`} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pr-1">
                          <div className="text-sm font-bold text-white leading-tight truncate">
                            {getApplianceName(app.name)}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {isOn ? (
                              <span className={`font-medium ${style.readingColor}`}>
                                {app.power_w || 100} W • Active
                              </span>
                            ) : (
                              <span>{app.power_w || 100}W</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Slider Toggle + Delete Added Device */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleAppliance(selectedZone.id, app.id);
                          }}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                            isOn ? style.switchBg : 'bg-slate-700'
                          }`}
                          style={{ outline: 'none' }}
                        >
                          <span
                            className={`pointer-events-none block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              isOn ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        {app.id.startsWith('app-dev-') && onDeleteAppliance && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAppliance(selectedZone.id, app.id);
                            }}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-[#142652] transition"
                            title={`Delete ${getApplianceName(app.name)}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Status Pill */}
          <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0c1836]/90 backdrop-blur-md border border-[#1d3264] shadow-md text-[11px] text-slate-300 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Click or drag any device from Available Devices, or click ↗ to open 2D blueprint!</span>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

export default BuildingWorkspace2D;