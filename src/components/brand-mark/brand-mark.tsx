'use client';

import { useId } from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Studio "a." geometric brand mark matching public/icons/favicon.svg.
 * Uses React useId() so gradient IDs remain unique across multiple instances.
 */
export function BrandMark({ size = 24, className }: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');
  const glowId = `${uid}-dot-glow`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff3fa0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ff3fa0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#000000" />
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#121116" fillOpacity="0.7" />
      <rect
        x="0.4"
        y="0.4"
        width="31.2"
        height="31.2"
        rx="7.6"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.14"
        strokeWidth="0.8"
      />
      <circle cx="13.2" cy="16.8" r="5.6" fill="none" stroke="#f4f3f7" strokeWidth="3.2" />
      <rect x="17.2" y="10.2" width="3.2" height="12.6" rx="1.6" fill="#f4f3f7" />
      <circle cx="24.4" cy="20.8" r="4.6" fill={`url(#${glowId})`} />
      <circle cx="24.4" cy="20.8" r="2.4" fill="#ff3fa0" />
    </svg>
  );
}
