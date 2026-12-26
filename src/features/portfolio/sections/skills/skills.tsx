'use client';

import { useMemo, memo } from 'react';
import { Section } from '@/components/section';
import { SkillProgressBar } from '@/features/portfolio/components/skill-progress-bar';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { getSkillAnimationDelay } from '@/constants';
import type { SkillsData } from '@/lib/types';
import styles from './skills.module.scss';

interface SkillsProps {
  skills: SkillsData;
}

export const Skills = memo(({ skills }: SkillsProps) => {
  const items = skills?.items ?? [];
  const [sectionRef, animate] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.2 });

  const sectionContent = useMemo(() => ({
    title: skills?.heading || 'My Skills',
    subtitle: skills?.subheading || 'What I can do'
  }), [skills?.heading, skills?.subheading]);

  return (
    <Section id="skills" title={sectionContent.title} subtitle={sectionContent.subtitle} highlighted={!!skills.highlighted} titleAlign="left" background={skills.background}>
      <div className={`${styles.container} ${animate ? styles.animate : ''}`} ref={sectionRef}>
        <div className={styles.skillsGrid}>
          {items.map((skill, index) => (
            <div key={skill.title || index} className={styles.skillColumn}>
              <SkillProgressBar
                title={skill.title}
                percentage={skill.percentage || 0}
                subtitle={skill.subtitle || ''}
                description={skill.description || ''}
                delay={getSkillAnimationDelay(index)}
              />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
});

Skills.displayName = 'Skills';
