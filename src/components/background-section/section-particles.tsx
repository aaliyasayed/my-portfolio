'use client';

import { ParticlesCanvas } from '@/components/particles';
import type { ParticleDensity } from '@/lib/types';
import styles from './background-section.module.scss';

interface SectionParticlesProps {
  enabled: boolean;
  density?: ParticleDensity;
  scrollShift?: number;
}

export function SectionParticles({ enabled, density = 'medium', scrollShift = 0 }: SectionParticlesProps) {
  return (
    <ParticlesCanvas
      enabled={enabled}
      density={density}
      scrollShift={scrollShift}
      className={styles.particles}
    />
  );
}
