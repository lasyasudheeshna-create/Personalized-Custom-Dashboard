import React, { useEffect, useRef, useState } from 'react';
import { Map, Plus, X } from 'lucide-react';
import { vectorizeFloorPlan } from '../../utils/vectorizeFloorPlan';

export function AddRoomModal({ isOpen, onClose, onAddRoom, activeFloorName = 'Floor' }) {
  const [name, setName] = useState('');
  const [layoutFile, setLayoutFile] = useState(null);
  const [vectorSvg, setVectorSvg] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingLayout, setIsProcessingLayout] = useState(false);
  const vectorizationRequestRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      vectorizationRequestRef.current += 1;
      setName('');
      setLayoutFile(null);
      setVectorSvg('');
      setError('');
      setIsProcessingLayout(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!vectorSvg) {
      setPreviewUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(new Blob([vectorSvg], { type: 'image/svg+xml' }));
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [vectorSvg]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const roomName = name.trim();
    if (roomName.length < 2) {
      setError('Enter a room name with at least 2 characters.');
      return;
    }
    if (!layoutFile || !vectorSvg) {
      setError('Upload a 2D room plan image to continue.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const vectorFile = new Blob([vectorSvg], { type: 'image/svg+xml' });
      await onAddRoom(roomName, vectorFile);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Unable to add this room.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#1e3466] bg-[#0c1836] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1b2f5c] bg-[#091226] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-[#0d224d] text-cyan-300">
              <Map className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Add Room</h2>
              <p className="text-xs text-slate-400">{activeFloorName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close add room dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label htmlFor="new-room-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Room name
            </label>
            <input
              id="new-room-name"
              autoFocus
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. SCRC Room 7"
              className="w-full rounded-xl border border-[#1e3262] bg-[#0f1d40] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500"
            />
          </div>

          <div>
            <label htmlFor="new-room-layout" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              2D room plan <span className="text-rose-400">*</span>
            </label>
            <input
              id="new-room-layout"
              type="file"
              required
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              disabled={isProcessingLayout}
              onChange={async (event) => {
                const file = event.target.files?.[0] || null;
                const requestId = ++vectorizationRequestRef.current;
                if (!file) {
                  setLayoutFile(null);
                  setVectorSvg('');
                  return;
                }
                if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
                  setError('Choose a PNG, JPG, WebP, or SVG floor-plan image.');
                  event.target.value = '';
                  setLayoutFile(null);
                  setVectorSvg('');
                  return;
                }
                if (file.size > 10 * 1024 * 1024) {
                  setError('The floor-plan image must be 10 MB or smaller.');
                  event.target.value = '';
                  setLayoutFile(null);
                  setVectorSvg('');
                  return;
                }
                setError('');
                setLayoutFile(file);
                setVectorSvg('');
                setIsProcessingLayout(true);
                try {
                  const svg = await vectorizeFloorPlan(file);
                  if (svg.length > 10 * 1024 * 1024) {
                    throw new Error('The converted plan is too large. Choose a simpler or smaller image.');
                  }
                  if (requestId === vectorizationRequestRef.current) {
                    setVectorSvg(svg);
                  }
                } catch (err) {
                  if (requestId === vectorizationRequestRef.current) {
                    setError(err?.message || 'Unable to convert this room plan.');
                    setLayoutFile(null);
                  }
                } finally {
                  if (requestId === vectorizationRequestRef.current) {
                    setIsProcessingLayout(false);
                  }
                }
              }}
              className="block w-full cursor-pointer rounded-xl border border-[#1e3262] bg-[#0f1d40] text-xs text-slate-300 file:mr-3 file:border-0 file:bg-[#142858] file:px-3 file:py-2.5 file:font-semibold file:text-cyan-300 hover:file:bg-[#1a3268]"
            />
            <p className="mt-1.5 text-[11px] text-slate-400">
              Upload a PNG, JPG, WebP, or SVG plan (max 10 MB). It will be traced into vector shapes in the same SCRC 2D blueprint style.
            </p>
            {isProcessingLayout && (
              <p className="mt-2 text-[11px] font-semibold text-cyan-300" role="status">
                Converting plan to a 2D blueprint...
              </p>
            )}
            {previewUrl && (
              <div className="mt-3 rounded-xl border border-[#1b2f5c] bg-[#071026] p-2.5">
                <div className="relative overflow-hidden rounded-lg border border-[#1b3469] bg-[#09142b] p-2">
                  <div
                    className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(56,189,248,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,.12) 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  />
                  <img
                    src={previewUrl}
                    alt="Preview of generated room blueprint"
                    className="relative h-44 w-full object-contain"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="truncate text-[11px] text-slate-400">{layoutFile.name}</p>
                  <span className="shrink-0 rounded-md border border-cyan-700/50 bg-cyan-950/40 px-2 py-1 text-[10px] font-semibold text-cyan-300">
                    2D Blueprint Preview
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-rose-700/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-[#1b2f5c] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#101c3d] px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-[#152550] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isProcessingLayout || name.trim().length < 2 || !layoutFile || !vectorSvg}
              className="flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-cyan-500 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {isSubmitting ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddRoomModal;
