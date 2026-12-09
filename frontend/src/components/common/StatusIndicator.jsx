import React from 'react';

const COLORS = {
  online: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]',
  offline: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]',
  warning: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]',
  idle: 'bg-slate-400',
};

export function StatusIndicator({ status = 'online', label, pulse = true, className = '' }) {
  const dotColor = COLORS[status] || COLORS.online;

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-2.5 w-2.5">
        {pulse && status === 'online' && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        )}
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${dotColor}`}></span>
      </span>
      {label && <span className="text-xs text-slate-300 font-medium">{label}</span>}
    </div>
  );
}

export default StatusIndicator;
