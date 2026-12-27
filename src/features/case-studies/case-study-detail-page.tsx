import Link from 'next/link';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import type { CaseStudyItem } from '@/lib/types';
import styles from './case-studies.module.scss';

interface CaseStudyDetailPageProps {
  study: CaseStudyItem;
  nextStudy?: CaseStudyItem;
}

export function CaseStudyDetailPage({ study, nextStudy }: CaseStudyDetailPageProps) {
  return (
    <main className={styles.main}>
      <div className={styles.inner}>
        <Link href="/case-studies" className={styles.backLink}>
          ← Back to Case Studies
        </Link>

        <header className={styles.detailHero}>
          <div className={styles.metaRow}>
            <span className={styles.metaPill}>{study.category}</span>
            <span className={styles.metaText}>
              {study.readTime} • {study.publishedAt}
            </span>
          </div>
          <h1 className={styles.heading}>{study.title}</h1>
          <p className={styles.subheading}>{study.subtitle}</p>
        </header>

        {study.metrics && study.metrics.length > 0 && (
          <div className={styles.metrics}>
            {study.metrics.map((m, i) => (
              <div key={i} className={styles.metricCard}>
                <span className={styles.metricLabel}>{m.label}</span>
                <span className={styles.metricValue}>{m.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.detailGrid}>
          <article className={styles.detailSections}>
            {study.challenge && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>01 / Challenge</h2>
                {hasRichHtml(study.challenge) ? (
                  <HtmlContent html={study.challenge} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{study.challenge}</p>
                )}
              </section>
            )}
            {study.approach && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>02 / Approach &amp; Engineering</h2>
                {hasRichHtml(study.approach) ? (
                  <HtmlContent html={study.approach} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{study.approach}</p>
                )}
              </section>
            )}
            {study.outcome && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>03 / Outcome &amp; Takeaways</h2>
                {hasRichHtml(study.outcome) ? (
                  <HtmlContent html={study.outcome} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{study.outcome}</p>
                )}
              </section>
            )}
            {hasRichHtml(study.bodyHtml) && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Deep Dive</h2>
                <HtmlContent html={study.bodyHtml ?? ''} className={styles.richBody} />
              </section>
            )}
          </article>

          <aside className={styles.sidebar}>
            {study.tags.length > 0 && (
              <div className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Topics</h2>
                <div className={styles.tags}>
                  {study.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {study.relatedProjectSlug && (
              <div className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Related Project</h2>
                <Link
                  href={`/projects/${study.relatedProjectSlug}`}
                  className={styles.readPill}
                >
                  View project →
                </Link>
              </div>
            )}

            {nextStudy && nextStudy.slug !== study.slug && (
              <div className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Next Case Study</h2>
                <Link href={`/case-studies/${nextStudy.slug}`} className={styles.nextBtn}>
                  {nextStudy.title} →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
