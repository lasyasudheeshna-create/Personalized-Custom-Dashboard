import React from 'react';
import { Zap, Thermometer, Users, Wind, Cpu, RefreshCw, AlertCircle } from 'lucide-react';
import MetricCard from '../components/dashboard/MetricCard';
import QuickControls from '../components/dashboard/QuickControls';
import FloorPlan2D from '../components/visualization/FloorPlan2D';
import ZoneDetailModal from '../components/visualization/ZoneDetailModal';

export function DashboardPage({
  summary,
  activeFloor,
  selectedZone,
  setSelectedZone,
  onToggleDevice,
  preferences,
  onToggleFavoriteZone,
  backendConnected,
  onRetryConnect,
}) {
  const pinnedMetrics = preferences?.pinnedMetrics || ['energy', 'temperature', 'occupancy', 'air_quality'];
  const tempUnit = preferences?.tempUnit || 'C';

  // Format temperature
  const formatTemp = (tempC) => {
    if (!tempC) return '--';
    if (tempUnit === 'F') {
      return `${Math.round((tempC * 9) / 5 + 32)}`;
    }
    return `${tempC}`;
  };

  return (
    <div className="space-y-6">
      {/* Backend connection alert banner if offline */}
      {!backendConnected && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>FastAPI backend is offline:</strong> Start the FastAPI server on port 8000 to enable real-time telemetry and device controls. Showing cached/mock layout.
            </span>
          </div>
          <button
            onClick={onRetryConnect}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold border border-amber-500/30 transition shrink-0"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Pinned Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {pinnedMetrics.includes('energy') && (
          <MetricCard
            title="Total Building Power"
            value={summary?.total_power_kw || '142.8'}
            unit="kW"
            subtitle="Smart Meter Active"
            icon={Zap}
            badgeText="Optimal"
            badgeVariant="success"
            accentColor="amber"
          />
        )}

        {pinnedMetrics.includes('temperature') && (
          <MetricCard
            title="Avg Temperature"
            value={formatTemp(summary?.avg_temp_c || 22.4)}
            unit={tempUnit === 'F' ? '°F' : '°C'}
            subtitle="HVAC Thermostats"
            icon={Thermometer}
            badgeText="Comfort Band"
            badgeVariant="info"
            accentColor="blue"
          />
        )}

        {pinnedMetrics.includes('occupancy') && (
          <MetricCard
            title="Building Occupancy"
            value={summary?.total_occupants || '84'}
            unit="people"
            subtitle="PIR & BLE Sensors"
            icon={Users}
            badgeText="Active"
            badgeVariant="purple"
            accentColor="purple"
          />
        )}

        {pinnedMetrics.includes('air_quality') && (
          <MetricCard
            title="Air Quality (CO2)"
            value={summary?.avg_co2_ppm || '485'}
            unit="ppm"
            subtitle="IAQ Sensors Healthy"
            icon={Wind}
            badgeText="Good"
            badgeVariant="success"
            accentColor="emerald"
          />
        )}

        {pinnedMetrics.includes('devices') && (
          <MetricCard
            title="Connected Devices"
            value={summary?.active_devices_count || '64'}
            unit="online"
            subtitle="Actuators & Sensors"
            icon={Cpu}
            badgeText="100% Up"
            badgeVariant="success"
            accentColor="indigo"
          />
        )}
      </div>

      {/* 2D Smart Building Floor Plan */}
      {preferences?.show2DVisualization !== false && (
        <FloorPlan2D
          floor={activeFloor}
          selectedZone={selectedZone}
          onSelectZone={setSelectedZone}
          tempUnit={tempUnit}
        />
      )}

      {/* Personalized Favorite Zones Watchlist */}
      {preferences?.showQuickControls !== false && activeFloor && (
        <QuickControls
          zones={activeFloor.zones || []}
          favoriteZoneIds={preferences.favoriteZones || []}
          onSelectZone={setSelectedZone}
          onToggleDevice={onToggleDevice}
        />
      )}

      {/* Zone Detail Modal when clicked */}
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

export default DashboardPage;
