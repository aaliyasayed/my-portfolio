import Link from 'next/link';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import type { ProjectItem } from '@/lib/types';
import styles from './projects-page.module.scss';

interface ProjectDetailPageProps {
  project: ProjectItem;
  nextProject?: ProjectItem;
}

export function ProjectDetailPage({ project, nextProject }: ProjectDetailPageProps) {
  return (
    <main className={styles.main}>
      <div className={styles.inner}>
        <Link href="/projects" className={styles.backLink}>
          ← Back to Projects
        </Link>

        <header className={styles.detailHero}>
          <div className={styles.metaRow}>
            <span className={styles.metaPill}>{project.category}</span>
            <span className={styles.metaText}>
              {project.year} • {project.role}
            </span>
          </div>
          <h1 className={styles.heading}>{project.title}</h1>
          <p className={styles.subheading}>{project.tagline || project.summary}</p>

          {(project.liveUrl || project.repoUrl) && (
            <div className={styles.detailLinks}>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryLink}
                >
                  Live site ↗
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondaryLink}
                >
                  Source code ↗
                </a>
              )}
            </div>
          )}
        </header>

        {project.metrics && project.metrics.length > 0 && (
          <div className={styles.metrics}>
            {project.metrics.map((m, i) => (
              <div key={i} className={styles.metricCard}>
                <span className={styles.metricLabel}>{m.label}</span>
                <span className={styles.metricValue}>{m.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.detailGrid}>
          <div className={styles.detailSections}>
            {project.challenge && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>01 / Challenge</h2>
                {hasRichHtml(project.challenge) ? (
                  <HtmlContent html={project.challenge} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{project.challenge}</p>
                )}
              </section>
            )}
            {project.architecture && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>02 / Architecture &amp; Approach</h2>
                {hasRichHtml(project.architecture) ? (
                  <HtmlContent html={project.architecture} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{project.architecture}</p>
                )}
              </section>
            )}
            {project.outcome && (
              <section className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>03 / Outcome</h2>
                {hasRichHtml(project.outcome) ? (
                  <HtmlContent html={project.outcome} className={styles.sectionCopy} />
                ) : (
                  <p className={styles.sectionCopy}>{project.outcome}</p>
                )}
              </section>
            )}
          </div>

          <aside className={styles.sidebar}>
            {project.techStack.length > 0 && (
              <div className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Stack</h2>
                <div className={styles.tags}>
                  {project.techStack.map((tech) => (
                    <span key={tech} className={styles.tag}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {nextProject && nextProject.slug !== project.slug && (
              <div className={styles.sectionBox}>
                <h2 className={styles.sectionLabel}>Next Project</h2>
                <Link href={`/projects/${nextProject.slug}`} className={styles.nextBtn}>
                  {nextProject.title} →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
