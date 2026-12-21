import React, { useEffect } from 'react';
import { LayoutGrid, X, MapPin, Cpu } from 'lucide-react';
import BulbSymbol from './BulbSymbol';

/**
 * Collapsible left hamburger navigation drawer matching the Overview / Demo Room layout.
 */
export function HamburgerDrawer({
  isOpen,
  onClose,
  activeSection, // 'overview' | 'demo' | zone.id
  zones = [],
  onSelectOverview,
  onSelectDemoRoom,
  onSelectZone,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navItemClass = (isActive) =>
    `w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm transition-all cursor-pointer ${
      isActive
        ? 'bg-[#163268] text-white font-bold shadow-md shadow-blue-950/50 border border-cyan-500/30'
        : 'text-slate-300 hover:text-white hover:bg-[#132956] font-medium border border-transparent'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity"
        aria-hidden="true"
      />

      {/* Deep-Navy Left Navigation Drawer */}
      <aside
        aria-label="Primary Navigation"
        className="relative z-10 w-72 max-w-[85vw] h-full bg-[#0f234b] border-r border-[#1f3d7a] shadow-2xl flex flex-col justify-between p-4"
      >
        <div className="space-y-5 overflow-y-auto pr-1">
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#1d3970]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-300">
                Navigation
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#19356b] transition"
              title="Close Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Menu Items matching Overview + Demo Room */}
          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                onSelectOverview();
                onClose();
              }}
              className={navItemClass(activeSection === 'overview')}
            >
              <span className="flex items-center gap-3">
                <LayoutGrid className="w-5 h-5 text-cyan-300 shrink-0" />
                <span>Overview</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectDemoRoom();
                onClose();
              }}
              className={navItemClass(activeSection === 'demo')}
            >
              <span className="flex items-center gap-3">
                <BulbSymbol className="w-5 h-5 text-amber-300 shrink-0" />
                <span>Demo Room</span>
              </span>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                <Cpu className="w-3 h-3" />
                <span>LabVIEW</span>
              </span>
            </button>
          </nav>

          {/* Divider + Quick Room Access */}
          {zones.length > 0 && (
            <div className="pt-4 border-t border-[#1d3970] space-y-2">
              <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                SCRC Rooms
              </div>
              <div className="space-y-1">
                {zones.map((zone) => {
                  const isActive = activeSection === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        onSelectZone(zone);
                        onClose();
                      }}
                      className={navItemClass(isActive)}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="truncate">{zone.name}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {zone.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="pt-3 border-t border-[#1d3970] text-[11px] text-slate-400 px-2 flex items-center justify-between">
          <span>BuildIQ • LabVIEW Sync</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        </div>
      </aside>
    </div>
  );
}

export default HamburgerDrawer;
