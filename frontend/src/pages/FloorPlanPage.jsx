import React from 'react';
import FloorPlan2D from '../components/visualization/FloorPlan2D';
import ZoneDetailModal from '../components/visualization/ZoneDetailModal';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { Layers, MapPin, Power, Lightbulb } from 'lucide-react';

export function FloorPlanPage({
  floors = [],
  activeFloor,
  selectedZone,
  setSelectedZone,
  onSelectFloor,
  onToggleDevice,
  preferences,
  onToggleFavoriteZone,
}) {
  const tempUnit = preferences?.tempUnit || 'C';

  return (
    <div className="space-y-6">
      {/* Floor selection bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-3">
          <Layers className="w-5 h-5 text-blue-400" />
          <div>
            <h2 className="text-sm font-semibold text-white">Select Floor Plan</h2>
            <p className="text-xs text-slate-400">Navigate 2D layouts for monitored floors</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {floors.map((fl) => (
            <button
              key={fl.id}
              onClick={() => onSelectFloor(fl.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeFloor?.id === fl.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {fl.name}
            </button>
          ))}
        </div>
      </div>

      {/* 2D Floor Plan Canvas */}
      <FloorPlan2D
        floor={activeFloor}
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
        tempUnit={tempUnit}
      />

      {/* Zone summary grid */}
      {activeFloor && (
        <Card
          title={`${activeFloor.name} Zone Directory`}
          subtitle="Click on any zone to inspect sensor data and toggle controls"
          icon={MapPin}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {activeFloor.zones?.map((zone) => {
              const isSelected = selectedZone?.id === zone.id;
              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'bg-blue-600/15 border-blue-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-xs text-slate-100">{zone.name}</span>
                    <Badge variant="default" size="xs">
                      {zone.code}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center justify-between">
                    <span>Temp: {zone.temperature_c}°C</span>
                    <span>Occ: {zone.occupancy}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{zone.type}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${zone.devices?.hvac ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                      <span className={`w-2 h-2 rounded-full ${zone.devices?.lighting ? 'bg-amber-400' : 'bg-slate-600'}`}></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Modal */}
      {selectedZone && (
        <ZoneDetailModal
          zone={selectedZone}
          onClose={() => setSelectedZone(null)}
          onToggleDevice={onToggleDevice}
          isFavorite={preferences?.favoriteZones?.includes(selectedZone.id)}
          onToggleFavorite={onToggleFavoriteZone}
          tempUnit={tempUnit}
        />
      )}
    </div>
  );
}

export default FloorPlanPage;
