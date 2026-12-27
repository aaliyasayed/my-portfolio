'use client';

import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import Link from 'next/link';
import styles from './spotlight-card.module.scss';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  href?: string;
  style?: CSSProperties;
}

function handlePointerMove(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  el.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export function SpotlightCard({ children, className = '', href, style }: SpotlightCardProps) {
  const classes = `${styles.card} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={classes} style={style} onPointerMove={handlePointerMove}>
        {children}
      </Link>
    );
  }

  return (
    <div className={classes} style={style} onPointerMove={handlePointerMove}>
      {children}
    </div>
  );
}
