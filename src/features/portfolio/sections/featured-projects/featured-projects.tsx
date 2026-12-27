'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ProjectsPageData } from '@/lib/types';
import styles from './featured-projects.module.scss';

interface FeaturedProjectsProps {
  projects?: ProjectsPageData;
}

const GRADIENTS = ['gradCopper', 'gradSlate', 'gradForest', 'gradPlum'] as const;

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const railViewportRef = useRef<HTMLDivElement>(null);
  const railTrackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const maxShiftRef = useRef(0);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0 });

  const isVisible = Boolean(projects?.visible);
  const allItems = projects?.items ?? [];
  const featured = allItems.filter((p) => p.featured);
  const items = featured.length > 0 ? featured : allItems;
  const itemCount = items.length;

  useEffect(() => {
    if (!isVisible || itemCount === 0) return;
    const scrollTrack = scrollTrackRef.current;
    const railViewport = railViewportRef.current;
    const railTrack = railTrackRef.current;
    if (!scrollTrack || !railViewport || !railTrack) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let targetP = 0;
    let displayP = 0;
    let pinned = false;

    const measure = () => {
      const isDesktop = window.innerWidth >= 768 && !reduced;
      if (!isDesktop) {
        pinned = false;
        maxShiftRef.current = 0;
        scrollTrack.style.height = '';
        railTrack.style.transform = '';
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = 'scaleX(0)';
        }
        return;
      }

      const maxShift = Math.max(0, railTrack.scrollWidth - railViewport.clientWidth);
      maxShiftRef.current = maxShift;
      if (maxShift > 0) {
        pinned = true;
        scrollTrack.style.height = `${window.innerHeight + Math.round(maxShift * 1.15)}px`;
      } else {
        pinned = false;
        scrollTrack.style.height = '';
        railTrack.style.transform = '';
        if (progressFillRef.current) {
          progressFillRef.current.style.transform = 'scaleX(0)';
        }
      }
    };

    const computeTarget = () => {
      if (!pinned) return 0;
      const rect = scrollTrack.getBoundingClientRect();
      const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const applyProgress = (p: number) => {
      const maxShift = maxShiftRef.current;
      railTrack.style.transform = `translate3d(${(-p * maxShift).toFixed(1)}px, 0, 0)`;
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    const tick = () => {
      const diff = targetP - displayP;
      if (Math.abs(diff) < 0.0005) {
        displayP = targetP;
        applyProgress(displayP);
        rafId = 0;
        return;
      }
      displayP += diff * 0.12;
      applyProgress(displayP);
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!pinned || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!pinned) return;
      targetP = computeTarget();
      kick();
    };

    const onResize = () => {
      measure();
      if (pinned) {
        targetP = computeTarget();
        displayP = targetP;
        applyProgress(displayP);
      }
    };

    const ro = new ResizeObserver(() => {
      measure();
      if (pinned) {
        targetP = computeTarget();
        displayP = targetP;
        applyProgress(displayP);
      }
    });

    measure();
    if (pinned) {
      targetP = computeTarget();
      displayP = targetP;
      applyProgress(displayP);
    }

    ro.observe(railTrack);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [isVisible, itemCount]);

  if (!isVisible || itemCount === 0) return null;

  const isPinnedMode = () =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 768 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    maxShiftRef.current > 0;

  const scrollByCard = (dir: -1 | 1) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPinnedMode()) {
      window.scrollBy({ top: dir * 420, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    const el = railViewportRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPinnedMode()) return;
    const el = railViewportRef.current;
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
    railViewportRef.current?.classList.remove(styles.dragging);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !railViewportRef.current) return;
    const x = e.pageX - railViewportRef.current.offsetLeft;
    railViewportRef.current.scrollLeft =
      dragState.current.startScroll - (x - dragState.current.startX) * 1.15;
  };

  return (
    <section id="featured-projects" aria-label="Featured projects" className={styles.section}>
      <div ref={scrollTrackRef} className={styles.scrollTrack}>
        <div className={styles.stickyStage}>
          <div className={styles.headerWrap}>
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
          </div>

          <div
            ref={railViewportRef}
            className={styles.railViewport}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerMove={handlePointerMove}
          >
            <div ref={railTrackRef} className={styles.railTrack}>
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

          <div className={styles.progressWrap} aria-hidden="true">
            <div className={styles.progressTrack}>
              <div ref={progressFillRef} className={styles.progressFill} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
