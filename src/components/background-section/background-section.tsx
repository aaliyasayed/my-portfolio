'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import styles from './background-section.module.scss';
import type { Background as BackgroundProps } from '@/lib/types';
import { SectionParticles } from './section-particles';

const ParallaxLayer = dynamic(
  () => import('./parallax-layer').then((m) => m.ParallaxLayer),
  { ssr: false },
);

const overlayClass: Record<NonNullable<BackgroundProps['overlay']>, string> = {
  light: styles.overlayLight,
  medium: styles.overlayMedium,
  dark: styles.overlayDark,
};

/** Scroll speed for ParallaxBannerLayer (negative = slower than scroll). */
const PARALLAX_SPEED = -35;

export const BackgroundSection = ({
  background,
  priority = false,
}: {
  background: BackgroundProps;
  priority?: boolean;
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const scrollDepth = !!background.isParallax;
  const ambientMotion = !!background.isAnimated;
  const showParticles = ambientMotion;
  const overlay = background.overlay ?? 'medium';

  useEffect(() => {
    if (!ambientMotion || scrollDepth || !imageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const image = imageRef.current;
    let frame = 0;
    let t = 0;
    let running = !document.hidden;

    const animate = () => {
      if (!running) return;
      t += 0.004;
      const driftX = Math.sin(t) * 12;
      const driftY = Math.cos(t * 0.85) * 10;
      image.style.transform = `translate3d(${driftX}px, ${driftY}px, 0) scale(1.1)`;
      frame = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else {
        running = true;
        frame = requestAnimationFrame(animate);
      }
    };

    if (running) {
      animate();
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      image.style.removeProperty('transform');
    };
  }, [ambientMotion, scrollDepth]);

  return (
    <div
      ref={rootRef}
      className={classNames(
        styles.root,
        overlayClass[overlay],
        scrollDepth && styles.depth,
        ambientMotion && !scrollDepth && styles.motion,
      )}
      aria-hidden
    >
      <div className={styles.aurora}>
        <span className={styles.orb1} />
        <span className={styles.orb2} />
        <span className={styles.orb3} />
      </div>

      <div className={styles.imageLayer}>
        {scrollDepth ? (
          <ParallaxLayer
            image={background.image}
            speed={PARALLAX_SPEED}
            bannerClassName={styles.parallaxBanner}
            layerClassName={styles.parallaxBannerLayer}
          />
        ) : (
          <img
            ref={imageRef}
            src={background.image}
            alt=""
            fetchPriority={priority ? 'high' : 'auto'}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={styles.image}
          />
        )}
      </div>

      <SectionParticles
        enabled={showParticles}
        density={background.particleDensity ?? 'medium'}
        scrollShift={0}
      />

      <div className={styles.scrim} />
      <div className={styles.vignette} />
    </div>
  );
};
