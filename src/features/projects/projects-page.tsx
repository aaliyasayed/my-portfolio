'use client';

import { useMemo, useState } from 'react';
import { SpotlightCard } from '@/components/spotlight-card';
import type { ProjectsPageData } from '@/lib/types';
import styles from './projects-page.module.scss';

interface ProjectsPageProps {
  projects: ProjectsPageData;
}

export function ProjectsPage({ projects }: ProjectsPageProps) {
  const items = useMemo(() => projects.items ?? [], [projects.items]);
  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [items]);
  const [selected, setSelected] = useState('All');

  const filtered =
    selected === 'All' ? items : items.filter((p) => p.category === selected);

  return (
    <main className={styles.main}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.kicker}>/projects</p>
          <h1 className={styles.heading}>
            {projects.heading || 'Selected'}{' '}
            <span className={styles.serif}>Projects</span>
          </h1>
          <p className={styles.subheading}>{projects.subheading}</p>
        </header>

        {categories.length > 2 && (
          <div className={styles.filters} role="tablist" aria-label="Filter projects by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected === cat}
                className={`${styles.filterPill} ${selected === cat ? styles.filterActive : ''}`}
                onClick={() => setSelected(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <p>Projects will appear here once added in <code>/admin</code> → Projects.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((project, index) => (
              <SpotlightCard
                key={project.slug}
                href={`/projects/${project.slug}`}
                className={styles.card}
              >
                <div className={styles.cardTop}>
                  <span className={styles.index}>
                    {String(index + 1).padStart(2, '0')} / {project.category}
                  </span>
                  <span className={styles.year}>{project.year}</span>
                </div>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{project.title}</h2>
                  <p className={styles.cardSummary}>{project.summary || project.tagline}</p>
                </div>
                <div className={styles.cardFooter}>
                  <div className={styles.tags}>
                    {project.techStack.slice(0, 3).map((tech) => (
                      <span key={tech} className={styles.tag}>
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className={styles.openLink}>View →</span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
