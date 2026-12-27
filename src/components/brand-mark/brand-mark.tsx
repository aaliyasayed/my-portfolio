'use client';

import { useId } from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Staggered 3-bar light-trail brand mark (exact Celer gradient palette).
 * Uses React useId() so gradient IDs remain unique across multiple instances.
 */
export function BrandMark({ size = 24, className }: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');
  const gradA = `${uid}-a`;
  const gradB = `${uid}-b`;
  const gradC = `${uid}-c`;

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
        <linearGradient id={gradA} x1="10" x2="29" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffd27a" stopOpacity="0" />
          <stop offset="0.55" stopColor="#ff8a4a" />
          <stop offset="1" stopColor="#ff3fa0" />
        </linearGradient>
        <linearGradient id={gradB} x1="2" x2="29" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff3fa0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#d02ab0" />
          <stop offset="1" stopColor="#6a34e0" />
        </linearGradient>
        <linearGradient id={gradC} x1="7" x2="29" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4a52ff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#3aa8ff" />
          <stop offset="1" stopColor="#40f0ff" />
        </linearGradient>
      </defs>
      <rect x="11" y="7.5" width="18" height="4" rx="2" fill={`url(#${gradA})`} />
      <rect x="3" y="14" width="26" height="4" rx="2" fill={`url(#${gradB})`} />
      <rect x="8" y="20.5" width="21" height="4" rx="2" fill={`url(#${gradC})`} />
    </svg>
  );
}
