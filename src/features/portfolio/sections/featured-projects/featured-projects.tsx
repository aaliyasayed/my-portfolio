'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { ProjectsPageData } from '@/lib/types';
import styles from './featured-projects.module.scss';

interface FeaturedProjectsProps {
  projects?: ProjectsPageData;
}

const GRADIENTS = ['gradCopper', 'gradSlate', 'gradForest', 'gradPlum'] as const;

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0 });

  if (!projects?.visible) return null;
  const allItems = projects.items ?? [];
  const featured = allItems.filter((p) => p.featured);
  const items = featured.length > 0 ? featured : allItems;
  if (items.length === 0) return null;

  const scrollByCard = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * 420, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      startScroll: el.scrollLeft,
    };
    el.classList.add(styles.dragging);
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
    railRef.current?.classList.remove(styles.dragging);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !railRef.current) return;
    const x = e.pageX - railRef.current.offsetLeft;
    railRef.current.scrollLeft = dragState.current.startScroll - (x - dragState.current.startX) * 1.15;
  };

  return (
    <section id="featured-projects" aria-label="Featured projects" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div>
            <p className={styles.kicker}>03 / Featured Projects</p>
            <h2 className={styles.heading}>
              <span className={styles.primary}>Selected Work</span>
              <br />
              <span className={styles.muted}>Built to Scale.</span>
            </h2>
          </div>

          <div className={styles.controls}>
            <Link href="/projects" className={styles.viewAll}>
              View all →
            </Link>
            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrowBtn}
                aria-label="Previous project"
                onClick={() => scrollByCard(-1)}
              >
                ←
              </button>
              <button
                type="button"
                className={styles.arrowBtn}
                aria-label="Next project"
                onClick={() => scrollByCard(1)}
              >
                →
              </button>
            </div>
          </div>
        </div>

        <div
          ref={railRef}
          className={styles.rail}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerMove={handlePointerMove}
        >
          {items.map((project, index) => {
            const gradClass = styles[GRADIENTS[index % GRADIENTS.length]];
            const isLightCard = index % 2 === 0;
            const shortTitle = project.title.split('—')[0].trim();
            const host = project.liveUrl
              ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
              : project.role;

            return (
              <article key={project.slug} className={styles.item}>
                <Link href={`/projects/${project.slug}`} className={styles.cardLink}>
                  <div className={`${styles.surface} ${gradClass}`}>
                    <div
                      className={`${styles.widget} ${isLightCard ? styles.widgetLight : styles.widgetDark}`}
                    >
                      <div className={styles.widgetTop}>
                        <span className={styles.widgetMeta}>
                          {project.category} · {project.year}
                        </span>
                        <span
                          className={`${styles.widgetPill} ${isLightCard ? styles.pillLight : styles.pillPink}`}
                        >
                          {project.metrics?.[0]?.value || 'Live'}
                        </span>
                      </div>
                      <h3 className={styles.widgetTitle}>{shortTitle}</h3>
                      <p className={styles.widgetSub}>{host}</p>

                      {project.metrics && project.metrics.length > 0 && (
                        <div className={styles.widgetMetrics}>
                          {project.metrics.slice(0, 2).map((m, i) => (
                            <div key={i} className={styles.widgetMetricRow}>
                              <span>{m.label}</span>
                              <strong>{m.value}</strong>
                            </div>
                          ))}
                        </div>
                      )}

                      {project.techStack.length > 0 && (
                        <div className={styles.widgetTags}>
                          {project.techStack.slice(0, 3).map((tech) => (
                            <span key={tech} className={styles.widgetTag}>
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>

                <p className={styles.caption}>
                  <strong className={styles.captionTitle}>{shortTitle}.</strong>{' '}
                  <span className={styles.captionText}>{project.summary || project.tagline}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
