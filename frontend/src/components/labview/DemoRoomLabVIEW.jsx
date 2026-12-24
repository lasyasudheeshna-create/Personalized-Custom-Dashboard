import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  Droplet,
  Leaf,
  Thermometer,
  Building2,
  ChevronDown,
  ChevronUp,
  Power,
  Info,
  CheckCircle2,
  Clock,
  Check,
  Calendar,
  Trash2,
  RotateCcw,
  RotateCw,
  Plus,
  X,
  Upload,
  Pencil,
} from 'lucide-react';
import demoRoomService from '../../services/demoRoomService';
import buildingService from '../../services/buildingService';

/**
 * Realistic illustrated 3D-style Light Bulb graphic matching the Demo Room reference UI.
 */
function RealisticBulbGraphic({ on = false, className = 'w-11 h-14', width, height }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="bulb-glow-grad" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </radialGradient>
        <radialGradient id="bulb-off-grad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>
      {on && (
        <circle cx="32" cy="30" r="28" fill="#fde047" opacity="0.28" />
      )}
      <path
        d="M21 50 C20 42 12 38 12 26 C12 14.95 20.95 6 32 6 C43.05 6 52 14.95 52 26 C52 38 44 42 43 50 Z"
        fill={on ? 'url(#bulb-glow-grad)' : 'url(#bulb-off-grad)'}
        stroke={on ? '#ca8a04' : '#94a3b8'}
        strokeWidth="1.8"
      />
      {/* Subtle glass highlight */}
      <path
        d="M20 22 C20 15.5 25 11.5 31 11.5"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity={on ? '0.75' : '0.85'}
      />
      {/* Filament */}
      <path
        d="M26 49 L26 35 L29 31 L32 35 L35 31 L38 35 L38 49"
        stroke={on ? '#b45309' : '#94a3b8'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Screw Base */}
      <rect x="22" y="50" width="20" height="5" rx="2" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />
      <rect x="22.5" y="55" width="19" height="4.5" rx="2" fill="#64748b" />
      <rect x="23.5" y="59.5" width="17" height="4" rx="2" fill="#475569" />
      <path d="M26 63.5 Q32 69 38 63.5 Z" fill="#334155" />
    </svg>
  );
}

/**
 * Top-down 4-blade ceiling fan illustration matching the Demo Room floor plan & dock.
 */
function TopDownFanGraphic({ on = false, className = 'w-11 h-11', width, height }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g
        className={on ? 'animate-spin' : undefined}
        style={
          on
            ? {
                transformBox: 'fill-box',
                transformOrigin: 'center',
                animationDuration: '1.0s',
              }
            : undefined
        }
      >
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 32 32)`}>
            <path
              d="M29.5 25 L27 9 C26.8 6.5 29 5 32 5 C35 5 37.2 6.5 37 9 L34.5 25 Z"
              fill={on ? '#dbeafe' : '#cbd5e1'}
              stroke="#334155"
              strokeWidth="1.8"
            />
          </g>
        ))}
      </g>
      <circle cx="32" cy="32" r="7.5" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
      <circle cx="32" cy="32" r="3" fill={on ? '#0ea5e9' : '#64748b'} />
    </svg>
  );
}

/**
 * Clean wall-mounted split AC illustration matching the Demo Room floor plan & dock.
 */
function SplitAcGraphic({ on = false, className = 'w-12 h-9', width, height }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 84 44"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="4"
        y="4"
        width="76"
        height="26"
        rx="5"
        fill={on ? '#f0f9ff' : '#f8fafc'}
        stroke={on ? '#0284c7' : '#94a3b8'}
        strokeWidth="2"
      />
      <line x1="6" y1="11" x2="78" y2="11" stroke="#cbd5e1" strokeWidth="1.2" />
      <rect x="12" y="21" width="52" height="5" rx="2" fill={on ? '#bae6fd' : '#e2e8f0'} stroke="#94a3b8" strokeWidth="1" />
      <circle cx="71" cy="18" r="2.2" fill={on ? '#10b981' : '#94a3b8'} />
      {on && (
        <g stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" opacity="0.85">
          <path d="M24 33 Q22 37 24 41" />
          <path d="M38 33 Q36 37 38 41" />
          <path d="M52 33 Q50 37 52 41" />
        </g>
      )}
    </svg>
  );
}

/**
 * Smart Sliding Window illustration: slides open with fresh breeze lines when active.
 */
function SmartWindowGraphic({ on = false, className = 'w-12 h-8', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 72 36" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="6" width="64" height="18" rx="3" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
      <rect x="8" y="9" width="27" height="12" rx="1.5" fill="#bae6fd" stroke="#475569" strokeWidth="1.2" />
      <rect
        x={on ? 22 : 37}
        y="9"
        width="27"
        height="12"
        rx="1.5"
        fill={on ? '#7dd3fc' : '#e0f2fe'}
        stroke="#0284c7"
        strokeWidth="1.2"
      />
      {on && (
        <g stroke="#10b981" strokeWidth="1.8" strokeLinecap="round">
          <path d="M46 27 Q52 29 58 27" />
          <path d="M42 32 Q50 34 56 32" />
        </g>
      )}
    </svg>
  );
}

/**
 * Smart Door / Lock illustration: displays swing & unlock LED when open.
 */
function SmartDoorGraphic({ on = false, className = 'w-10 h-10', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 56 56" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="6" width="32" height="44" rx="3" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
      <rect x="16" y="10" width="24" height="36" rx="2" fill={on ? '#fde68a' : '#d97706'} fillOpacity="0.45" stroke="#92400e" strokeWidth="1.2" />
      <circle cx="35" cy="28" r="2.8" fill={on ? '#10b981' : '#ef4444'} />
      <path d="M12 46 Q32 46 38 30" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" fill="none" />
    </svg>
  );
}

/**
 * Smart TV / Display illustration.
 */
function SmartTvGraphic({ on = false, className = 'w-12 h-8', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 72 42" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="5" width="60" height="28" rx="3.5" fill={on ? '#0ea5e9' : '#1e293b'} stroke="#334155" strokeWidth="2" />
      {on && <rect x="10" y="9" width="52" height="20" rx="1.5" fill="#bae6fd" opacity="0.55" />}
      <path d="M30 33 L42 33 L45 38 L27 38 Z" fill="#475569" />
    </svg>
  );
}

/**
 * Motorized Curtain / Blinds illustration.
 */
function SmartCurtainGraphic({ on = false, className = 'w-11 h-8', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 64 38" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="4" y1="6" x2="60" y2="6" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="7" y="8" width={on ? 12 : 24} height="24" rx="2" fill="#818cf8" stroke="#4338ca" strokeWidth="1.4" />
      <rect x={on ? 45 : 33} y="8" width={on ? 12 : 24} height="24" rx="2" fill="#818cf8" stroke="#4338ca" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Smart Plug / Power Socket illustration.
 */
function SmartPlugGraphic({ on = false, className = 'w-10 h-10', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="32" height="32" rx="8" fill="#f8fafc" stroke={on ? '#10b981' : '#64748b'} strokeWidth="2" />
      <circle cx="24" cy="24" r="9.5" fill={on ? '#dcfce7' : '#e2e8f0'} stroke={on ? '#16a34a' : '#94a3b8'} strokeWidth="1.5" />
      <circle cx="20.5" cy="23" r="1.8" fill="#334155" />
      <circle cx="27.5" cy="23" r="1.8" fill="#334155" />
      <circle cx="24" cy="28" r="1.5" fill={on ? '#16a34a' : '#64748b'} />
    </svg>
  );
}

/**
 * Smart Environmental Sensor node illustration.
 */
function SmartSensorGraphic({ on = false, className = 'w-10 h-10', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="15" fill={on ? '#ecfdf5' : '#f1f5f9'} stroke={on ? '#10b981' : '#64748b'} strokeWidth="2" />
      <circle cx="24" cy="24" r="6" fill={on ? '#10b981' : '#94a3b8'} />
      {on && (
        <circle cx="24" cy="24" r="11" stroke="#34d399" strokeWidth="1.4" strokeDasharray="3 2" />
      )}
    </svg>
  );
}

/**
 * Generic Custom Typed Smart Device illustration for any user-typed device (e.g. Projector, Camera, Heater).
 */
function CustomApplianceGraphic({ on = false, badgeText = 'DV', className = 'w-10 h-10', width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 52 52" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect
        x="7"
        y="9"
        width="38"
        height="34"
        rx="9"
        fill={on ? '#eff6ff' : '#f8fafc'}
        stroke={on ? '#2563eb' : '#64748b'}
        strokeWidth="2"
      />
      <circle cx="37" cy="17" r="2.8" fill={on ? '#10b981' : '#94a3b8'} />
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fill={on ? '#1d4ed8' : '#334155'}
        fontSize="13"
        fontWeight="800"
      >
        {badgeText.slice(0, 3).toUpperCase()}
      </text>
    </svg>
  );
}

const DEVICE_CATALOG = [
  { type: 'light', label: 'Light', plural: 'Lights', defaultPower: 100, isOpening: false },
  { type: 'fan', label: 'Fan', plural: 'Fans', defaultPower: 75, isOpening: false },
  { type: 'ac', label: 'AC', plural: 'AC Units', defaultPower: 1500, isOpening: false },
  { type: 'window', label: 'Window', plural: 'Windows', defaultPower: 0, isOpening: true },
  { type: 'door', label: 'Door', plural: 'Doors', defaultPower: 15, isOpening: true },
  { type: 'tv', label: 'Smart TV', plural: 'Smart TVs', defaultPower: 140, isOpening: false },
  { type: 'curtain', label: 'Curtain', plural: 'Curtains', defaultPower: 45, isOpening: true },
  { type: 'plug', label: 'Smart Plug', plural: 'Smart Plugs', defaultPower: 120, isOpening: false },
  { type: 'sensor', label: 'Sensor', plural: 'Sensors', defaultPower: 5, isOpening: false },
];

const QUICK_DEVICE_SUGGESTIONS = [
  { label: 'Window', defaultPower: 0 },
  { label: 'Door', defaultPower: 15 },
  { label: 'Smart TV', defaultPower: 140 },
  { label: 'Curtain', defaultPower: 45 },
  { label: 'Smart Plug', defaultPower: 120 },
  { label: 'Sensor', defaultPower: 5 },
  { label: 'Projector', defaultPower: 280 },
  { label: 'Camera', defaultPower: 18 },
  { label: 'Heater', defaultPower: 1200 },
  { label: 'Light', defaultPower: 100 },
  { label: 'Fan', defaultPower: 75 },
  { label: 'AC', defaultPower: 1500 },
];

function resolveVisualType(type = '') {
  const t = String(type).toLowerCase();
  if (t === 'light' || t.includes('light') || t.includes('bulb') || t.includes('lamp')) return 'light';
  if (t === 'fan' || t.includes('fan') || t.includes('exhaust')) return 'fan';
  if (t === 'ac' || t === 'hvac' || t.includes('cooler')) return 'ac';
  if (t.includes('window')) return 'window';
  if (t.includes('door') || t.includes('lock')) return 'door';
  if (t === 'tv' || t.includes('tv') || t.includes('display') || t.includes('monitor') || t.includes('projector')) return 'tv';
  if (t.includes('curtain') || t.includes('blind')) return 'curtain';
  if (t.includes('plug') || t.includes('socket') || t.includes('outlet')) return 'plug';
  if (t.includes('sensor')) return 'sensor';
  return 'custom';
}

function getCatalogMeta(type, customLabel = null) {
  const preset = DEVICE_CATALOG.find((item) => item.type === type);
  if (preset) return preset;
  const cleanLabel = (customLabel || String(type || 'Device').replace(/-/g, ' '))
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const plural = cleanLabel.endsWith('s') ? cleanLabel : `${cleanLabel}s`;
  const lower = cleanLabel.toLowerCase();
  const isOpening = lower.includes('window') || lower.includes('door') || lower.includes('curtain');
  return {
    type,
    label: cleanLabel,
    plural,
    defaultPower: 50,
    isOpening,
  };
}

function getBadgeInitials(type = '', label = '') {
  const words = String(label || type).trim().split(/[^a-zA-Z0-9]+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return 'DV';
}

function renderDeviceGraphic(type, isOn, { className, width, height, label } = {}) {
  const visual = resolveVisualType(type);
  switch (visual) {
    case 'light':
      return <RealisticBulbGraphic on={isOn} className={className} width={width} height={height} />;
    case 'fan':
      return <TopDownFanGraphic on={isOn} className={className} width={width} height={height} />;
    case 'ac':
      return <SplitAcGraphic on={isOn} className={className} width={width} height={height} />;
    case 'window':
      return <SmartWindowGraphic on={isOn} className={className} width={width} height={height} />;
    case 'door':
      return <SmartDoorGraphic on={isOn} className={className} width={width} height={height} />;
    case 'tv':
      return <SmartTvGraphic on={isOn} className={className} width={width} height={height} />;
    case 'curtain':
      return <SmartCurtainGraphic on={isOn} className={className} width={width} height={height} />;
    case 'plug':
      return <SmartPlugGraphic on={isOn} className={className} width={width} height={height} />;
    case 'sensor':
      return <SmartSensorGraphic on={isOn} className={className} width={width} height={height} />;
    default:
      return (
        <CustomApplianceGraphic
          on={isOn}
          badgeText={getBadgeInitials(type, label)}
          className={className}
          width={width}
          height={height}
        />
      );
  }
}

const DEFAULT_DEMO_APPLIANCES = [
  { id: 'app-demo-light-1', device_code: 'LD-001', name: 'Light 1', type: 'light', status: true, power_w: 100, in_room: true, x: 185, y: 185 },
  { id: 'app-demo-light-2', device_code: 'LD-002', name: 'Light 2', type: 'light', status: false, power_w: 100, in_room: true, x: 445, y: 185 },
  { id: 'app-demo-fan-1', device_code: 'FN-001', name: 'Fan 1', type: 'fan', status: false, power_w: 75, in_room: true, x: 335, y: 195 },
  { id: 'app-demo-ac-1', device_code: 'AC-001', name: 'AC 1', type: 'ac', status: false, power_w: 1500, in_room: true, x: 505, y: 58 },
];

const DEFAULT_DEMO_LAYOUTS = [
  { id: 'default', name: 'Demo Room', is_custom: false, image_url: null },
];

const DEFAULT_3D_ROTATION = { pitch: 38, yaw: -16, zoom: 0.86 };

const SCRC3_DEMO_LIGHT1_HW = {
  id: '6aa12de34a0effb37c81c0f0',
  ud_id: '6aa12de34a0effb37c81c0ec',
  switch_no: 1,
};

const SCRC3_DEMO_LIGHT2_HW = {
  id: '6aa12de34a0effb37c81c0f4',
  ud_id: '6aa12de34a0effb37c81c0ec',
  switch_no: 2,
};

const SCRC3_DEMO_FAN1_HW = {
  id: '6aa12de34a0effb37c81c110',
  ud_id: '6aa12de34a0effb37c81c0ec',
  switch_no: 9,
};

const SCRC3_DEMO_FAN2_HW = {
  id: '6aa12de34a0effb37c81c0f8',
  ud_id: '6aa12de34a0effb37c81c0ec',
  switch_no: 3,
};

const SCRC3_DEMO_LAYOUT_KEYS = new Set(['scrc room3', 'scrc room 3', 'layout-ac5e91f6']);

const SCRC3_DEMO_NAME_HARDWARE = {
  'light 1': SCRC3_DEMO_LIGHT1_HW,
  l1: SCRC3_DEMO_LIGHT1_HW,
  'light front': SCRC3_DEMO_LIGHT1_HW,
  'light 2': SCRC3_DEMO_LIGHT2_HW,
  l2: SCRC3_DEMO_LIGHT2_HW,
  'light back': SCRC3_DEMO_LIGHT2_HW,
  'fan 1': SCRC3_DEMO_FAN1_HW,
  f1: SCRC3_DEMO_FAN1_HW,
  'fan front': SCRC3_DEMO_FAN1_HW,
  'f1 (fan front)': SCRC3_DEMO_FAN1_HW,
  'fan 2': SCRC3_DEMO_FAN2_HW,
  f2: SCRC3_DEMO_FAN2_HW,
  'fan back': SCRC3_DEMO_FAN2_HW,
  'f2 (fan back)': SCRC3_DEMO_FAN2_HW,
};

const DEMO_LAYOUT_HARDWARE_FALLBACK = {
  'scrc room3:app-demo-light-1': SCRC3_DEMO_LIGHT1_HW,
  'scrc room 3:app-demo-light-1': SCRC3_DEMO_LIGHT1_HW,
  'layout-ac5e91f6:app-demo-light-1': SCRC3_DEMO_LIGHT1_HW,
  'scrc room3:app-demo-light-2': SCRC3_DEMO_LIGHT2_HW,
  'scrc room 3:app-demo-light-2': SCRC3_DEMO_LIGHT2_HW,
  'layout-ac5e91f6:app-demo-light-2': SCRC3_DEMO_LIGHT2_HW,
  'scrc room3:app-demo-fan-1': SCRC3_DEMO_FAN1_HW,
  'scrc room 3:app-demo-fan-1': SCRC3_DEMO_FAN1_HW,
  'layout-ac5e91f6:app-demo-fan-1': SCRC3_DEMO_FAN1_HW,
  'scrc room3:app-demo-fan-2': SCRC3_DEMO_FAN2_HW,
  'scrc room 3:app-demo-fan-2': SCRC3_DEMO_FAN2_HW,
  'layout-ac5e91f6:app-demo-fan-2': SCRC3_DEMO_FAN2_HW,
};

function getDemoAppHardware(app, layoutId = '', layoutName = '') {
  if (app?.hardware?.id && app?.hardware?.ud_id && app?.hardware?.switch_no !== undefined) {
    return app.hardware;
  }
  const lid = String(layoutId || '').trim().toLowerCase();
  const lname = String(layoutName || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const appId = String(app?.id || '').trim();
  const appName = String(app?.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return (
    DEMO_LAYOUT_HARDWARE_FALLBACK[`${lid}:${appId}`] ||
    DEMO_LAYOUT_HARDWARE_FALLBACK[`${lname}:${appId}`] ||
    (SCRC3_DEMO_LAYOUT_KEYS.has(lid) || SCRC3_DEMO_LAYOUT_KEYS.has(lname)
      ? SCRC3_DEMO_NAME_HARDWARE[appName] || null
      : null)
  );
}

function clientToSvgCoords(svgEl, clientX, clientY, viewHeight = 350) {
  const maxY = Math.max(240, viewHeight - 40);
  if (!svgEl) return { x: 340, y: 195 };
  try {
    const ctm = svgEl.getScreenCTM();
    if (ctm) {
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      if (Number.isFinite(transformed.x) && Number.isFinite(transformed.y)) {
        return {
          x: Math.max(60, Math.min(580, transformed.x)),
          y: Math.max(48, Math.min(maxY, transformed.y)),
        };
      }
    }
  } catch {
    // Fall back to bounding box below
  }
  const rect = svgEl.getBoundingClientRect();
  return {
    x: Math.max(60, Math.min(580, ((clientX - rect.left) * 640) / rect.width)),
    y: Math.max(48, Math.min(maxY, ((clientY - rect.top) * viewHeight) / rect.height)),
  };
}

/**
 * Automatically trims bright outer whitespace and thin exterior dimension lines
 * down to thick dark architectural room walls when present in PNG/JPG/WebP plans.
 */
async function autoCropRoomLayoutFile(file) {
  if (!file || file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    return file;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h || w < 120 || h < 120) return file;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);

    const isBright = (px) => data[px] > 225 && data[px + 1] > 225 && data[px + 2] > 225;
    let edgeTotal = 0;
    let edgeBright = 0;
    for (let x = 0; x < w; x += 6) {
      edgeTotal += 2;
      if (isBright(x * 4)) edgeBright++;
      if (isBright(((h - 1) * w + x) * 4)) edgeBright++;
    }
    for (let y = 0; y < h; y += 6) {
      edgeTotal += 2;
      if (isBright(y * w * 4)) edgeBright++;
      if (isBright((y * w + (w - 1)) * 4)) edgeBright++;
    }
    if (edgeBright < edgeTotal * 0.65) return file;

    const findBands = (count, isLineDarkFn, minThick = 4) => {
      const bands = [];
      let start = -1;
      for (let i = 0; i < count; i++) {
        const dark = isLineDarkFn(i);
        if (dark && start === -1) start = i;
        else if (!dark && start !== -1) {
          if (i - start >= minThick) bands.push([start, i - 1]);
          start = -1;
        }
      }
      if (start !== -1 && count - start >= minThick) bands.push([start, count - 1]);
      return bands;
    };

    const x0 = Math.floor(w * 0.2);
    const x1 = Math.floor(w * 0.8);
    const hNeed = Math.floor(((x1 - x0) / 6) * 0.5);
    const rowBands = findBands(h, (y) => {
      let dark = 0;
      const base = y * w;
      for (let x = x0; x < x1; x += 6) {
        const idx = (base + x) * 4;
        if (data[idx] + data[idx + 1] + data[idx + 2] < 380) dark++;
      }
      return dark >= hNeed;
    });

    const y0 = Math.floor(h * 0.2);
    const y1 = Math.floor(h * 0.8);
    const vNeed = Math.floor(((y1 - y0) / 6) * 0.5);
    const colBands = findBands(w, (x) => {
      let dark = 0;
      for (let y = y0; y < y1; y += 6) {
        const idx = (y * w + x) * 4;
        if (data[idx] + data[idx + 1] + data[idx + 2] < 380) dark++;
      }
      return dark >= vNeed;
    });

    const topWall = rowBands.find((b) => b[0] < h * 0.35)?.[0];
    const botWall = [...rowBands].reverse().find((b) => b[1] > h * 0.65)?.[1];
    const leftWall = colBands.find((b) => b[0] < w * 0.35)?.[0];
    const rightWall = [...colBands].reverse().find((b) => b[1] > w * 0.65)?.[1];

    if (
      topWall == null ||
      botWall == null ||
      leftWall == null ||
      rightWall == null ||
      rightWall - leftWall < w * 0.45 ||
      botWall - topWall < h * 0.45
    ) {
      return file;
    }

    if (leftWall < 8 && topWall < 8 && w - 1 - rightWall < 8 && h - 1 - botWall < 8) {
      return file;
    }

    // Step cleanly inward past any residual bright border pixels on the outer edge
    const isRowBright = (y) => {
      let bright = 0;
      let tot = 0;
      for (let x = 10; x < w - 10; x += 6) {
        tot++;
        const i = (y * w + x) * 4;
        if (data[i] + data[i + 1] + data[i + 2] > 480) bright++;
      }
      return tot > 0 && bright > tot * 0.2;
    };
    const isColBright = (x) => {
      let bright = 0;
      let tot = 0;
      for (let y = 10; y < h - 10; y += 6) {
        tot++;
        const i = (y * w + x) * 4;
        if (data[i] + data[i + 1] + data[i + 2] > 480) bright++;
      }
      return tot > 0 && bright > tot * 0.2;
    };

    let cropX = leftWall;
    let cropY = topWall;
    let cropR = rightWall;
    let cropB = botWall;
    while (cropX < w - 20 && cropX - leftWall < 12 && isColBright(cropX)) cropX++;
    while (cropR > 20 && rightWall - cropR < 12 && isColBright(cropR)) cropR--;
    while (cropY < h - 20 && cropY - topWall < 12 && isRowBright(cropY)) cropY++;
    while (cropB > 20 && botWall - cropB < 12 && isRowBright(cropB)) cropB--;

    const cropW = cropR - cropX + 1;
    const cropH = cropB - cropY + 1;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = cropW;
    outCanvas.height = cropH;
    const outCtx = outCanvas.getContext('2d');
    outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    const outMime = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, outMime, 0.95));
    if (!blob) return file;
    return new File([blob], file.name, { type: outMime });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function DemoRoomLabVIEW({ theme = 'light' }) {
  const isDark = theme === 'dark';
  const [viewDim, setViewDim] = useState('2d'); // '2d' | '3d'
  const [rotation3D, setRotation3D] = useState(DEFAULT_3D_ROTATION);
  const [isRotating3D, setIsRotating3D] = useState(false);
  const [layouts, setLayouts] = useState(DEFAULT_DEMO_LAYOUTS);
  const [activeLayoutId, setActiveLayoutId] = useState('default');
  const [activeLayoutName, setActiveLayoutName] = useState('Demo Room');
  const [activeLayoutImage, setActiveLayoutImage] = useState(null);
  const [isLayoutDropdownOpen, setIsLayoutDropdownOpen] = useState(false);
  const [editingLayoutId, setEditingLayoutId] = useState(null);
  const [editingLayoutName, setEditingLayoutName] = useState('');
  const [isLayoutModalOpen, setIsLayoutModalOpen] = useState(false);
  const [uploadLayoutFile, setUploadLayoutFile] = useState(null);
  const [uploadLayoutPreview, setUploadLayoutPreview] = useState('');
  const [uploadLayoutName, setUploadLayoutName] = useState('');
  const [uploadIncludeStarter, setUploadIncludeStarter] = useState(true);
  const [uploadLayoutError, setUploadLayoutError] = useState('');
  const [isUploadingLayout, setIsUploadingLayout] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newDeviceType, setNewDeviceType] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDevicePower, setNewDevicePower] = useState('50');
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [appliances, setAppliances] = useState(DEFAULT_DEMO_APPLIANCES);
  const [metrics, setMetrics] = useState({
    energyKwh: 12.5,
    waterL: 245,
    co2Ppm: 612,
    tempC: 24,
    humidityPct: 62,
  });
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [isBackendConnected, setIsBackendConnected] = useState(true);
  const [movingId, setMovingId] = useState(null);

  const floorSvgRef = useRef(null);
  const layoutDropdownRef = useRef(null);
  const layoutFileInputRef = useRef(null);
  const dragMoveRef = useRef({ x: 0, y: 0, moved: false });
  const rotateDragRef = useRef({ active: false, startX: 0, startY: 0, startPitch: 38, startYaw: -16 });
  const lastMutationAtRef = useRef(0);

  const applyServerSnapshot = useCallback((data) => {
    if (!data) return;
    if (Array.isArray(data.appliances)) {
      setAppliances(data.appliances);
    }
    if (data.layout_preset === '2d' || data.layout_preset === '3d') {
      setViewDim(data.layout_preset);
    }
    if (Array.isArray(data.layouts) && data.layouts.length > 0) {
      setLayouts(data.layouts);
    }
    if (data.active_layout_id) {
      setActiveLayoutId(data.active_layout_id);
    }
    if (data.active_layout_name) {
      setActiveLayoutName(data.active_layout_name);
    }
    if ('active_layout_image' in data) {
      setActiveLayoutImage(data.active_layout_image || null);
    }
    setMetrics({
      energyKwh: Number(data.energy_kwh ?? 12.5),
      waterL: Number(data.water_l ?? 245),
      co2Ppm: Number(data.co2_ppm ?? 612),
      tempC: Math.round(Number(data.temperature_c ?? 24)),
      humidityPct: Number(data.humidity_pct ?? 62),
    });
    setLastUpdated(new Date());
  }, []);

  const syncFromServer = useCallback(async () => {
    try {
      const data = await demoRoomService.getStatus();
      applyServerSnapshot(data);
      setIsBackendConnected(true);
    } catch {
      setIsBackendConnected(false);
    }
  }, [applyServerSnapshot]);

  useEffect(() => {
    syncFromServer();
    const timer = setInterval(() => {
      if (Date.now() - lastMutationAtRef.current < 1200) return;
      syncFromServer();
    }, 2500);
    return () => clearInterval(timer);
  }, [syncFromServer]);

  useEffect(() => {
    if (!isLayoutDropdownOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (layoutDropdownRef.current && !layoutDropdownRef.current.contains(event.target)) {
        setIsLayoutDropdownOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [isLayoutDropdownOpen]);

  useEffect(() => {
    return () => {
      if (uploadLayoutPreview) URL.revokeObjectURL(uploadLayoutPreview);
    };
  }, [uploadLayoutPreview]);

  const activeLayoutImageUrl = useMemo(
    () => demoRoomService.getLayoutImageUrl(activeLayoutImage),
    [activeLayoutImage]
  );

  const [customViewHeight, setCustomViewHeight] = useState(393);
  useEffect(() => {
    if (!activeLayoutImageUrl) {
      setCustomViewHeight(350);
      return undefined;
    }
    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (cancelled) return;
      const nw = probe.naturalWidth || 640;
      const nh = probe.naturalHeight || 393;
      setCustomViewHeight(Math.max(260, Math.min(520, Math.round((640 * nh) / nw))));
    };
    probe.src = activeLayoutImageUrl;
    return () => {
      cancelled = true;
    };
  }, [activeLayoutImageUrl]);
  const canvasViewHeight = activeLayoutImageUrl ? customViewHeight : 350;

  const handleOpenLayoutModal = () => {
    setIsLayoutDropdownOpen(false);
    setUploadLayoutFile(null);
    if (uploadLayoutPreview) URL.revokeObjectURL(uploadLayoutPreview);
    setUploadLayoutPreview('');
    setUploadLayoutName('');
    setUploadIncludeStarter(true);
    setUploadLayoutError('');
    setIsLayoutModalOpen(true);
  };

  const handlePickLayoutFile = async (rawFile) => {
    if (!rawFile) return;
    if (rawFile.size > 10 * 1024 * 1024) {
      setUploadLayoutError('Please choose an image file smaller than 10 MB.');
      return;
    }
    const ext = rawFile.name.split('.').pop()?.toLowerCase() || '';
    const allowedExt = ['png', 'jpg', 'jpeg', 'webp', 'svg'];
    if (!rawFile.type.startsWith('image/') && !allowedExt.includes(ext)) {
      setUploadLayoutError('Please choose a PNG, JPG, WebP, or SVG layout image file.');
      return;
    }
    setUploadLayoutError('');
    const processedFile = await autoCropRoomLayoutFile(rawFile);
    setUploadLayoutPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(processedFile);
    });
    setUploadLayoutFile(processedFile);
    if (!uploadLayoutName.trim()) {
      const stem = rawFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      if (stem) {
        setUploadLayoutName(stem.replace(/\b\w/g, (c) => c.toUpperCase()));
      }
    }
  };

  const handleSubmitUploadLayout = async (e) => {
    e.preventDefault();
    if (!uploadLayoutFile) {
      setUploadLayoutError('Please choose a layout file first.');
      return;
    }
    setIsUploadingLayout(true);
    setUploadLayoutError('');
    lastMutationAtRef.current = Date.now();
    try {
      const updated = await demoRoomService.uploadLayout(
        uploadLayoutFile,
        uploadLayoutName.trim(),
        uploadIncludeStarter
      );
      applyServerSnapshot(updated);
      setIsLayoutModalOpen(false);
    } catch (err) {
      setUploadLayoutError(err?.message || 'Failed to upload layout file. Please try a PNG, JPG, WebP, or SVG image.');
    } finally {
      setIsUploadingLayout(false);
    }
  };

  const handleSelectLayout = async (layoutId) => {
    setIsLayoutDropdownOpen(false);
    if (layoutId === activeLayoutId) return;
    lastMutationAtRef.current = Date.now();
    try {
      const updated = await demoRoomService.selectLayout(layoutId);
      applyServerSnapshot(updated);
    } catch {
      // Keep current layout if request fails
    }
  };

  const handleDeleteCustomLayout = async (e, layoutId) => {
    e.stopPropagation();
    lastMutationAtRef.current = Date.now();
    try {
      const updated = await demoRoomService.deleteLayout(layoutId);
      applyServerSnapshot(updated);
    } catch {
      // Ignore if already deleted
    }
  };

  const handleStartRenameLayout = (e, layout) => {
    e.stopPropagation();
    setEditingLayoutId(layout.id);
    setEditingLayoutName(layout.name || '');
  };

  const handleCommitRenameLayout = async (e, layoutId) => {
    e.stopPropagation();
    const clean = editingLayoutName.trim();
    if (!clean) {
      setEditingLayoutId(null);
      return;
    }
    lastMutationAtRef.current = Date.now();
    try {
      const updated = await demoRoomService.renameLayout(layoutId, clean);
      applyServerSnapshot(updated);
    } catch {
      // Ignore rename error
    } finally {
      setEditingLayoutId(null);
    }
  };

  const handleToggleDevice = async (app) => {
    const nextStatus = !Boolean(app.status);
    const hardware = getDemoAppHardware(app, activeLayoutId, activeLayoutName);
    lastMutationAtRef.current = Date.now();
    setAppliances((prev) =>
      prev.map((d) => (d.id === app.id ? { ...d, status: nextStatus } : d))
    );
    let backendSentHardware = false;
    try {
      const updated = await demoRoomService.toggleAppliance(app.id, nextStatus);
      applyServerSnapshot(updated);
      backendSentHardware = Boolean(updated?.hardware_sync?.sent);
    } catch {
      setLastUpdated(new Date());
    }
    if (!backendSentHardware && hardware) {
      buildingService.executeHardwareFallback(hardware, nextStatus).catch(() => {});
    }
  };

  const handleMasterControl = async (targetState) => {
    const targetApps = [...appliances];
    lastMutationAtRef.current = Date.now();
    setAppliances((prev) => prev.map((d) => ({ ...d, status: targetState })));

    let backendSentHardware = false;
    try {
      const updated = await demoRoomService.controlChannels({ all: targetState });
      applyServerSnapshot(updated);
      backendSentHardware = Boolean(updated?.hardware_sync?.sent);
    } catch {
      setLastUpdated(new Date());
    }
    if (!backendSentHardware) {
      targetApps.forEach((app) => {
        const hw = getDemoAppHardware(app, activeLayoutId, activeLayoutName);
        if (hw) {
          buildingService.executeHardwareFallback(hw, targetState).catch(() => {});
        }
      });
    }
  };

  const handleSwitchViewDim = async (mode) => {
    setViewDim(mode);
    lastMutationAtRef.current = Date.now();
    try {
      await demoRoomService.updateLayout(mode);
    } catch {
      // Local mode preserved
    }
  };

  const handleDragStartAddType = (e, devType) => {
    e.dataTransfer.setData('demo_add_type', devType);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleQuickAddDevice = async (devType, customName = null, powerW = null) => {
    const sameTypeCount = appliances.filter((d) => d.type === devType).length;
    const presetSpots = {
      light: [
        { x: 145, y: 120 },
        { x: 280, y: 140 },
        { x: 420, y: 125 },
        { x: 245, y: 235 },
      ],
      fan: [
        { x: 265, y: 155 },
        { x: 395, y: 145 },
        { x: 265, y: 230 },
        { x: 400, y: 235 },
      ],
      ac: [
        { x: 155, y: 58 },
        { x: 420, y: 58 },
        { x: 510, y: 108 },
      ],
      window: [
        { x: 136, y: 22 },
        { x: 425, y: 22 },
        { x: 588, y: 140 },
      ],
      door: [
        { x: 112, y: 282 },
        { x: 480, y: 295 },
      ],
      tv: [
        { x: 313, y: 256 },
        { x: 305, y: 95 },
      ],
      curtain: [
        { x: 136, y: 42 },
        { x: 425, y: 42 },
      ],
      plug: [
        { x: 495, y: 195 },
        { x: 105, y: 185 },
      ],
      sensor: [
        { x: 135, y: 100 },
        { x: 480, y: 115 },
      ],
    };
    const pool = presetSpots[resolveVisualType(devType)] || presetSpots.light;
    const spot = pool[sameTypeCount % pool.length];
    lastMutationAtRef.current = Date.now();
    setIsAddModalOpen(false);
    setNewDeviceName('');
    try {
      const updated = await demoRoomService.addDevice(
        devType,
        spot.x,
        spot.y,
        customName,
        powerW
      );
      applyServerSnapshot(updated);
    } catch {
      // Ignore if backend call fails
    }
  };

  const handleOpenAddModal = (initialType = '') => {
    setNewDeviceType(initialType);
    setNewDeviceName('');
    setNewDevicePower(initialType ? String(getCatalogMeta(initialType).defaultPower) : '50');
    setIsAddModalOpen(true);
  };

  const handleSubmitAddDevice = async (e) => {
    e.preventDefault();
    const typedType = newDeviceType.trim();
    if (!typedType) return;
    const parsedPower = newDevicePower.trim() === '' ? null : Math.max(0, Number(newDevicePower) || 0);
    await handleQuickAddDevice(typedType, newDeviceName.trim() || null, parsedPower);
  };

  const handleDropOnFloorPlan = async (e) => {
    e.preventDefault();
    const devType = e.dataTransfer.getData('demo_add_type');
    if (!devType) return;

    const { x: dropX, y: dropY } = clientToSvgCoords(
      floorSvgRef.current,
      e.clientX,
      e.clientY,
      canvasViewHeight
    );

    lastMutationAtRef.current = Date.now();
    try {
      const updated = await demoRoomService.addDevice(devType, Math.round(dropX), Math.round(dropY));
      applyServerSnapshot(updated);
    } catch {
      // Ignore if backend call fails
    }
  };

  const handleDeleteDevice = async (appId) => {
    lastMutationAtRef.current = Date.now();
    setAppliances((prev) => prev.filter((d) => d.id !== appId));
    try {
      const updated = await demoRoomService.deleteDevice(appId);
      applyServerSnapshot(updated);
    } catch {
      // Keep local removal
    }
  };

  const handleResetDemoRoom = async () => {
    lastMutationAtRef.current = Date.now();
    setAppliances(DEFAULT_DEMO_APPLIANCES);
    setViewDim('2d');
    setRotation3D(DEFAULT_3D_ROTATION);
    try {
      const updated = await demoRoomService.resetRoom();
      applyServerSnapshot(updated);
    } catch {
      // Local reset retained
    }
  };

  const handlePointerDownDevice = (e, app) => {
    e.stopPropagation();
    dragMoveRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setMovingId(app.id);
  };

  const handlePointerDownFloorRotate = (e) => {
    if (viewDim !== '3d' || e.button !== 0) return;
    rotateDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startPitch: rotation3D.pitch,
      startYaw: rotation3D.yaw,
    };
    setIsRotating3D(true);
  };

  const handlePointerMoveFloor = (e) => {
    if (rotateDragRef.current.active && viewDim === '3d' && !movingId) {
      const dx = e.clientX - rotateDragRef.current.startX;
      const dy = e.clientY - rotateDragRef.current.startY;
      setRotation3D((prev) => ({
        ...prev,
        yaw: rotateDragRef.current.startYaw + dx * 0.45,
        pitch: Math.max(8, Math.min(72, rotateDragRef.current.startPitch - dy * 0.35)),
      }));
      return;
    }

    if (!movingId || !floorSvgRef.current) return;
    if (Math.hypot(e.clientX - dragMoveRef.current.x, e.clientY - dragMoveRef.current.y) > 6) {
      dragMoveRef.current.moved = true;
    }
    const { x: posX, y: posY } = clientToSvgCoords(
      floorSvgRef.current,
      e.clientX,
      e.clientY,
      canvasViewHeight
    );
    setAppliances((prev) =>
      prev.map((d) => (d.id === movingId ? { ...d, x: posX, y: posY } : d))
    );
  };

  const handlePointerUpFloor = async () => {
    if (rotateDragRef.current.active) {
      rotateDragRef.current.active = false;
      setIsRotating3D(false);
    }

    if (!movingId) return;
    const movedApp = appliances.find((d) => d.id === movingId);
    const wasMoved = dragMoveRef.current.moved;
    setMovingId(null);

    if (wasMoved && movedApp) {
      lastMutationAtRef.current = Date.now();
      try {
        await demoRoomService.updatePlacement(movedApp.id, {
          in_room: true,
          x: Math.round(movedApp.x || 340),
          y: Math.round(movedApp.y || 195),
        });
      } catch {
        // Optimistic position retained
      }
    }
  };

  const handleRotate3DStep = (deltaYaw) => {
    setRotation3D((prev) => ({ ...prev, yaw: prev.yaw + deltaYaw }));
  };

  const handleReset3DView = () => {
    setRotation3D(DEFAULT_3D_ROTATION);
  };

  const formattedDateTime = useMemo(() => {
    return lastUpdated.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }, [lastUpdated]);

  const formattedTimeOnly = useMemo(() => {
    return lastUpdated.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }, [lastUpdated]);

  const roomAppliances = useMemo(
    () => appliances.filter((a) => a.in_room !== false),
    [appliances]
  );

  const roomTypeCounts = useMemo(() => {
    const counts = { light: 0, fan: 0, ac: 0 };
    const onCounts = { light: 0, fan: 0, ac: 0 };
    for (const app of roomAppliances) {
      const t = app.type;
      counts[t] = (counts[t] || 0) + 1;
      if (app.status) {
        onCounts[t] = (onCounts[t] || 0) + 1;
      }
    }
    return { counts, onCounts, total: roomAppliances.length };
  }, [roomAppliances]);

  const pageBg = isDark ? 'bg-[#060d1f] text-slate-100' : 'bg-[#f1f5fa] text-slate-900';
  const cardBg = isDark ? 'bg-[#0c1733] border-[#1a2f5e]' : 'bg-white border-slate-200/90';
  const subHeaderBorder = isDark ? 'border-[#162852]' : 'border-slate-100';
  const titleColor = isDark ? 'text-white' : 'text-slate-900';
  const subTextColor = isDark ? 'text-slate-400' : 'text-slate-500';
  const pillContainer = isDark ? 'bg-[#081024] border-[#1b3161]' : 'bg-slate-100 border-slate-200';
  const pillInactive = isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900';
  const dockBg = isDark ? 'bg-[#091226] border-[#162852]' : 'bg-slate-50/60 border-slate-100';
  const dockItemBg = isDark ? 'bg-[#0e1d40] border-[#1f376a] hover:border-cyan-400' : 'bg-white border-slate-200 hover:border-blue-300';

  return (
    <div
      onPointerMove={handlePointerMoveFloor}
      onPointerUp={handlePointerUpFloor}
      className={`h-full w-full overflow-y-auto lg:overflow-hidden px-3 sm:px-5 py-2 select-none transition-colors duration-200 ${pageBg}`}
    >
      <div className="max-w-[1560px] lg:h-full mx-auto flex flex-col gap-2">
        {/* 1. Top Date Bar */}
        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          <div className={`flex items-center gap-3 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <div
              className={`hidden sm:flex items-center gap-1.5 font-medium ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              <Calendar className={`w-3.5 h-3.5 ${subTextColor}`} />
              <span>{formattedDateTime}</span>
            </div>
          </div>
        </div>

        {/* 2. Top 4 KPI Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
          {/* Energy Usage */}
          <div className={`rounded-2xl border px-3.5 py-2 shadow-xs flex items-center justify-between gap-2 overflow-hidden transition-colors ${cardBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-amber-500 shrink-0 ${isDark ? 'bg-amber-500/15' : 'bg-amber-50'}`}>
                <Zap className="w-5 h-5 fill-amber-400 text-amber-500" />
              </div>
              <div>
                <div className={`text-[11px] font-medium ${subTextColor}`}>Energy Usage</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-lg font-extrabold ${titleColor}`}>{metrics.energyKwh} kWh</span>
                  <span className="text-[11px] font-semibold text-emerald-500">↓ 8%</span>
                </div>
              </div>
            </div>
            <svg viewBox="0 0 70 32" className="w-14 h-7 shrink-0">
              <path d="M2 26 Q14 18 24 22 T46 14 T68 18 L68 32 L2 32 Z" fill={isDark ? '#1e3a8a' : '#dbeafe'} opacity="0.7" />
              <path d="M2 26 Q14 18 24 22 T46 14 T68 18" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          {/* Water Usage */}
          <div className={`rounded-2xl border px-3.5 py-2 shadow-xs flex items-center justify-between gap-2 overflow-hidden transition-colors ${cardBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sky-500 shrink-0 ${isDark ? 'bg-sky-500/15' : 'bg-sky-50'}`}>
                <Droplet className="w-5 h-5 fill-sky-400 text-sky-500" />
              </div>
              <div>
                <div className={`text-[11px] font-medium ${subTextColor}`}>Water Usage</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-lg font-extrabold ${titleColor}`}>{metrics.waterL} L</span>
                  <span className="text-[11px] font-semibold text-emerald-500">↓ 5%</span>
                </div>
              </div>
            </div>
            <svg viewBox="0 0 70 32" className="w-14 h-7 shrink-0">
              <path d="M2 24 Q16 20 26 24 T48 12 T68 20 L68 32 L2 32 Z" fill={isDark ? '#0c4a6e' : '#e0f2fe'} opacity="0.8" />
              <path d="M2 24 Q16 20 26 24 T48 12 T68 20" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          {/* CO2 Level */}
          <div className={`rounded-2xl border px-3.5 py-2 shadow-xs flex items-center justify-between gap-2 overflow-hidden transition-colors ${cardBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-emerald-500 shrink-0 ${isDark ? 'bg-emerald-500/15' : 'bg-emerald-50'}`}>
                <Leaf className="w-5 h-5 fill-emerald-400 text-emerald-500" />
              </div>
              <div>
                <div className={`text-[11px] font-medium ${subTextColor}`}>CO₂ Level</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-lg font-extrabold ${titleColor}`}>{metrics.co2Ppm} ppm</span>
                  <span className="text-[11px] font-semibold text-emerald-500">↓ 7%</span>
                </div>
              </div>
            </div>
            <svg viewBox="0 0 70 32" className="w-14 h-7 shrink-0">
              <path d="M2 26 Q14 22 26 20 T48 10 T68 18 L68 32 L2 32 Z" fill={isDark ? '#064e3b' : '#d1fae5'} opacity="0.75" />
              <path d="M2 26 Q14 22 26 20 T48 10 T68 18" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          {/* Indoor Comfort */}
          <div className={`rounded-2xl border px-3.5 py-2 shadow-xs flex items-center justify-between gap-2 overflow-hidden transition-colors ${cardBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-rose-500 shrink-0 ${isDark ? 'bg-rose-500/15' : 'bg-rose-50'}`}>
                <Thermometer className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <div className={`text-[11px] font-medium ${subTextColor}`}>Indoor Comfort</div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-lg font-extrabold ${titleColor}`}>{metrics.tempC}°C</span>
                  <span className={`${isDark ? 'text-slate-600' : 'text-slate-300'} font-light`}>|</span>
                  <span className={`text-base font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{metrics.humidityPct}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Main Center Workspace (2D Room Layout Card + Right Device Controls Card) */}
        <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* LEFT / CENTER: Demo Room – 2D Layout */}
          <div className={`lg:col-span-9 lg:min-h-0 rounded-2xl border shadow-xs flex flex-col overflow-hidden transition-colors ${cardBg}`}>
            {/* Card Header */}
            <div className={`px-3.5 py-2 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${subHeaderBorder}`}>
              <div ref={layoutDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsLayoutDropdownOpen((v) => !v)}
                  aria-label="Select room layout"
                  aria-expanded={isLayoutDropdownOpen}
                  className={`flex items-center gap-2 px-2 py-1 -ml-2 rounded-lg font-bold text-sm sm:text-base transition cursor-pointer ${
                    isDark
                      ? 'text-slate-100 hover:bg-[#102045]'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Building2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-cyan-400' : 'text-slate-600'}`} />
                  <span className="truncate max-w-[260px] sm:max-w-[340px]">
                    {activeLayoutName} – {viewDim.toUpperCase()} Layout
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isLayoutDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isLayoutDropdownOpen && (
                  <div
                    className={`absolute left-0 mt-2 w-72 rounded-xl border shadow-xl z-30 overflow-hidden ${
                      isDark
                        ? 'bg-[#0c1733] border-[#1f376a] text-slate-100'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className={`px-3 py-2 border-b text-[11px] font-bold uppercase tracking-wider ${subHeaderBorder} ${subTextColor}`}>
                      Room Layouts
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                      {layouts.map((layout) => {
                        const isActive = layout.id === activeLayoutId;
                        const isEditing = editingLayoutId === layout.id;
                        return (
                          <div
                            key={layout.id}
                            onClick={() => !isEditing && handleSelectLayout(layout.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                                e.preventDefault();
                                handleSelectLayout(layout.id);
                              }
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                              isActive
                                ? isDark
                                  ? 'bg-blue-600/25 text-cyan-200 border border-blue-500/40'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                                : isDark
                                  ? 'hover:bg-[#132552] text-slate-200'
                                  : 'hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  handleCommitRenameLayout(e, layout.id);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 w-full"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingLayoutName}
                                  onChange={(e) => setEditingLayoutName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                      e.stopPropagation();
                                      setEditingLayoutId(null);
                                    }
                                  }}
                                  className={`flex-1 min-w-0 px-2 py-1 rounded border text-xs ${
                                    isDark
                                      ? 'bg-[#081024] border-cyan-500/50 text-white'
                                      : 'bg-white border-blue-400 text-slate-900'
                                  }`}
                                />
                                <button
                                  type="submit"
                                  className="px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                              </form>
                            ) : (
                              <>
                                <div className="flex items-center gap-2 min-w-0">
                                  <Check
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isActive ? 'text-blue-500 opacity-100' : 'opacity-0'
                                    }`}
                                  />
                                  <span className="truncate">{layout.name}</span>
                                </div>
                                {layout.is_custom && (
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => handleStartRenameLayout(e, layout)}
                                      title={`Rename ${layout.name}`}
                                      aria-label={`Rename layout ${layout.name}`}
                                      className={`p-1 rounded-md transition cursor-pointer ${
                                        isDark
                                          ? 'text-slate-400 hover:text-cyan-300 hover:bg-[#1a336b]'
                                          : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
                                      }`}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => handleDeleteCustomLayout(e, layout.id)}
                                      title={`Delete ${layout.name}`}
                                      aria-label={`Delete layout ${layout.name}`}
                                      className={`p-1 rounded-md transition cursor-pointer ${
                                        isDark
                                          ? 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/50'
                                          : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                                      }`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className={`p-2 border-t ${subHeaderBorder}`}>
                      <button
                        type="button"
                        onClick={handleOpenLayoutModal}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choose Layout File...</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Quick Room Switcher Pills so all imported rooms stay visible */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-[11px] font-bold uppercase tracking-wider mr-0.5 ${subTextColor}`}>
                  Rooms:
                </span>
                {layouts.map((layout) => {
                  const isActive = layout.id === activeLayoutId;
                  return (
                    <button
                      key={`pill-${layout.id}`}
                      type="button"
                      onClick={() => handleSelectLayout(layout.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : isDark
                            ? 'bg-[#0e1d40] text-slate-300 hover:text-white border-[#213b73] hover:border-cyan-400/60'
                            : 'bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 hover:bg-slate-200/70'
                      }`}
                    >
                      {layout.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenLayoutModal}
                  aria-label="Choose layout file"
                  title="Choose a floor plan file (PNG, JPG, WebP, SVG) to add any room layout"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isDark
                      ? 'text-cyan-200 hover:text-white bg-blue-600/20 hover:bg-blue-600 border-blue-500/40'
                      : 'text-blue-700 hover:text-white bg-[#eef4ff] hover:bg-blue-600 border-blue-200'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>Choose Layout File</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDemoRoom}
                  title="Restore default devices on this layout"
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isDark
                      ? 'text-slate-300 hover:text-white bg-[#102045] hover:bg-[#172e63] border-[#213d7a]'
                      : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 border-slate-200'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
                <div className={`flex items-center p-1 rounded-full border ${pillContainer}`}>
                  <button
                    type="button"
                    onClick={() => handleSwitchViewDim('2d')}
                    className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                      viewDim === '2d' ? 'bg-blue-600 text-white shadow-xs' : pillInactive
                    }`}
                  >
                    2D
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchViewDim('3d')}
                    className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                      viewDim === '3d' ? 'bg-blue-600 text-white shadow-xs' : pillInactive
                    }`}
                  >
                    3D
                  </button>
                </div>
              </div>
            </div>

            {/* Body: Left Add Device Dock + Right Realistic Furnished Floor Plan */}
            <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
              {/* Left Vertical Add Device Palette */}
              <div className={`sm:w-24 border-b sm:border-b-0 sm:border-r p-2 flex sm:flex-col items-center justify-center sm:justify-start gap-2 shrink-0 relative overflow-y-auto ${dockBg}`}>
                <button
                  type="button"
                  onClick={() => handleOpenAddModal('')}
                  title="Type & add any device (Window, Projector, Heater, Door, TV, Camera, etc.)"
                  className={`w-full flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg font-bold text-[11px] shadow-2xs transition cursor-pointer ${
                    isDark
                      ? 'bg-blue-600/20 hover:bg-blue-600 text-cyan-200 hover:text-white border border-blue-500/40'
                      : 'bg-[#e8f0fe] hover:bg-blue-600 text-slate-700 hover:text-white'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Device</span>
                </button>

                {[
                  {
                    type: 'light',
                    label: 'Light',
                    renderIcon: () => <RealisticBulbGraphic on className="w-8 h-9" />,
                  },
                  {
                    type: 'fan',
                    label: 'Fan',
                    renderIcon: () => <TopDownFanGraphic on={false} className="w-8 h-8" />,
                  },
                  {
                    type: 'ac',
                    label: 'AC',
                    renderIcon: () => <SplitAcGraphic on={false} className="w-10 h-6" />,
                  },
                ].map((item) => (
                  <div
                    key={item.type}
                    draggable="true"
                    onDragStart={(e) => handleDragStartAddType(e, item.type)}
                    title={`Drag ${item.label} onto the 2D floor plan to add, or click +`}
                    className={`group relative w-18 sm:w-full py-2 px-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing transition shadow-2xs hover:shadow-md ${dockItemBg}`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAddDevice(item.type);
                      }}
                      title={`Quick add ${item.label}`}
                      aria-label={`Quick add ${item.label}`}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    {item.renderIcon()}
                    <span className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* 2D / 3D Floor Plan Canvas */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropOnFloorPlan}
                onPointerDown={handlePointerDownFloorRotate}
                onPointerLeave={handlePointerUpFloor}
                className={`relative flex-1 min-h-0 min-w-0 flex items-center justify-center overflow-hidden transition-colors ${
                  activeLayoutImageUrl && viewDim === '2d' ? 'p-0' : 'p-2'
                } ${
                  isDark ? 'blueprint-grid' : 'bg-[#f8fafc]'
                } ${viewDim === '3d' ? (isRotating3D ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
              >
                <div
                  className={`w-full h-full flex items-center justify-center ${
                    isRotating3D ? 'transition-none' : 'transition-transform duration-300'
                  }`}
                  style={
                    viewDim === '3d'
                      ? {
                          transform: `perspective(920px) rotateX(${rotation3D.pitch}deg) rotateZ(${rotation3D.yaw}deg) scale(${rotation3D.zoom})`,
                          transformOrigin: 'center center',
                          transformStyle: 'preserve-3d',
                        }
                      : undefined
                  }
                >
                  <svg
                    ref={floorSvgRef}
                    viewBox={`0 0 640 ${canvasViewHeight}`}
                    preserveAspectRatio="xMidYMid meet"
                    className={`w-full h-full max-w-full max-h-full block ${
                      viewDim === '3d'
                        ? 'drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)]'
                        : activeLayoutImageUrl
                          ? ''
                          : 'drop-shadow-md'
                    }`}
                  >
                    <defs>
                      <pattern id="demo-tile-floor" width="38" height="38" patternUnits="userSpaceOnUse">
                        <rect width="38" height="38" fill="#f4ebe0" />
                        <path d="M 38 0 L 0 0 0 38" fill="none" stroke="#e5d7c6" strokeWidth="1" />
                      </pattern>
                      <radialGradient id="demo-warm-halo" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
                        <stop offset="60%" stopColor="#fef08a" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="demo-cool-halo" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {activeLayoutImageUrl ? (
                      <image
                        href={activeLayoutImageUrl}
                        x="0"
                        y="0"
                        width="640"
                        height={canvasViewHeight}
                        preserveAspectRatio="none"
                      />
                    ) : (
                      <>
                        {/* Floor Tile Surface */}
                        <rect x="44" y="24" width="552" height="296" fill="url(#demo-tile-floor)" />

                        {/* Thick Architectural Walls */}
                        <rect x="38" y="18" width="564" height="308" fill="none" stroke="#333b48" strokeWidth="12" />
                        <rect x="32" y="12" width="576" height="320" fill="none" stroke="#1e242e" strokeWidth="1.5" />

                        {/* Top-Left Exterior Window */}
                        <g transform="translate(88, 12)">
                          <rect x="0" y="0" width="96" height="12" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                          <line x1="3" y1="6" x2="93" y2="6" stroke="#64748b" strokeWidth="1.5" />
                          <line x1="48" y1="0" x2="48" y2="12" stroke="#334155" strokeWidth="1.5" />
                        </g>

                        {/* Right Wall Exterior Window */}
                        <g transform="translate(596, 86)">
                          <rect x="0" y="0" width="12" height="114" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                          <line x1="6" y1="3" x2="6" y2="111" stroke="#64748b" strokeWidth="1.5" />
                          <line x1="0" y1="57" x2="12" y2="57" stroke="#334155" strokeWidth="1.5" />
                        </g>

                        {/* Bottom-Left Doorway + Swing Arc */}
                        <g transform="translate(78, 320)">
                          <rect x="-2" y="-7" width="66" height="14" fill="#f4ebe0" />
                          <line x1="0" y1="0" x2="0" y2="-62" stroke="#52525b" strokeWidth="3.5" strokeLinecap="round" />
                          <path d="M 0 -62 A 62 62 0 0 1 62 0" fill="none" stroke="#64748b" strokeWidth="1.2" />
                        </g>

                        {/* Top-Left Potted Plant */}
                        <g transform="translate(76, 56)">
                          <circle cx="0" cy="0" r="18" fill="#84cc16" opacity="0.18" />
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                            <ellipse
                              key={`pl1-${a}`}
                              cx="0"
                              cy="-10"
                              rx="4.2"
                              ry="9.5"
                              fill={a % 90 === 0 ? '#4d8b31' : '#65a30d'}
                              stroke="#365314"
                              strokeWidth="0.7"
                              transform={`rotate(${a})`}
                            />
                          ))}
                          <circle cx="0" cy="0" r="5" fill="#78350f" />
                        </g>

                        {/* Top-Center Sofa */}
                        <g transform="translate(230, 34)">
                          <rect x="0" y="0" width="150" height="58" rx="8" fill="#7c757d" stroke="#3f3f46" strokeWidth="1.8" />
                          <rect x="4" y="4" width="142" height="14" rx="4" fill="#635d64" stroke="#3f3f46" strokeWidth="1" />
                          <rect x="8" y="18" width="44" height="34" rx="4" fill="#8d858e" stroke="#52525b" strokeWidth="1" />
                          <rect x="53" y="18" width="44" height="34" rx="4" fill="#8d858e" stroke="#52525b" strokeWidth="1" />
                          <rect x="98" y="18" width="44" height="34" rx="4" fill="#8d858e" stroke="#52525b" strokeWidth="1" />
                        </g>

                        {/* Right-Wall Work Desk + Office Chair */}
                        <g transform="translate(520, 148)">
                          <circle cx="-10" cy="56" r="14" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
                          <rect x="-19" y="41" width="9" height="30" rx="4" fill="#1e293b" />
                          <rect x="0" y="0" width="66" height="114" rx="3" fill="#c08452" stroke="#78350f" strokeWidth="1.5" />
                          <rect x="10" y="12" width="46" height="90" rx="2" fill="#cf9563" opacity="0.55" />
                        </g>

                        {/* Bottom-Center Wooden Credenza / Console */}
                        <g transform="translate(216, 282)">
                          <rect x="0" y="0" width="194" height="28" rx="2" fill="#a86839" stroke="#78350f" strokeWidth="1.5" />
                          <line x1="65" y1="2" x2="65" y2="26" stroke="#78350f" strokeWidth="1" />
                          <line x1="130" y1="2" x2="130" y2="26" stroke="#78350f" strokeWidth="1" />
                        </g>

                        {/* Bottom-Right Potted Plant */}
                        <g transform="translate(556, 284)">
                          <circle cx="0" cy="0" r="16" fill="#84cc16" opacity="0.18" />
                          {[0, 50, 100, 150, 200, 250, 300].map((a) => (
                            <ellipse
                              key={`pl2-${a}`}
                              cx="0"
                              cy="-9"
                              rx="3.8"
                              ry="8.5"
                              fill={a % 100 === 0 ? '#4d8b31' : '#65a30d'}
                              stroke="#365314"
                              strokeWidth="0.7"
                              transform={`rotate(${a})`}
                            />
                          ))}
                          <circle cx="0" cy="0" r="4.5" fill="#78350f" />
                        </g>
                      </>
                    )}

                    {/* Active Auras on Floor Plan */}
                    {appliances
                      .filter((d) => d.in_room !== false && d.status)
                      .map((app) => {
                        const px = Math.max(60, Math.min(580, app.x || 340));
                        const py = Math.max(48, Math.min(canvasViewHeight - 40, app.y || 195));
                        if (app.type === 'light') {
                          return <circle key={`halo-${app.id}`} cx={px} cy={py} r="52" fill="url(#demo-warm-halo)" pointerEvents="none" />;
                        }
                        if (app.type === 'ac') {
                          return <circle key={`halo-${app.id}`} cx={px} cy={py + 12} r="48" fill="url(#demo-cool-halo)" pointerEvents="none" />;
                        }
                        return null;
                      })}

                    {/* Placed Interactive Devices */}
                    {appliances
                      .filter((d) => d.in_room !== false)
                      .map((app) => {
                        const isOn = Boolean(app.status);
                        const px = Math.max(60, Math.min(580, app.x || 340));
                        const py = Math.max(48, Math.min(canvasViewHeight - 40, app.y || 195));

                        return (
                          <g
                            key={app.id}
                            transform={`translate(${px}, ${py}) scale(0.65)`}
                            onPointerDown={(e) => handlePointerDownDevice(e, app)}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!dragMoveRef.current.moved) {
                                handleToggleDevice(app);
                              }
                            }}
                            className="group cursor-grab active:cursor-grabbing"
                          >
                            {app.type === 'light' && (
                              <g transform="translate(-22, -38)">
                                <RealisticBulbGraphic on={isOn} width={44} height={56} className="" />
                                {/* Clean Name-Only Pill Badge */}
                                <g transform="translate(-8, 52)">
                                  <rect
                                    x="0"
                                    y="0"
                                    width="60"
                                    height="20"
                                    rx="6"
                                    fill="#ffffff"
                                    fillOpacity="0.94"
                                    stroke={isOn ? '#fcd34d' : '#cbd5e1'}
                                    strokeWidth="1.2"
                                  />
                                  <text x="30" y="13.5" textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="700">
                                    {app.name}
                                  </text>
                                </g>
                              </g>
                            )}

                            {app.type === 'fan' && (
                              <g transform="translate(-28, -28)">
                                <circle cx="28" cy="28" r="24" fill="#ffffff" fillOpacity="0.72" />
                                <TopDownFanGraphic on={isOn} width={56} height={56} className="" />
                                {isOn && (
                                  <g transform="translate(4, 52)">
                                    <rect x="0" y="0" width="48" height="16" rx="6" fill="#ffffff" stroke="#38bdf8" strokeWidth="1" />
                                    <text x="24" y="11" textAnchor="middle" fill="#0369a1" fontSize="8.5" fontWeight="700">
                                      {app.name}
                                    </text>
                                  </g>
                                )}
                              </g>
                            )}

                            {app.type === 'ac' && (
                              <g transform="translate(-44, -22)">
                                <SplitAcGraphic on={isOn} width={88} height={46} className="" />
                                {isOn && (
                                  <g transform="translate(20, 44)">
                                    <rect x="0" y="0" width="48" height="16" rx="6" fill="#ffffff" stroke="#38bdf8" strokeWidth="1" />
                                    <text x="24" y="11" textAnchor="middle" fill="#0369a1" fontSize="8.5" fontWeight="700">
                                      {app.name}
                                    </text>
                                  </g>
                                )}
                              </g>
                            )}

                            {!['light', 'fan', 'ac'].includes(app.type) && (
                              <g transform="translate(-32, -20)">
                                {renderDeviceGraphic(app.type, isOn, {
                                  width: resolveVisualType(app.type) === 'window' || resolveVisualType(app.type) === 'tv' ? 64 : resolveVisualType(app.type) === 'curtain' ? 56 : 46,
                                  height: resolveVisualType(app.type) === 'window' || resolveVisualType(app.type) === 'curtain' ? 32 : 44,
                                  className: '',
                                  label: app.type_label || app.name,
                                })}
                                {/* Clean Name-Only Pill Badge */}
                                <g transform="translate(-2, 38)">
                                  <rect
                                    x="0"
                                    y="0"
                                    width="68"
                                    height="20"
                                    rx="6"
                                    fill="#ffffff"
                                    fillOpacity="0.94"
                                    stroke={isOn ? '#38bdf8' : '#cbd5e1'}
                                    strokeWidth="1.2"
                                  />
                                  <text x="34" y="13.5" textAnchor="middle" fill="#1e293b" fontSize="9" fontWeight="700">
                                    {app.name}
                                  </text>
                                </g>
                              </g>
                            )}

                            {/* Direct Delete (×) button on placed device */}
                            <g
                              transform={`translate(${app.type === 'ac' ? 38 : app.type === 'fan' ? 22 : 20}, ${
                                app.type === 'ac' ? -20 : app.type === 'fan' ? -22 : -36
                              })`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteDevice(app.id);
                              }}
                              className="opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <title>{`Delete ${app.name}`}</title>
                              <circle cx="0" cy="0" r="8.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                              <text
                                x="0"
                                y="3.2"
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="11"
                                fontWeight="800"
                              >
                                ×
                              </text>
                            </g>
                          </g>
                        );
                      })}
                  </svg>
                </div>

                {viewDim === '3d' && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    role="toolbar"
                    aria-label="3D layout rotation controls"
                    className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border shadow-lg backdrop-blur-sm text-xs font-semibold ${
                      isDark
                        ? 'bg-[#0b1530]/90 border-[#213d7a] text-slate-200'
                        : 'bg-white/95 border-slate-200 text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleRotate3DStep(-45)}
                      aria-label="Rotate 3D layout left"
                      title="Rotate left 45°"
                      className={`p-1 rounded-full transition cursor-pointer ${
                        isDark ? 'hover:bg-[#172e63] text-cyan-300' : 'hover:bg-slate-100 text-blue-600'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <span className={`px-1.5 text-[11px] whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Drag to rotate • {Math.round(((rotation3D.yaw % 360) + 360) % 360)}°
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRotate3DStep(45)}
                      aria-label="Rotate 3D layout right"
                      title="Rotate right 45°"
                      className={`p-1 rounded-full transition cursor-pointer ${
                        isDark ? 'hover:bg-[#172e63] text-cyan-300' : 'hover:bg-slate-100 text-blue-600'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReset3DView}
                      aria-label="Reset 3D rotation"
                      title="Reset 3D angle"
                      className={`ml-0.5 px-2 py-0.5 rounded-full border text-[11px] font-bold transition cursor-pointer ${
                        isDark
                          ? 'bg-[#102045] hover:bg-[#172e63] border-[#25458b] text-slate-200'
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                      }`}
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Unified Room Appliances Card */}
          <div className={`lg:col-span-3 lg:min-h-0 rounded-2xl border shadow-xs flex flex-col overflow-hidden transition-colors ${cardBg}`}>
            {/* Header */}
            <div className={`px-3 py-2 border-b flex items-center justify-between gap-2 shrink-0 ${subHeaderBorder}`}>
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isDark ? 'bg-blue-500/15 text-cyan-300' : 'bg-blue-50 text-blue-600'}`}>
                  <Power className="w-4 h-4" />
                </div>
                <h3 className={`text-sm font-bold truncate ${titleColor}`}>All Appliances</h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    isDark
                      ? 'bg-[#081024] border-[#1b3161] text-cyan-300'
                      : 'bg-blue-50 border-blue-200 text-blue-700'
                  }`}
                >
                  {roomAppliances.length} {roomAppliances.length === 1 ? 'Device' : 'Devices'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPanelExpanded((v) => !v)}
                  className="p-1 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                  aria-label="Toggle panel section"
                >
                  {isPanelExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isPanelExpanded && (
              <div className="flex-1 min-h-0 p-2.5 flex flex-col justify-between gap-2">
                {/* Room Available Device Totals (Selected Room Only) */}
                <div
                  className={`rounded-xl border p-2 shrink-0 ${
                    isDark ? 'bg-[#081024] border-[#193060]' : 'bg-slate-50/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
                    <span className={`text-[11px] font-bold truncate ${isDark ? 'text-cyan-300' : 'text-blue-700'}`}>
                      {activeLayoutName}
                    </span>
                    <span className={`text-[10px] font-semibold shrink-0 ${subTextColor}`}>
                      {roomTypeCounts.total} {roomTypeCounts.total === 1 ? 'Device' : 'Devices'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'light', label: 'Lights', total: roomTypeCounts.counts.light || 0, on: roomTypeCounts.onCounts.light || 0 },
                      { id: 'fan', label: 'Fans', total: roomTypeCounts.counts.fan || 0, on: roomTypeCounts.onCounts.fan || 0 },
                      { id: 'ac', label: 'ACs', total: roomTypeCounts.counts.ac || 0, on: roomTypeCounts.onCounts.ac || 0 },
                    ].map((stat) => {
                      const hasAny = stat.total > 0;
                      return (
                        <div
                          key={stat.id}
                          className={`rounded-lg border px-2 py-1 text-left ${
                            hasAny ? '' : 'opacity-45'
                          } ${
                            isDark
                              ? 'bg-[#0c1733] border-[#1a2f5e]'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-[10px] font-semibold ${subTextColor}`}>{stat.label}</span>
                            {renderDeviceGraphic(stat.id, stat.on > 0, { className: 'w-3.5 h-3.5' })}
                          </div>
                          <div className="flex items-baseline justify-between gap-1 mt-0.5">
                            <span className={`text-sm font-extrabold ${titleColor}`}>{stat.total}</span>
                            <span
                              className={`text-[10px] font-semibold ${
                                stat.on > 0 ? 'text-emerald-500' : subTextColor
                              }`}
                            >
                              {stat.on} ON
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Unified Individual Device Cards (All Available Devices One By One) */}
                <div className="flex-1 min-h-0 space-y-1.5 overflow-y-auto pr-0.5">
                  {roomAppliances.length === 0 ? (
                    <div
                      className={`p-4 rounded-xl border border-dashed text-center text-xs ${
                        isDark
                          ? 'border-[#1d3468] bg-[#081024] text-slate-400'
                          : 'border-slate-200 bg-slate-50/70 text-slate-500'
                      }`}
                    >
                      No appliances in room. Drag or click <strong>Add Device</strong> on the left to place one.
                    </div>
                  ) : roomAppliances.map((app) => {
                    const isOn = Boolean(app.status);
                    const appMeta = getCatalogMeta(app.type, app.type_label);
                    return (
                      <div
                        key={app.id}
                        className={`px-2.5 py-1.5 rounded-xl border transition-all ${
                          isOn
                            ? isDark
                              ? 'bg-emerald-950/35 border-emerald-500/50 shadow-xs'
                              : 'bg-emerald-50/35 border-emerald-300 shadow-xs'
                            : isDark
                              ? 'bg-[#09132b] border-[#1b3262]'
                              : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                                isDark ? 'bg-[#0e1d40] border-[#1e386f]' : 'bg-slate-50 border-slate-100'
                              }`}
                            >
                              {renderDeviceGraphic(app.type, isOn, {
                                className: app.type === 'light' ? 'w-5 h-7' : 'w-6 h-5',
                                label: app.type_label || app.name,
                              })}
                            </div>

                            <div className="min-w-0 flex items-center gap-1.5">
                              <span className={`font-bold text-xs truncate ${titleColor}`}>{app.name}</span>
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                                  isOn
                                    ? isDark
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-emerald-100 text-emerald-700'
                                    : isDark
                                      ? 'bg-slate-800 text-slate-400'
                                      : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isOn ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                                {appMeta.isOpening ? (isOn ? 'OPEN' : 'CLOSED') : isOn ? 'ON' : 'OFF'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isOn}
                              aria-label={`Toggle ${app.name}`}
                              onClick={() => handleToggleDevice(app)}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                                isOn
                                  ? 'bg-emerald-500'
                                  : isDark
                                    ? 'bg-slate-700 hover:bg-slate-600'
                                    : 'bg-slate-300 hover:bg-slate-400/80'
                              }`}
                              title={
                                appMeta.isOpening
                                  ? isOn
                                    ? `Close ${app.name}`
                                    : `Open ${app.name}`
                                  : isOn
                                    ? `Turn ${app.name} OFF`
                                    : `Turn ${app.name} ON`
                              }
                            >
                              <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  isOn ? 'translate-x-5' : 'translate-x-0.5'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Master Control Footer */}
                <div className={`pt-2 border-t space-y-2 shrink-0 ${subHeaderBorder}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isDark ? 'bg-blue-500/15 text-cyan-300' : 'bg-blue-50 text-blue-600'}`}>
                      <Power className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className={`text-xs font-bold ${titleColor}`}>Master Control</div>
                      <div className={`text-[10px] ${subTextColor}`}>Control all room appliances together</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleMasterControl(true)}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>Turn ON All</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMasterControl(false)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        isDark
                          ? 'bg-[#0e1d40] hover:bg-[#152a5c] text-slate-200 border-[#213b73]'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5 text-slate-400" />
                      <span>Turn OFF All</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. Bottom LabVIEW Integration Status Bar */}
        <div className={`rounded-2xl border px-3.5 py-2 shadow-xs flex flex-wrap items-center justify-between gap-3 shrink-0 transition-colors ${cardBg}`}>
          {/* LabVIEW Badge */}
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center shadow-2xs shrink-0 ${
                isDark ? 'bg-amber-500/15 border-amber-500/40' : 'bg-amber-100/80 border-amber-300'
              }`}
            >
              <span className={`text-base font-black ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>+</span>
            </div>
            <div>
              <div className={`text-xs sm:text-sm font-bold ${titleColor}`}>LabVIEW Integration</div>
              <div className={`text-[11px] ${subTextColor}`}>Hardware control via LabVIEW</div>
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${isBackendConnected ? 'text-emerald-500' : 'text-amber-500'}`}
            />
            <div>
              <div className={`text-[11px] font-medium ${subTextColor}`}>Connection Status</div>
              <span
                className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  isBackendConnected
                    ? isDark
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : isDark
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {isBackendConnected ? 'Connected' : 'Reconnecting...'}
              </span>
            </div>
          </div>

          {/* Device Sync */}
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <div className={`text-[11px] font-medium ${subTextColor}`}>Device Sync</div>
              <span
                className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  isDark
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                Real-time
              </span>
            </div>
          </div>

          {/* Last Updated */}
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <div>
              <div className={`text-[11px] font-medium ${subTextColor}`}>Last Updated</div>
              <div className={`text-xs font-bold mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                {formattedTimeOnly}
              </div>
            </div>
          </div>

          {/* Physical Hardware Sync Banner */}
          <div
            className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl border text-xs font-medium ${
              isDark
                ? 'bg-blue-500/15 border-blue-500/30 text-blue-200'
                : 'bg-[#eef4ff] border-blue-100 text-slate-700'
            }`}
          >
            <Info className={`w-4 h-4 shrink-0 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            <span>All devices are in sync with physical hardware.</span>
            <Check className={`w-4 h-4 shrink-0 ${isDark ? 'text-blue-300' : 'text-blue-700'}`} />
          </div>
        </div>
      </div>

      {/* Add Device Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
              isDark ? 'bg-[#0c1733] border-[#1d3468] text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`px-5 py-3.5 border-b flex items-center justify-between ${subHeaderBorder}`}>
              <div>
                <h3 className={`text-base font-bold ${titleColor}`}>Add Device to Demo Room</h3>
                <p className={`text-xs ${subTextColor}`}>
                  Choose any device or fixture type (Window, Door, TV, Curtain, Plug, Sensor, etc.)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isDark ? 'text-slate-400 hover:text-white hover:bg-[#162852]' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Close Add Device modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitAddDevice} className="p-5 space-y-4">
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Device Type <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newDeviceType}
                  onChange={(e) => setNewDeviceType(e.target.value)}
                  placeholder="Type any device (e.g. Window, Projector, Heater, Camera, Coffee Maker...)"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:border-blue-500 ${
                    isDark
                      ? 'border-[#25407d] bg-[#081024] text-white placeholder:text-slate-400 [color-scheme:dark]'
                      : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 [color-scheme:light]'
                  }`}
                />
                <div className="mt-2.5">
                  <div className={`text-[11px] font-semibold mb-1.5 ${subTextColor}`}>
                    Quick suggestions (or type your own above):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_DEVICE_SUGGESTIONS.map((item) => {
                      const active = newDeviceType.trim().toLowerCase() === item.label.toLowerCase();
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setNewDeviceType(item.label);
                            setNewDevicePower(String(item.defaultPower));
                          }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600'
                              : isDark
                                ? 'bg-[#081024] hover:bg-[#132652] text-slate-300 border-[#213b73]'
                                : 'bg-slate-50 hover:bg-blue-50 text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    Device Name (optional)
                  </label>
                  <input
                    type="text"
                    value={newDeviceName}
                    onChange={(e) => setNewDeviceName(e.target.value)}
                    placeholder={`e.g. ${newDeviceType.trim() || 'Window'} 1`}
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:border-blue-500 ${
                      isDark
                        ? 'border-[#25407d] bg-[#081024] text-white placeholder:text-slate-400 [color-scheme:dark]'
                        : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 [color-scheme:light]'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    Power Load (Watts)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={newDevicePower}
                    onChange={(e) => setNewDevicePower(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:border-blue-500 ${
                      isDark
                        ? 'border-[#25407d] bg-[#081024] text-white [color-scheme:dark]'
                        : 'border-slate-200 bg-white text-slate-900 [color-scheme:light]'
                    }`}
                  />
                </div>
              </div>

              <div className={`flex items-center justify-end gap-2 pt-2 border-t ${subHeaderBorder}`}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isDark ? 'bg-[#102045] hover:bg-[#172e63] text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newDeviceType.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add {newDeviceType.trim() || 'Device'} to Room</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Choose Layout File Modal */}
      {isLayoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          onClick={() => setIsLayoutModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
              isDark ? 'bg-[#0c1733] border-[#1d3468] text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`px-5 py-3.5 border-b flex items-center justify-between ${subHeaderBorder}`}>
              <div>
                <h3 className={`text-base font-bold ${titleColor}`}>Choose Room Layout File</h3>
                <p className={`text-xs ${subTextColor}`}>
                  Upload any floor plan image (PNG, JPG, WebP, SVG) and control devices on it the same way
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsLayoutModalOpen(false)}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  isDark ? 'text-slate-400 hover:text-white hover:bg-[#162852]' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Close Choose Layout File modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitUploadLayout} className="p-5 space-y-4">
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Layout File <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={layoutFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
                  onChange={(e) => handlePickLayoutFile(e.target.files?.[0])}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePickLayoutFile(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => layoutFileInputRef.current?.click()}
                  className={`rounded-xl border-2 border-dashed p-4 text-center transition cursor-pointer ${
                    isDark
                      ? 'border-[#274687] bg-[#081024] hover:border-cyan-400'
                      : 'border-slate-300 bg-slate-50/70 hover:border-blue-400'
                  }`}
                >
                  {uploadLayoutPreview ? (
                    <div className="space-y-2">
                      <img
                        src={uploadLayoutPreview}
                        alt="Selected layout preview"
                        className="mx-auto max-h-40 rounded-lg border border-slate-200 bg-white object-contain p-1"
                      />
                      <div className={`text-xs font-semibold ${titleColor}`}>
                        {uploadLayoutFile?.name}
                      </div>
                      <div className={`text-[11px] ${subTextColor}`}>
                        Click to choose a different file
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 space-y-2">
                      <div className={`mx-auto w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-blue-500/20 text-cyan-300' : 'bg-blue-50 text-blue-600'}`}>
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className={`text-xs font-bold ${titleColor}`}>
                        Click to choose file or drag & drop here
                      </div>
                      <div className={`text-[11px] ${subTextColor}`}>
                        Supports PNG, JPG, WebP, or SVG floor plans up to 10 MB
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Layout Name
                </label>
                <input
                  type="text"
                  value={uploadLayoutName}
                  onChange={(e) => setUploadLayoutName(e.target.value)}
                  placeholder="e.g. Software Lab, Room 2, Smart Suite"
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:border-blue-500 ${
                    isDark
                      ? 'border-[#25407d] bg-[#081024] text-white placeholder:text-slate-400 [color-scheme:dark]'
                      : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 [color-scheme:light]'
                  }`}
                />
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadIncludeStarter}
                  onChange={(e) => setUploadIncludeStarter(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                  Include starter devices (Light 1, Light 2, Fan 1, AC 1) on the new layout
                </span>
              </label>

              {uploadLayoutError && (
                <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-medium text-rose-500">
                  {uploadLayoutError}
                </div>
              )}

              <div className={`flex items-center justify-end gap-2 pt-2 border-t ${subHeaderBorder}`}>
                <button
                  type="button"
                  onClick={() => setIsLayoutModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isDark ? 'bg-[#102045] hover:bg-[#172e63] text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!uploadLayoutFile || isUploadingLayout}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingLayout ? 'Adding Layout...' : 'Add & Use Layout'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DemoRoomLabVIEW;
