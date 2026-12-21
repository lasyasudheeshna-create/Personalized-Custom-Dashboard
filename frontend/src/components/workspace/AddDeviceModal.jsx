import React, { useState } from 'react';
import { X, Plus, Thermometer } from 'lucide-react';
import BulbSymbol from '../common/BulbSymbol';
import FanSymbol from '../common/FanSymbol';
import AcSymbol from '../common/AcSymbol';

const DEVICE_TYPES = [
  {
    id: 'lighting',
    label: 'Light',
    icon: BulbSymbol,
    description: 'Auto-named L1, L2, L3...',
    color: 'text-amber-400 bg-[#2d210b] border-amber-700/60',
  },
  {
    id: 'hvac',
    label: 'AC',
    icon: AcSymbol,
    description: 'Air Conditioner unit',
    color: 'text-sky-400 bg-[#0f2754] border-blue-700/60',
  },
  {
    id: 'fan',
    label: 'Fan',
    icon: FanSymbol,
    description: 'Auto-named F1, F2, F3...',
    color: 'text-teal-300 bg-[#0c2f33] border-teal-700/60',
  },
  {
    id: 'temperature',
    label: 'Temperature Sensor',
    icon: Thermometer,
    description: 'Thermal monitor',
    color: 'text-cyan-400 bg-[#0e2448] border-cyan-700/60',
  },
];

function getNextAutoName(zones, zoneId, deviceType) {
  const zone = zones.find((z) => z.id === zoneId) || zones[0];
  const apps = zone?.appliances || [];
  if (deviceType === 'lighting') {
    const count = apps.filter((a) => (a.type || '').toLowerCase() === 'light' || (a.name || '').toLowerCase().startsWith('light')).length;
    return `L${count + 1}`;
  }
  if (deviceType === 'fan') {
    const count = apps.filter((a) => (a.type || '').toLowerCase() === 'fan' || (a.name || '').toLowerCase().startsWith('fan') || (a.name || '').toLowerCase().startsWith('exhaust')).length;
    return `F${count + 1}`;
  }
  return '';
}

export function AddDeviceModal({
  isOpen,
  onClose,
  zones = [],
  onAddDevice,
  activeFloorName = 'Floor',
}) {
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState('lighting');
  const [selectedZoneId, setSelectedZoneId] = useState(zones[0]?.id || '');
  const [status, setStatus] = useState('active');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync default zone if changed
  React.useEffect(() => {
    if (zones.length > 0 && !selectedZoneId) {
      setSelectedZoneId(zones[0].id);
    }
  }, [zones, selectedZoneId]);

  // Auto-suggest L1, L2, L3... or F1, F2, F3... when opening or changing type/zone
  React.useEffect(() => {
    if (!isOpen) return;
    const suggested = getNextAutoName(zones, selectedZoneId, selectedType);
    if (suggested) {
      setName(suggested);
    } else if (/^[LF]\d+$/i.test(name.trim())) {
      setName('');
    }
  }, [isOpen, selectedType, selectedZoneId, zones]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddDevice({
        name: name.trim(),
        type: selectedType,
        zone_id: selectedZoneId || zones[0]?.id,
        floor_id: 'floor-1',
        status: status,
      });
      // Reset form
      setName('');
      onClose();
    } catch (err) {
      console.error('Failed to add device:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-[#0c1836] border border-[#1e3466] rounded-2xl shadow-2xl overflow-hidden text-white">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1b2f5c] bg-[#091226]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Add New IoT Device</h3>
              <p className="text-xs text-slate-400">Deploy a smart device to {activeFloorName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Device Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Device Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Room 3 Auxiliary AC, Smart Fan 2"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white placeholder:text-slate-500 focus:border-blue-500 transition"
              style={{ outline: 'none' }}
            />
          </div>

          {/* Device Type Grid */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Select Device Type
            </label>
            <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {DEVICE_TYPES.map((type) => {
                const Icon = type.icon;
                const isSelected = selectedType === type.id;
                return (
                  <div
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-blue-500 bg-[#142858] shadow-sm'
                        : 'border-[#1b2f5c] bg-[#0d1936] hover:border-blue-600/50 hover:bg-[#102046]'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg border shrink-0 ${type.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white leading-tight truncate">
                        {type.label}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                        {type.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Target Zone & Initial State */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Target Room / Zone
              </label>
              <select
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white focus:border-blue-500 transition"
                style={{ outline: 'none' }}
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id} className="bg-[#0f1d40] text-white">
                    {z.name} ({z.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Initial State
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('active')}
                  className={`py-2 px-3 text-xs font-medium rounded-xl border transition flex items-center justify-center gap-1.5 ${
                    status === 'active'
                      ? 'bg-[#063325] text-emerald-300 border-[#0f6b4f] font-semibold'
                      : 'bg-[#0d1936] text-slate-400 border-[#1b2f5c] hover:bg-[#102046]'
                  }`}
                  style={{ outline: 'none' }}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>Active</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('inactive')}
                  className={`py-2 px-3 text-xs font-medium rounded-xl border transition flex items-center justify-center gap-1.5 ${
                    status === 'inactive'
                      ? 'bg-[#1a2542] text-slate-300 border-[#263760] font-semibold'
                      : 'bg-[#0d1936] text-slate-400 border-[#1b2f5c] hover:bg-[#102046]'
                  }`}
                  style={{ outline: 'none' }}
                >
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  <span>Inactive</span>
                </button>
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-[#1b2f5c] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#101c3d] hover:bg-[#152550] rounded-xl transition"
              style={{ outline: 'none' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl transition shadow-md shadow-blue-600/30 disabled:opacity-50 flex items-center gap-1.5"
              style={{ outline: 'none' }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Deploying...' : 'Deploy to 2D Plan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddDeviceModal;
