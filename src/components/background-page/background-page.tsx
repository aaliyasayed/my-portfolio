'use client';

import { ParticlesCanvas } from '@/components/particles';
import { isSiteParticlesEnabled, type SiteParticles } from '@/lib/types';
import styles from './background-page.module.scss';

interface BackgroundPageProps {
  variant?: 'hero' | 'section' | 'global';
  className?: string;
  particles?: SiteParticles;
}

export const BackgroundPage = ({
  variant = 'global',
  className = '',
  particles,
}: BackgroundPageProps) => {
  const showParticles = isSiteParticlesEnabled(particles);
  const density = particles?.density ?? 'subtle';

  return (
    <div className={`${styles.background} ${styles[variant]} ${className}`} aria-hidden="true">
      <div className={styles.gradientMesh}>
        <div className={styles.gradientOrb2} />
        <div className={styles.gradientOrb3} />
      </div>
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.orb3} />
      <ParticlesCanvas enabled={showParticles} density={density} className={styles.particles} />
      <div className={styles.noise} />
    </div>
  );
};
