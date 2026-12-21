import React from 'react';

/**
 * Custom minimalist 3/4-perspective ceiling fan vector symbol:
 * - Stationary top ceiling canopy, vertical downrod, and concentric oval motor hub
 * - Three rounded paddle blades (matches reference 3/4 silhouette when OFF;
 *   rotates smoothly in foreshortened 3/4 perspective around the hub when ON)
 */
export function FanSymbol({ className = 'w-4 h-4', spinning = false, size }) {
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
      {/* Top ceiling canopy */}
      <path d="M 10.2 2.4 L 13.8 2.4 C 14.5 2.4 14.8 3.0 14.4 3.7 L 12.9 5.6 L 11.1 5.6 L 9.6 3.7 C 9.2 3.0 9.5 2.4 10.2 2.4 Z" />

      {/* Vertical downrod and flared neck into hub */}
      <path d="M 11.1 5.6 L 11.1 11.5 L 10.4 13.1" />
      <path d="M 12.9 5.6 L 12.9 11.5 L 13.6 13.1" />
      <path d="M 11.1 11.5 L 12.0 12.2 L 12.9 11.5" />

      {/* Concentric oval motor hub (stationary) */}
      <ellipse cx="12" cy="14.8" rx="3.2" ry="1.8" />
      <ellipse cx="12" cy="14.8" rx="1.4" ry="0.7" />

      {/* Fan blades */}
      {spinning ? (
        <g transform="translate(12, 14.8) scale(1, 0.5625)">
          <g className="animate-spin-fan-local">
            <path
              d="M -9.5 -9.5 L 9.5 9.5 M 9.5 -9.5 L -9.5 9.5"
              stroke="currentColor"
              strokeOpacity="0"
              strokeWidth="0.1"
              pointerEvents="none"
            />
            {[0, 120, 240].map((angle) => (
              <path
                key={angle}
                transform={`rotate(${angle})`}
                d="M 3.2 -0.65 C 5.8 -1.25 7.9 -1.1 8.95 -0.65 C 9.45 -0.4 9.45 0.65 8.85 0.85 L 3.2 0.85"
              />
            ))}
          </g>
        </g>
      ) : (
        <>
          {/* Left-up angled blade */}
          <path d="M 9.1 13.9 L 3.8 11.1 C 2.7 10.6 2.1 11.9 3.0 12.6 L 8.9 15.1" />
          {/* Right horizontal blade */}
          <path d="M 14.9 14.2 C 17.5 13.5 19.8 13.7 21.0 14.2 C 21.7 14.5 21.7 15.8 20.8 16.0 L 14.8 15.9" />
          {/* Down-left foreshortened blade */}
          <path d="M 10.7 16.4 L 8.4 20.4 C 8.0 21.2 9.1 21.9 9.8 21.1 L 12.2 16.6" />
        </>
      )}
    </svg>
  );
}

export default FanSymbol;
