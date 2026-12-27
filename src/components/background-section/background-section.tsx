'use client';

import classNames from 'classnames';
import styles from './background-section.module.scss';
import type { Background as BackgroundProps } from '@/lib/types';

const overlayClass: Record<NonNullable<BackgroundProps['overlay']>, string> = {
  light: styles.overlayLight,
  medium: styles.overlayMedium,
  dark: styles.overlayDark,
};

/** Static, lightweight fallback background section (no parallax/particles). */
export const BackgroundSection = ({
  background,
  priority = false,
}: {
  background: BackgroundProps;
  priority?: boolean;
}) => {
  const overlay = background.overlay ?? 'medium';

  return (
    <div className={classNames(styles.root, overlayClass[overlay])} aria-hidden>
      <div className={styles.imageLayer}>
        <img
          src={background.image}
          alt=""
          fetchPriority={priority ? 'high' : 'auto'}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={styles.image}
        />
      </div>
      <div className={styles.scrim} />
      <div className={styles.vignette} />
    </div>
  );
};
