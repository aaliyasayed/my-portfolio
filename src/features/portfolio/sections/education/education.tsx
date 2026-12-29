'use client';

import type { EducationData } from '@/lib/types';
import styles from './education.module.scss';

interface EducationProps {
  education: EducationData;
  sectionNumber?: string;
}

export const Education = ({ education, sectionNumber }: EducationProps) => {
  const academics = education?.academics ?? [];

  if (academics.length === 0) return null;

  return (
    <section id="education" aria-label="Education" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.grid}>
          <div className={styles.headingCol}>
            <p className={styles.kicker}>{sectionNumber || '06'} / {education.heading || 'Education'}</p>
            <h2 className={styles.heading}>
              <span className={styles.primary}>
                {education.displayHeadingPrimary || 'Grounded in'}
              </span>
              <br />
              <span className={styles.muted}>
                {education.displayHeadingMuted || 'Fundamentals.'}
              </span>
            </h2>
          </div>

          <div className={styles.itemsCol}>
            {academics.map((academic, index) => (
              <article key={`${academic.degree}-${index}`} className={styles.card}>
                <p className={styles.level}>
                  {academic.level?.trim() ||
                    (index === 0 ? 'Postgraduate' : index === 1 ? 'Undergraduate' : 'Academic')}
                  {academic.dateRange ? ` · ${academic.dateRange}` : ''}
                </p>
                <h3 className={styles.degree}>{academic.degree}</h3>
                <p className={styles.school}>{academic.school}</p>
                {academic.coursework && academic.coursework.length > 0 && (
                  <p className={styles.coursework}>
                    {academic.coursework.join(' · ')}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
