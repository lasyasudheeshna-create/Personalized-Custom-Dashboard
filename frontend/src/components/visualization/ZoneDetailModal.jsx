import React from 'react';
import { X, Thermometer, Droplets, Wind, Users, Power, Star } from 'lucide-react';
import Badge from '../common/Badge';
import BulbSymbol from '../common/BulbSymbol';
import FanSymbol from '../common/FanSymbol';
import AcSymbol from '../common/AcSymbol';

export function ZoneDetailModal({
  zone,
  onClose,
  onToggleDevice,
  isFavorite = false,
  onToggleFavorite,
  tempUnit = 'C',
}) {
  if (!zone) return null;

  const formatTemp = (tempC) => {
    if (tempUnit === 'F') {
      return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    }
    return `${tempC}°C`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Thermometer className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">{zone.name}</h3>
                <Badge variant="default" size="xs">
                  {zone.code}
                </Badge>
              </div>
              <p className="text-xs text-slate-400">{zone.type || 'Standard Zone'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite && onToggleFavorite(zone.id)}
              className={`p-2 rounded-lg border transition ${
                isFavorite
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorite zones'}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sensor Metrics Grid */}
        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Live Sensor Telemetry
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Temperature */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs">Temp</span>
                  <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="mt-2 text-lg font-bold text-slate-100">
                  {formatTemp(zone.temperature_c)}
                </div>
              </div>

              {/* Humidity */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs">Humidity</span>
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="mt-2 text-lg font-bold text-slate-100">
                  {zone.humidity_pct || 48}%
                </div>
              </div>

              {/* CO2 / Air Quality */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs">CO2</span>
                  <Wind className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="mt-2 text-lg font-bold text-slate-100">
                  {zone.co2_ppm || 450} <span className="text-xs text-slate-400 font-normal">ppm</span>
                </div>
              </div>

              {/* Occupancy */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs">People</span>
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <div className="mt-2 text-lg font-bold text-slate-100">
                  {zone.occupancy || 0}
                </div>
              </div>
            </div>
          </div>

          {/* Actuator Device Controls */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Device Controls
            </h4>
            <div className="space-y-2.5">
              {/* HVAC */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      zone.devices?.hvac
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <AcSymbol className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">Air Conditioning (HVAC)</div>
                    <div className="text-xs text-slate-500">
                      Status: {zone.devices?.hvac ? 'Cooling Active' : 'Powered Off'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onToggleDevice(zone.id, 'hvac', zone.devices?.hvac)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    zone.devices?.hvac
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {zone.devices?.hvac ? 'Turn OFF' : 'Turn ON'}
                </button>
              </div>

              {/* Lighting */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      zone.devices?.lighting
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <BulbSymbol className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">Zone Lighting</div>
                    <div className="text-xs text-slate-500">
                      Status: {zone.devices?.lighting ? 'Illuminated' : 'Lights Off'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onToggleDevice(zone.id, 'lighting', zone.devices?.lighting)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    zone.devices?.lighting
                      ? 'bg-amber-600 text-white hover:bg-amber-500'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {zone.devices?.lighting ? 'Turn OFF' : 'Turn ON'}
                </button>
              </div>

              {/* Air Purifier / Exhaust */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      zone.devices?.ventilation
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <FanSymbol className="w-4 h-4" spinning={Boolean(zone.devices?.ventilation)} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">Ventilation / Purifier</div>
                    <div className="text-xs text-slate-500">
                      Status: {zone.devices?.ventilation ? 'Circulating Air' : 'Standby'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onToggleDevice(zone.id, 'ventilation', zone.devices?.ventilation)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    zone.devices?.ventilation
                      ? 'bg-blue-600 text-white hover:bg-blue-500'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {zone.devices?.ventilation ? 'Turn OFF' : 'Turn ON'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-medium hover:bg-slate-700 transition"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default ZoneDetailModal;
