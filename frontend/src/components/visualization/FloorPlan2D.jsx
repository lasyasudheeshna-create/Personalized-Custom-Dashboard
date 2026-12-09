import React, { useState } from 'react';
import { Thermometer, Users, Wind, Zap, CheckCircle2, AlertTriangle } from 'lucide-react';
import Badge from '../common/Badge';

export function FloorPlan2D({ floor, selectedZone, onSelectZone, tempUnit = 'C' }) {
  const [hoveredZoneId, setHoveredZoneId] = useState(null);

  if (!floor) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800">
        <p>No floor data available</p>
      </div>
    );
  }

  const { zones = [], width = 800, height = 480, name = 'Floor' } = floor;

  // Temperature color scale helper
  const getTempColor = (tempC) => {
    if (tempC >= 25) return { fill: 'rgba(239, 68, 68, 0.18)', stroke: '#ef4444', text: '#fca5a5' }; // warm
    if (tempC >= 23) return { fill: 'rgba(245, 158, 11, 0.18)', stroke: '#f59e0b', text: '#fcd34d' }; // mild
    if (tempC >= 20) return { fill: 'rgba(16, 185, 129, 0.18)', stroke: '#10b981', text: '#6ee7b7' }; // optimal
    return { fill: 'rgba(59, 130, 246, 0.18)', stroke: '#3b82f6', text: '#93c5fd' }; // cool
  };

  const formatTemp = (tempC) => {
    if (tempUnit === 'F') {
      return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    }
    return `${tempC}°C`;
  };

  return (
    <div className="space-y-4">
      {/* 2D Canvas Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-200">{name} - 2D Interactive Layout</span>
          <Badge variant="info" size="xs">
            {zones.length} Monitored Zones
          </Badge>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-500/40 border border-blue-400"></span>
            <span>Cool (&lt;20°C)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-500/40 border border-emerald-400"></span>
            <span>Comfort (20-23°C)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-500/40 border border-amber-400"></span>
            <span>Warm (23-25°C)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-rose-500/40 border border-rose-400"></span>
            <span>High (&gt;25°C)</span>
          </div>
        </div>
      </div>

      {/* SVG 2D Visualization Container */}
      <div className="relative bg-slate-950 rounded-xl border border-slate-800 p-4 overflow-hidden shadow-2xl">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[560px] select-none"
        >
          <defs>
            {/* Grid Pattern */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" />
            </pattern>
            {/* Active zone glow filter */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width={width} height={height} fill="url(#grid)" />

          {/* Building Outer Perimeter */}
          <rect
            x="15"
            y="15"
            width={width - 30}
            height={height - 30}
            fill="none"
            stroke="#334155"
            strokeWidth="3"
            rx="12"
          />

          {/* Hallway / Corridors */}
          <rect
            x="30"
            y={height / 2 - 25}
            width={width - 60}
            height="50"
            fill="rgba(30, 41, 59, 0.4)"
            stroke="#1e293b"
            strokeDasharray="4 4"
          />
          <text
            x={width / 2}
            y={height / 2 + 4}
            fill="#475569"
            fontSize="11"
            fontWeight="600"
            textAnchor="middle"
            letterSpacing="2"
          >
            MAIN CORRIDOR / PASSAGE
          </text>

          {/* Rooms / Zones */}
          {zones.map((zone) => {
            const isSelected = selectedZone?.id === zone.id;
            const isHovered = hoveredZoneId === zone.id;
            const colorScheme = getTempColor(zone.temperature_c);

            return (
              <g
                key={zone.id}
                onClick={() => onSelectZone(zone)}
                onMouseEnter={() => setHoveredZoneId(zone.id)}
                onMouseLeave={() => setHoveredZoneId(null)}
                className="cursor-pointer transition-all duration-200"
              >
                {/* Zone Boundary Box */}
                <rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.w}
                  height={zone.h}
                  rx="8"
                  fill={isSelected ? 'rgba(59, 130, 246, 0.28)' : colorScheme.fill}
                  stroke={isSelected ? '#38bdf8' : isHovered ? '#ffffff' : colorScheme.stroke}
                  strokeWidth={isSelected ? '2.5' : isHovered ? '2' : '1.2'}
                  filter={isSelected ? 'url(#glow)' : undefined}
                />

                {/* Zone Header / Code */}
                <rect
                  x={zone.x + 8}
                  y={zone.y + 8}
                  width={zone.w - 16}
                  height="22"
                  rx="4"
                  fill="rgba(15, 23, 42, 0.7)"
                />
                <text
                  x={zone.x + 16}
                  y={zone.y + 23}
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="bold"
                >
                  {zone.name}
                </text>
                <text
                  x={zone.x + zone.w - 16}
                  y={zone.y + 23}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="end"
                >
                  {zone.code}
                </text>

                {/* Sensor Metrics Inside Zone */}
                {/* Temperature */}
                <g transform={`translate(${zone.x + 16}, ${zone.y + 48})`}>
                  <circle cx="6" cy="6" r="4" fill={colorScheme.stroke} opacity="0.8" />
                  <text x="16" y="9" fill={colorScheme.text} fontSize="12" fontWeight="bold">
                    {formatTemp(zone.temperature_c)}
                  </text>
                </g>

                {/* Occupancy */}
                <g transform={`translate(${zone.x + 16}, ${zone.y + 72})`}>
                  <text x="0" y="9" fill="#94a3b8" fontSize="11">
                    👥 {zone.occupancy} {zone.occupancy === 1 ? 'person' : 'people'}
                  </text>
                </g>

                {/* Active Devices Indicators (HVAC, Lights) */}
                <g transform={`translate(${zone.x + 16}, ${zone.y + zone.h - 22})`}>
                  {/* HVAC status */}
                  <rect
                    x="0"
                    y="0"
                    width="44"
                    height="16"
                    rx="3"
                    fill={zone.devices?.hvac ? 'rgba(16, 185, 129, 0.25)' : 'rgba(71, 85, 105, 0.3)'}
                    stroke={zone.devices?.hvac ? '#10b981' : '#475569'}
                    strokeWidth="0.8"
                  />
                  <text
                    x="22"
                    y="11"
                    textAnchor="middle"
                    fill={zone.devices?.hvac ? '#6ee7b7' : '#94a3b8'}
                    fontSize="9"
                    fontWeight="600"
                  >
                    AC {zone.devices?.hvac ? 'ON' : 'OFF'}
                  </text>

                  {/* Lights status */}
                  <rect
                    x="50"
                    y="0"
                    width="44"
                    height="16"
                    rx="3"
                    fill={zone.devices?.lighting ? 'rgba(245, 158, 11, 0.25)' : 'rgba(71, 85, 105, 0.3)'}
                    stroke={zone.devices?.lighting ? '#f59e0b' : '#475569'}
                    strokeWidth="0.8"
                  />
                  <text
                    x="72"
                    y="11"
                    textAnchor="middle"
                    fill={zone.devices?.lighting ? '#fcd34d' : '#94a3b8'}
                    fontSize="9"
                    fontWeight="600"
                  >
                    LT {zone.devices?.lighting ? 'ON' : 'OFF'}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Tip at bottom of canvas */}
        <div className="mt-2 text-center text-slate-400 text-xs">
          💡 Click any room or zone on the 2D layout to view live sensors and toggle smart actuators.
        </div>
      </div>
    </div>
  );
}

export default FloorPlan2D;
