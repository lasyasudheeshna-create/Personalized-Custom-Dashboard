import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { Power, Thermometer, Sliders, Star } from 'lucide-react';
import BulbSymbol from '../common/BulbSymbol';

export function QuickControls({ zones = [], favoriteZoneIds = [], onSelectZone, onToggleDevice }) {
  const favoriteZones = zones.filter((z) => favoriteZoneIds.includes(z.id));

  return (
    <Card
      title="Personalized Favorite Zones"
      subtitle="Quick controls for your monitored rooms"
      icon={Star}
      badge={<Badge variant="purple" size="xs">Custom Watchlist</Badge>}
    >
      {favoriteZones.length === 0 ? (
        <div className="py-6 text-center text-slate-500 text-xs">
          No favorite zones selected yet. Click on any room in the 2D layout and click the star icon to pin it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {favoriteZones.map((zone) => (
            <div
              key={zone.id}
              className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition"
            >
              <div
                className="cursor-pointer"
                onClick={() => onSelectZone && onSelectZone(zone)}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-200">{zone.name}</span>
                  <Badge variant="default" size="xs">{zone.code}</Badge>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-cyan-400" />
                    {zone.temperature_c}°C
                  </span>
                  <span>👥 {zone.occupancy}</span>
                </div>
              </div>

              {/* Quick Actuator Toggles */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onToggleDevice(zone.id, 'hvac', zone.devices?.hvac)}
                  title="Toggle HVAC"
                  className={`p-2 rounded-lg border transition ${
                    zone.devices?.hvac
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onToggleDevice(zone.id, 'lighting', zone.devices?.lighting)}
                  title="Toggle Lighting"
                  className={`p-2 rounded-lg border transition ${
                    zone.devices?.lighting
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}
                >
                  <BulbSymbol className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default QuickControls;
