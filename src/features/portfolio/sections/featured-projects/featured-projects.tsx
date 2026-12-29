'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ProjectsPageData } from '@/lib/types';
import styles from './featured-projects.module.scss';

interface FeaturedProjectsProps {
  projects?: ProjectsPageData;
}

const GRADIENTS = ['gradCopper', 'gradSlate', 'gradForest', 'gradPlum'] as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function power2Out(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const railViewportRef = useRef<HTMLDivElement>(null);
  const railTrackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0 });

  const isVisible = Boolean(projects?.visible);
  const allItems = projects?.items ?? [];
  const featured = allItems.filter((p) => p.featured);
  const items = featured.length > 0 ? featured : allItems;
  const itemCount = items.length;
  const fewCards = itemCount <= 3;

  useEffect(() => {
    if (!isVisible || itemCount === 0) return;
    const scrollTrack = scrollTrackRef.current;
    const railViewport = railViewportRef.current;
    const railTrack = railTrackRef.current;
    if (!scrollTrack || !railViewport || !railTrack) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      scrollTrack.style.height = '';
      railTrack.style.transform = '';
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    let vh = window.innerHeight || 1;
    let isDesktop = window.innerWidth >= 744;
    let isListening = false;
    let ticking = false;
    let rafId = 0;
    let dist = 0;
    let pinned = false;
    let lastEnter = -1;
    let lastX = -1;

    const measure = () => {
      vh = window.innerHeight || 1;
      isDesktop = window.innerWidth >= 744;
      if (!isDesktop) {
        pinned = false;
        dist = 0;
        scrollTrack.style.height = '';
        railTrack.style.transform = '';
        lastEnter = -1;
        lastX = -1;
        return;
      }

      const last = railTrack.lastElementChild as HTMLElement | null;
      const padLeft = parseFloat(window.getComputedStyle(railTrack).paddingLeft) || 0;
      dist = last
        ? Math.max(0, last.offsetLeft + last.offsetWidth - (railViewport.clientWidth - padLeft))
        : 0;

      if (dist > 0) {
        pinned = true;
        scrollTrack.style.height = `calc(100svh + ${Math.round(dist)}px + var(--tail))`;
      } else {
        pinned = false;
        scrollTrack.style.height = '';
        railTrack.style.transform = '';
      }
      lastEnter = -1;
      lastX = -1;
    };

    const applyVisuals = (enter: number, x: number) => {
      if (Math.abs(enter - lastEnter) >= 0.0005) {
        lastEnter = enter;
        const totalWindow = 1 + Math.max(0, itemCount - 1) * 0.14;
        for (let i = 0; i < itemCount; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          if (!isDesktop) {
            el.style.opacity = '1';
            el.style.transform = 'none';
            continue;
          }
          const local = clamp01((enter * totalWindow - i * 0.14) / 1);
          const eased = power2Out(local);
          el.style.opacity = eased.toFixed(3);
          el.style.transform = `translate3d(0, ${((1 - eased) * 140).toFixed(1)}px, 0)`;
        }
      }

      if (pinned) {
        if (Math.abs(x - lastX) >= 0.25) {
          lastX = x;
          railTrack.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
        }
      } else if (lastX !== 0) {
        lastX = 0;
        railTrack.style.transform = '';
      }
    };

    const update = () => {
      ticking = false;
      rafId = 0;
      const rect = scrollTrack.getBoundingClientRect();

      // Phase 1: pre-pin staggered vertical card rise (section top: vh -> 0)
      const enter = clamp01((vh - rect.top) / vh);

      // Phase 2: uniform horizontal rail scrub (section top: 0 -> -dist)
      const x = pinned && dist > 0 ? Math.max(0, Math.min(dist, -rect.top)) : 0;

      applyVisuals(enter, x);
    };

    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      update();
    };

    const attachScroll = () => {
      if (isListening) return;
      isListening = true;
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
    };

    const detachScroll = () => {
      if (!isListening) return;
      isListening = false;
      window.removeEventListener('scroll', scheduleUpdate);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        ticking = false;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          attachScroll();
          update();
        } else {
          detachScroll();
        }
      },
      { rootMargin: '200px 0px 200px 0px' },
    );

    const ro = new ResizeObserver(() => {
      measure();
      update();
    });

    measure();
    update();

    io.observe(scrollTrack);
    ro.observe(railTrack);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      detachScroll();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [isVisible, itemCount]);

  if (!isVisible || itemCount === 0) return null;

  const isPinnedMode = () =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 744 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    Boolean(scrollTrackRef.current?.style.height);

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
        <div className={`${styles.stickyStage} ${fewCards ? styles.fewCards : ''}`}>
          <div className={styles.headerWrap}>
            <div className={styles.header}>
              <h2 className={styles.heading}>
                <span className={styles.primary}>
                  {projects?.featuredHeadingPrimary || 'Selected Work'}
                </span>
                <br />
                <span className={styles.muted}>
                  {projects?.featuredHeadingMuted || 'Built to Scale.'}
                </span>
              </h2>

              <div className={styles.headerRight}>
                <p className={styles.lead}>
                  {projects?.featuredLead ||
                    'Real products shipped end-to-end — from SaaS platforms and custom dashboards to accessible web apps.'}
                </p>
                <Link href="/projects" className={styles.viewAll}>
                  {projects?.viewAllLabel || 'View all projects →'}
                </Link>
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
                const shortDesc = project.tagline || project.summary;
                const host = project.liveUrl
                  ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
                  : project.role;

                return (
                  <article
                    key={project.slug}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className={styles.item}
                  >
                    <Link href={`/projects/${project.slug}`} className={styles.cardLink}>
                      <div className={styles.surface}>
                        <div className={`${styles.surfaceBg} ${gradClass}`} aria-hidden="true" />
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

                    <h3 className={styles.caption}>
                      <span className={styles.captionTitle}>{shortTitle}.</span>{' '}
                      <span className={styles.captionText}>{shortDesc}</span>
                    </h3>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
