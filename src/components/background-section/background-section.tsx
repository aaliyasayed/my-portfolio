'use client';

import { useEffect, useRef } from 'react';
import classNames from 'classnames';
import { ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax';
import styles from './background-section.module.scss';
import type { Background as BackgroundProps } from '@/lib/types';
import { SectionParticles } from './section-particles';

const overlayClass: Record<NonNullable<BackgroundProps['overlay']>, string> = {
  light: styles.overlayLight,
  medium: styles.overlayMedium,
  dark: styles.overlayDark,
};

/** Scroll speed for ParallaxBannerLayer (negative = slower than scroll). */
const PARALLAX_SPEED = -35;

export const BackgroundSection = ({ background }: { background: BackgroundProps }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const scrollDepth = !!background.isParallax;
  const ambientMotion = !!background.isAnimated;
  const showParticles = ambientMotion;
  const overlay = background.overlay ?? 'medium';

  useEffect(() => {
    if (!ambientMotion || scrollDepth || !imageRef.current) return;

    const image = imageRef.current;
    let frame = 0;
    let t = 0;

    const animate = () => {
      t += 0.004;
      const driftX = Math.sin(t) * 12;
      const driftY = Math.cos(t * 0.85) * 10;
      image.style.transform = `translate3d(${driftX}px, ${driftY}px, 0) scale(1.1)`;
      frame = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      cancelAnimationFrame(frame);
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
          <ParallaxBanner className={styles.parallaxBanner}>
            <ParallaxBannerLayer
              image={background.image}
              speed={PARALLAX_SPEED}
              expanded
              className={styles.parallaxBannerLayer}
            />
          </ParallaxBanner>
        ) : (
          <div
            ref={imageRef}
            className={styles.image}
            style={{ backgroundImage: `url(${background.image})` }}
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
