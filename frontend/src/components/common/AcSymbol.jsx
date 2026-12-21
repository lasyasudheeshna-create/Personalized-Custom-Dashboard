import React from 'react';

/**
 * Custom minimalist flat-vector wall-mounted split AC symbol matching the user's template:
 * - Wide rounded chassis with top bezel line & 3 stacked right indicator dots
 * - Bottom air outlet vent with horizontal louver bar
 * - Three wavy vertical cool-airflow ribbons below the vent
 */
export function AcSymbol({ className = 'w-4 h-4', size }) {
  const iconDim = size || 24;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={iconDim}
      height={iconDim}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Main split AC chassis */}
      <path d="M 3.2 5.0 L 20.8 5.0 Q 21.8 5.0 21.8 6.0 L 21.8 12.2 Q 21.8 14.9 19.1 14.9 L 4.9 14.9 Q 2.2 14.9 2.2 12.2 L 2.2 6.0 Q 2.2 5.0 3.2 5.0 Z" />

      {/* Top horizontal bezel line */}
      <path d="M 2.2 7.2 L 21.8 7.2" />

      {/* Three vertical status indicator dots on the right */}
      <circle cx="19.3" cy="9.1" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="19.3" cy="10.8" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="19.3" cy="12.5" r="0.6" fill="currentColor" stroke="none" />

      {/* Bottom air outlet vent with horizontal louver bar */}
      <path d="M 5.4 14.9 L 5.4 12.8 Q 5.4 11.9 6.3 11.9 L 16.5 11.9 Q 17.4 11.9 17.4 12.8 L 17.4 14.9" />
      <path d="M 5.4 13.5 L 17.4 13.5" />

      {/* Three wavy vertical cool-air strokes */}
      {[8.3, 11.4, 14.5].map((x) => (
        <path
          key={x}
          d={`M ${x} 17.1 C ${x - 0.8} 18.2 ${x + 0.8} 19.6 ${x} 21.1`}
        />
      ))}
    </svg>
  );
}

export default AcSymbol;
