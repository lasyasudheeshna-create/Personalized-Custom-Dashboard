import React from 'react';
import { X, Check, RotateCcw, Sliders, Eye, Thermometer, Star } from 'lucide-react';

export function CustomizerDrawer({
  isOpen,
  onClose,
  preferences,
  onUpdatePreference,
  onTogglePinnedMetric,
  onReset,
  isSaving,
  availableZones = [],
}) {
  if (!isOpen) return null;

  const ALL_METRICS = [
    { id: 'energy', label: 'Energy Consumption (kW)', desc: 'Real-time building electrical load' },
    { id: 'temperature', label: 'Average Temperature', desc: 'Building-wide mean thermal sensor state' },
    { id: 'occupancy', label: 'Total Occupancy', desc: 'Total headcount across monitored zones' },
    { id: 'air_quality', label: 'Air Quality (CO2 Index)', desc: 'Indoor air quality and ventilation health' },
    { id: 'devices', label: 'Active Smart Devices', desc: 'Active HVAC & Lighting actuator counts' },
  ];

  const pinned = preferences.pinnedMetrics || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-slate-100 text-sm">Personalize Dashboard</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Temperature Unit */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
              Temperature Unit
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdatePreference('tempUnit', 'C')}
                className={`py-2 px-3 text-xs font-medium rounded-xl border transition ${
                  preferences.tempUnit === 'C'
                    ? 'bg-blue-600/20 text-blue-300 border-blue-500/50'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:bg-slate-700'
                }`}
              >
                Celsius (°C)
              </button>
              <button
                onClick={() => onUpdatePreference('tempUnit', 'F')}
                className={`py-2 px-3 text-xs font-medium rounded-xl border transition ${
                  preferences.tempUnit === 'F'
                    ? 'bg-blue-600/20 text-blue-300 border-blue-500/50'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:bg-slate-700'
                }`}
              >
                Fahrenheit (°F)
              </button>
            </div>
          </div>

          {/* Pinned Metric Cards Selection */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
              Select Metric Widgets
            </label>
            <p className="text-xs text-slate-500 mb-3">Choose which KPI cards appear on your dashboard</p>

            <div className="space-y-2">
              {ALL_METRICS.map((metric) => {
                const isSelected = pinned.includes(metric.id);
                return (
                  <div
                    key={metric.id}
                    onClick={() => onTogglePinnedMetric(metric.id)}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-blue-600/10 border-blue-500/40 text-slate-100'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-medium">{metric.label}</div>
                      <div className="text-[11px] text-slate-500">{metric.desc}</div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'border-slate-700 bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Layout Toggles */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
              Sections & Views
            </label>
            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800 cursor-pointer">
                <span className="text-xs text-slate-300">Show 2D Floor Plan Layout</span>
                <input
                  type="checkbox"
                  checked={preferences.show2DVisualization}
                  onChange={(e) => onUpdatePreference('show2DVisualization', e.target.checked)}
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800 cursor-pointer">
                <span className="text-xs text-slate-300">Show Favorite Zones Watchlist</span>
                <input
                  type="checkbox"
                  checked={preferences.showQuickControls}
                  onChange={(e) => onUpdatePreference('showQuickControls', e.target.checked)}
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to default</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition shadow-md shadow-blue-600/20"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomizerDrawer;
