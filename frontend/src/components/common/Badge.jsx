import React from 'react';

const VARIANTS = {
  default: 'bg-slate-800 text-slate-300 border-slate-700',
  success: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50',
  warning: 'bg-amber-950/70 text-amber-300 border-amber-700/50',
  danger: 'bg-rose-950/70 text-rose-300 border-rose-700/50',
  info: 'bg-blue-950/70 text-blue-300 border-blue-700/50',
  purple: 'bg-purple-950/70 text-purple-300 border-purple-700/50',
};

export function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  const sizeClasses = size === 'xs' ? 'px-1.5 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';
  const variantClass = VARIANTS[variant] || VARIANTS.default;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${sizeClasses} ${variantClass} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
