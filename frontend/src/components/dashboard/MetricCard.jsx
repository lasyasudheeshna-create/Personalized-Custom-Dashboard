import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';

export function MetricCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  badgeText,
  badgeVariant = 'success',
  trendText,
  accentColor = 'blue',
}) {
  const colorMap = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  const accentClass = colorMap[accentColor] || colorMap.blue;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden transition-all hover:border-slate-700">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
            {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
          </div>
        </div>

        {Icon && (
          <div className={`p-3 rounded-xl border ${accentClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || trendText || badgeText) && (
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
          {subtitle && <span className="text-slate-400 truncate max-w-[160px]">{subtitle}</span>}
          {trendText && <span className="text-slate-300 font-medium">{trendText}</span>}
          {badgeText && (
            <Badge variant={badgeVariant} size="xs">
              {badgeText}
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}

export default MetricCard;
