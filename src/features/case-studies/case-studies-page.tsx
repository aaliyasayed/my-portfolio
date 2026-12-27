import { SpotlightCard } from '@/components/spotlight-card';
import type { CaseStudiesPageData } from '@/lib/types';
import styles from './case-studies.module.scss';

interface CaseStudiesPageProps {
  caseStudies: CaseStudiesPageData;
}

export function CaseStudiesPage({ caseStudies }: CaseStudiesPageProps) {
  const items = caseStudies.items ?? [];

  return (
    <main className={styles.main}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.kicker}>/case-studies</p>
          <h1 className={styles.heading}>
            {caseStudies.heading || 'Engineering'}{' '}
            <span className={styles.serif}>Case Studies</span>
          </h1>
          <p className={styles.subheading}>{caseStudies.subheading}</p>
        </header>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <p>Case studies will appear here once added in <code>/admin</code> → Case Studies.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((study, index) => (
              <SpotlightCard
                key={study.slug}
                href={`/case-studies/${study.slug}`}
                className={styles.rowCard}
              >
                <div className={styles.rowBody}>
                  <span className={styles.metaKicker}>
                    CASE {String(index + 1).padStart(2, '0')} • {study.category} • {study.readTime}
                  </span>
                  <h2 className={styles.rowTitle}>{study.title}</h2>
                  <p className={styles.rowSubtitle}>{study.subtitle}</p>
                  {study.tags.length > 0 && (
                    <div className={styles.tags}>
                      {study.tags.slice(0, 5).map((tag) => (
                        <span key={tag} className={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className={styles.readPill}>Read study →</span>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
