'use client';

import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import type { AboutItem, CaseStudiesPageData, ExperienceData, HeroData } from '@/lib/types';
import styles from './impact-metrics.module.scss';

interface ImpactMetricsProps {
  about: AboutItem;
  experience: ExperienceData;
  caseStudies?: CaseStudiesPageData;
  hero: HeroData;
}

export function ImpactMetrics({ about, experience, caseStudies }: ImpactMetricsProps) {
  const [ref, visible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.12 });

  const years = about.yearsOfExperience?.trim() || '8+';
  const companies = experience.jobs
    .map((j) => j.company.replace(/\s*\(.*?\)\s*/g, '').trim())
    .filter((c) => c && !/independent/i.test(c))
    .slice(0, 4);
  const companySummary =
    companies.length > 0 ? companies.join(', ') : 'ACKO, Furlenco, Sigtuple, Mentigo.app';

  const hasPerfStudy = Boolean(caseStudies?.items?.some((c) => /performance|lighthouse|wcag/i.test(c.title + c.tags.join(' '))));

  return (
    <section id="metrics" aria-label="Impact metrics" className={styles.section}>
      <div className={styles.wrap}>
        <div className={`${styles.header} ${visible ? styles.visible : ''}`} ref={ref}>
          <div>
            <p className={styles.kicker}>04 / Impact Metrics</p>
            <h2 className={styles.heading}>
              <span className={styles.primary}>Proven Impact</span>
              <br />
              <span className={styles.muted}>In Production.</span>
            </h2>
          </div>
          <p className={styles.lead}>
            Outcomes pulled directly from real shipping history across SaaS platforms, consumer web apps, and Cloudflare edge builds.
          </p>
        </div>

        <div className={`${styles.rows} ${visible ? styles.visible : ''}`}>
          {/* Row 1 */}
          <div className={styles.row}>
            <div className={styles.valueCol}>
              <span className={styles.value}>{years} yrs</span>
            </div>
            <div className={styles.copyCol}>
              <h3 className={styles.rowTitle}>Frontend &amp; Product Engineering</h3>
              <p className={styles.rowText}>
                Shipping resilient React &amp; Next.js products at {companySummary}.
              </p>
            </div>
            <div className={styles.vizCol}>
              <div className={styles.barHeader}>
                <span>2018 → Present</span>
                <span className={styles.pinkText}>Active</span>
              </div>
              <div className={styles.track}>
                <div
                  className={`${styles.fill} ${styles.fillGradient}`}
                  style={{ '--sx': 0.92 } as React.CSSProperties}
                />
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className={styles.row}>
            <div className={styles.valueCol}>
              <span className={`${styles.value} ${styles.valuePink}`}>+20%</span>
            </div>
            <div className={styles.copyCol}>
              <h3 className={styles.rowTitle}>Customer Engagement Lift</h3>
              <p className={styles.rowText}>
                Contributed to migrating a multi-page user journey to a Single Page Application at Furlenco.
              </p>
            </div>
            <div className={styles.vizCol}>
              <div className={styles.barGroup}>
                <div>
                  <div className={styles.barHeader}>
                    <span className={styles.dimText}>Multi-Page Baseline</span>
                    <span className={styles.dimText}>100%</span>
                  </div>
                  <div className={styles.track}>
                    <div
                      className={`${styles.fill} ${styles.fillMuted}`}
                      style={{ '--sx': 0.72 } as React.CSSProperties}
                    />
                  </div>
                </div>
                <div>
                  <div className={styles.barHeader}>
                    <span className={styles.pinkText}>SPA Journey</span>
                    <span className={styles.pinkText}>120%</span>
                  </div>
                  <div className={styles.track}>
                    <div
                      className={`${styles.fill} ${styles.fillPink}`}
                      style={{ '--sx': 0.92 } as React.CSSProperties}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div className={styles.row}>
            <div className={styles.valueCol}>
              <span className={styles.value}>100%</span>
            </div>
            <div className={styles.copyCol}>
              <h3 className={styles.rowTitle}>WCAG 2.1 AA Audit Fixes</h3>
              <p className={styles.rowText}>
                {hasPerfStudy
                  ? 'Unlocked pinch-zoom (1.4.4), replaced aria-hidden with inert, and upgraded semantic mobile controls.'
                  : 'Accessible keyboard navigation, semantic landmarks, and focus-visible states across every view.'}
              </p>
            </div>
            <div className={styles.vizCol}>
              <svg viewBox="0 0 280 50" className={styles.sparkSvg} aria-label="Accessibility score progression">
                <path
                  d="M 6 40 Q 75 34, 140 22 T 270 10"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="2"
                />
                <path
                  className={styles.sparkLine}
                  d="M 6 40 Q 75 34, 140 22 T 270 10"
                  fill="none"
                  stroke="#ff3fa0"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="270" cy="10" r="5" fill="#ff3fa0" />
                <circle cx="270" cy="10" r="10" fill="rgba(255,63,160,0.24)" />
              </svg>
            </div>
          </div>

          {/* Row 4 */}
          <div className={styles.row}>
            <div className={styles.valueCol}>
              <span className={styles.value}>0</span>
            </div>
            <div className={styles.copyCol}>
              <h3 className={styles.rowTitle}>Build &amp; Type Errors</h3>
              <p className={styles.rowText}>
                Clean TypeScript &amp; Next.js 16 + OpenNext deployment on Cloudflare Workers, D1, and R2.
              </p>
            </div>
            <div className={styles.vizCol}>
              <div className={styles.statusPill}>
                <span className={styles.statusLabel}>next build · cf-typegen</span>
                <span className={styles.statusPass}>PASS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
