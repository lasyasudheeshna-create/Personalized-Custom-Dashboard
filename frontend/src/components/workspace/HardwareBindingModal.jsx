import React, { useState, useEffect } from 'react';
import { X, Cpu, Check, Trash2 } from 'lucide-react';

export function HardwareBindingModal({
  isOpen,
  onClose,
  zones = [],
  onUpdateApplianceHardware,
}) {
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [selectedAppId, setSelectedAppId] = useState('');
  const [hwId, setHwId] = useState('');
  const [hwUdId, setHwUdId] = useState('');
  const [hwSwitchNo, setHwSwitchNo] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[0];
  const appliances = selectedZone?.appliances || [];
  const selectedApp = appliances.find((a) => a.id === selectedAppId) || appliances[0];

  useEffect(() => {
    if (!isOpen) return;
    if (zones.length > 0 && !zones.some((z) => z.id === selectedZoneId)) {
      setSelectedZoneId(zones[0].id);
    }
    setFeedback('');
  }, [isOpen, zones, selectedZoneId]);

  useEffect(() => {
    if (!selectedZone) return;
    const apps = selectedZone.appliances || [];
    if (apps.length > 0 && !apps.some((a) => a.id === selectedAppId)) {
      setSelectedAppId(apps[0].id);
    }
  }, [selectedZone, selectedAppId]);

  useEffect(() => {
    if (!selectedApp) return;
    const hw = selectedApp.hardware;
    setHwId(hw?.id || '');
    setHwUdId(hw?.ud_id || '');
    setHwSwitchNo(hw?.switch_no !== undefined && hw?.switch_no !== null ? String(hw.switch_no) : '');
    setFeedback('');
  }, [selectedApp?.id, selectedApp?.hardware]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedZone || !selectedApp) return;
    if (!hwId.trim() || !hwUdId.trim() || hwSwitchNo === '') return;

    setIsSaving(true);
    setFeedback('');
    try {
      await onUpdateApplianceHardware(selectedZone.id, selectedApp.id, {
        id: hwId.trim(),
        ud_id: hwUdId.trim(),
        switch_no: Number(hwSwitchNo),
      });
      setFeedback(`Linked ${selectedApp.name} in ${selectedZone.name} to switch #${hwSwitchNo}.`);
    } catch (err) {
      setFeedback(err?.message || 'Failed to save hardware binding.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    if (!selectedZone || !selectedApp) return;
    setIsSaving(true);
    setFeedback('');
    try {
      await onUpdateApplianceHardware(selectedZone.id, selectedApp.id, null);
      setHwId('');
      setHwUdId('');
      setHwSwitchNo('');
      setFeedback(`Cleared hardware binding for ${selectedApp.name}.`);
    } catch (err) {
      setFeedback(err?.message || 'Failed to clear binding.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-[#0c1836] border border-[#1e3466] rounded-2xl shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1b2f5c] bg-[#091226]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-600 text-white flex items-center justify-center shadow-md">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Bind Hardware Switch (Feturtles API)</h3>
              <p className="text-xs text-slate-400">
                Link a room device to http://10.4.21.219:8611/api/feturtles/devices/execute
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Room / Zone
              </label>
              <select
                value={selectedZone?.id || ''}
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
                Device
              </label>
              <select
                value={selectedApp?.id || ''}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white focus:border-blue-500 transition"
                style={{ outline: 'none' }}
              >
                {appliances.map((app) => (
                  <option key={app.id} value={app.id} className="bg-[#0f1d40] text-white">
                    {app.name} {app.hardware ? `(Switch #${app.hardware.switch_no})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 p-3.5 rounded-xl border border-[#1b2f5c] bg-[#091226]">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Device ID (id)
              </label>
              <input
                type="text"
                required
                value={hwId}
                onChange={(e) => setHwId(e.target.value)}
                placeholder="e.g. 6a7c09385a4f7f2d0fe70d26"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white placeholder:text-slate-500 focus:border-cyan-500 transition font-mono"
                style={{ outline: 'none' }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Controller UD ID (ud_id)
                </label>
                <input
                  type="text"
                  required
                  value={hwUdId}
                  onChange={(e) => setHwUdId(e.target.value)}
                  placeholder="e.g. 6a7c09385a4f7f2d0fe70d20"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white placeholder:text-slate-500 focus:border-cyan-500 transition font-mono"
                  style={{ outline: 'none' }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Switch No
                </label>
                <input
                  type="number"
                  required
                  value={hwSwitchNo}
                  onChange={(e) => setHwSwitchNo(e.target.value)}
                  placeholder="e.g. 2"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#1e3262] bg-[#0f1d40] text-white placeholder:text-slate-500 focus:border-cyan-500 transition font-mono"
                  style={{ outline: 'none' }}
                />
              </div>
            </div>
          </div>

          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-[#0b2347] border border-cyan-700/60 text-xs text-cyan-200">
              {feedback}
            </div>
          )}

          <div className="pt-2 border-t border-[#1b2f5c] flex items-center justify-between gap-2.5">
            {selectedApp?.hardware ? (
              <button
                type="button"
                onClick={handleClear}
                disabled={isSaving}
                className="px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-700/60 rounded-xl transition flex items-center gap-1.5"
                style={{ outline: 'none' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Unbind</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#101c3d] hover:bg-[#152550] rounded-xl transition"
                style={{ outline: 'none' }}
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSaving || !hwId.trim() || !hwUdId.trim() || hwSwitchNo === ''}
                className="px-4 py-2 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition shadow-md shadow-cyan-600/30 disabled:opacity-50 flex items-center gap-1.5"
                style={{ outline: 'none' }}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Binding'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default HardwareBindingModal;
