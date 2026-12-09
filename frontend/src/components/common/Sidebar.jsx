import React from 'react';
import { LayoutDashboard, Map, Settings, Layers, Zap, Thermometer, Users, ShieldCheck } from 'lucide-react';

export function Sidebar({ currentView, onChangeView, summary }) {
  const navItems = [
    { id: 'dashboard', label: 'Custom Dashboard', icon: LayoutDashboard },
    { id: 'floorplan', label: '2D Floor Plan View', icon: Map },
    { id: 'settings', label: 'System & Preferences', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900/60 backdrop-blur border-r border-slate-800 flex flex-col justify-between p-4 hidden lg:flex shrink-0">
      <div className="space-y-6">
        {/* Navigation list */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Building Live Status Widget */}
        {summary && (
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                {summary.building_name || 'BIMS Hub'}
              </span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-400" /> Total Power
                </span>
                <span className="font-semibold text-slate-200">{summary.total_power_kw || 0} kW</span>
              </div>

              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Thermometer className="w-3 h-3 text-cyan-400" /> Avg Temp
                </span>
                <span className="font-semibold text-slate-200">{summary.avg_temp_c || 0} °C</span>
              </div>

              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3 h-3 text-indigo-400" /> Occupancy
                </span>
                <span className="font-semibold text-slate-200">{summary.total_occupants || 0} people</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-500">
        <div className="flex items-center gap-2 mb-1 text-slate-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>BuildIQ Core v1.0</span>
        </div>
        <p className="text-[11px] text-slate-600">Personalized 2D Smart Building Intelligence</p>
      </div>
    </aside>
  );
}

export default Sidebar;
