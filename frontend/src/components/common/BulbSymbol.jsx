import React from 'react';

/**
 * Custom minimalist flat-vector light bulb symbol matching the user's template:
 * - Smooth pear dome with closed horizontal neck & upper-right highlight arc
 * - Three angled screw-thread bars with a rounded closed bottom contact cap
 */
export function BulbSymbol({ className = 'w-4 h-4', size }) {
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
      {/* Glass dome closed across the neck */}
      <path d="M 9.1 13.8 C 9.0 12.1 6.3 10.7 6.3 7.8 A 5.7 5.7 0 1 1 17.7 7.8 C 17.7 10.7 15.0 12.1 14.9 13.8 Z" />
      {/* Upper-right inner highlight arc */}
      <path d="M 12.6 4.4 A 3.4 3.4 0 0 1 15.4 7.2" />
      {/* Angled Edison screw threads */}
      <path d="M 9.3 15.9 L 14.7 15.3" />
      <path d="M 9.4 17.7 L 14.6 17.1" />
      {/* Bottom angled thread + rounded D-shaped contact cap */}
      <path d="M 9.8 19.5 L 14.2 18.9 A 2.25 2.25 0 0 1 9.8 19.5 Z" />
    </svg>
  );
}

export default BulbSymbol;
