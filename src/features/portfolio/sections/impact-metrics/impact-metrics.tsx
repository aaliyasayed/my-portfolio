'use client';

import { useEffect, useRef } from 'react';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import type { AboutItem, CaseStudiesPageData, ExperienceData, HeroData } from '@/lib/types';
import styles from './impact-metrics.module.scss';

interface ImpactMetricsProps {
  about: AboutItem;
  experience: ExperienceData;
  caseStudies?: CaseStudiesPageData;
  hero: HeroData;
  sectionNumber?: string;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function sineInOut(p: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * p);
}

function easeOutCubic(p: number): number {
  return 1 - Math.pow(1 - p, 3);
}

export function ImpactMetrics({ about, experience, caseStudies, sectionNumber }: ImpactMetricsProps) {
  const [headerRef, headerVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.16 });
  const sectionRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLLIElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shadeRefs = useRef<Array<HTMLDivElement | null>>([]);

  // IntersectionObserver-gated direct 1:1 rAF scroll choreography:
  // 1) Celer RisingSheet backdrop mask (GPU transform only, no animated border-radius/box-shadow)
  // 2) Deck-of-cards hinged unfold (origin-top-right) with GPU opacity shade veil
  useEffect(() => {
    const section = sectionRef.current;
    const sheet = sheetRef.current;
    if (!section || !sheet) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      sheet.style.transform = 'translate3d(0, 0, 0) scaleX(1)';
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        card.style.transform = 'none';
        card.classList.add(styles.rowRevealed);
        const shade = shadeRefs.current[i];
        if (shade) shade.style.opacity = '0';
      });
      return;
    }

    let vh = window.innerHeight || 1;
    let isListening = false;
    let ticking = false;
    let rafId = 0;
    let lastSheetP = -1;
    const lastRowP = [1, -1, -1, -1];
    const revealed = new Uint8Array(4);

    const markRevealed = (idx: number) => {
      if (revealed[idx]) return;
      revealed[idx] = 1;
      cardRefs.current[idx]?.classList.add(styles.rowRevealed);
    };

    const update = () => {
      ticking = false;
      rafId = 0;

      // READ PHASE ONLY (batch all geometry reads before any style writes)
      const sectionRect = section.getBoundingClientRect();
      const slot0Top = slotRefs.current[0]?.getBoundingClientRect().top ?? Infinity;
      const slotTops = [
        slot0Top,
        slotRefs.current[1]?.getBoundingClientRect().top ?? Infinity,
        slotRefs.current[2]?.getBoundingClientRect().top ?? Infinity,
        slotRefs.current[3]?.getBoundingClientRect().top ?? Infinity,
      ];

      const sheetP = clamp01((vh - sectionRect.top) / Math.max(1, vh * 0.3));
      const rowP1 = clamp01((vh * 0.95 - slotTops[1]) / Math.max(1, vh * 0.48));
      const rowP2 = clamp01((vh * 0.95 - slotTops[2]) / Math.max(1, vh * 0.48));
      const rowP3 = clamp01((vh * 0.95 - slotTops[3]) / Math.max(1, vh * 0.48));
      const rowPs = [1, rowP1, rowP2, rowP3];

      // WRITE PHASE ONLY (strictly GPU transform & opacity)
      if (Math.abs(sheetP - lastSheetP) >= 0.0005) {
        lastSheetP = sheetP;
        const easedSheet = sineInOut(sheetP);
        const sx = 0.9 + 0.1 * easedSheet;
        const sy = (1 - easedSheet) * 80;
        sheet.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0) scaleX(${sx.toFixed(4)})`;
      }

      if (slot0Top < vh * 0.9) {
        markRevealed(0);
      }

      for (let i = 1; i <= 3; i++) {
        const p = rowPs[i];
        if (Math.abs(p - lastRowP[i]) < 0.0005) continue;
        lastRowP[i] = p;

        const card = cardRefs.current[i];
        if (card) {
          const t = 1 - easeOutCubic(p);
          const translateY = -t * 105;
          const rotate = -t * 3.2;
          card.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg)`;
          const shade = shadeRefs.current[i];
          if (shade) {
            shade.style.opacity = (t * 0.72).toFixed(3);
          }
        }
        if (p >= 0.45) {
          markRevealed(i);
        }
      }
    };

    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      vh = window.innerHeight || 1;
      lastSheetP = -1;
      lastRowP[1] = -1;
      lastRowP[2] = -1;
      lastRowP[3] = -1;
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

    update();
    io.observe(section);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      detachScroll();
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const years = about.yearsOfExperience?.trim() || '8+';
  const companies = experience.jobs
    .map((j) => j.company.replace(/\s*\(.*?\)\s*/g, '').trim())
    .filter((c) => c && !/independent/i.test(c))
    .slice(0, 4);
  const companySummary =
    companies.length > 0 ? companies.join(', ') : 'ACKO, Furlenco, Sigtuple, Mentigo.app';

  const hasPerfStudy = Boolean(
    caseStudies?.items?.some((c) => /performance|lighthouse|wcag/i.test(c.title + c.tags.join(' '))),
  );

  return (
    <section
      ref={sectionRef}
      id="metrics"
      aria-label="Impact metrics"
      className={styles.section}
    >
      {/* Inverted shadow mask frame (matches Celer RisingSheet) */}
      <div aria-hidden="true" className={styles.sheetWrap}>
        <div ref={sheetRef} className={styles.sheet} />
      </div>

      <div className={styles.wrap}>
        <div className={`${styles.header} ${headerVisible ? styles.visible : ''}`} ref={headerRef}>
          <div>
            <p className={styles.kicker}>{sectionNumber || '03'} / Impact Metrics</p>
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

        <ul className={styles.rows}>
          {/* Row 1 (static top anchor) */}
          <li
            ref={(el) => {
              slotRefs.current[0] = el;
            }}
            className={`${styles.rowSlot} ${styles.slot0}`}
          >
            <div
              ref={(el) => {
                cardRefs.current[0] = el;
              }}
              className={styles.row}
            >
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
          </li>

          {/* Row 2 (unfolds from under Row 1) */}
          <li
            ref={(el) => {
              slotRefs.current[1] = el;
            }}
            className={`${styles.rowSlot} ${styles.slot1}`}
          >
            <div
              ref={(el) => {
                cardRefs.current[1] = el;
              }}
              className={styles.row}
            >
              <div
                ref={(el) => {
                  shadeRefs.current[1] = el;
                }}
                className={styles.rowShade}
                aria-hidden="true"
              />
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
          </li>

          {/* Row 3 (unfolds from under Row 2) */}
          <li
            ref={(el) => {
              slotRefs.current[2] = el;
            }}
            className={`${styles.rowSlot} ${styles.slot2}`}
          >
            <div
              ref={(el) => {
                cardRefs.current[2] = el;
              }}
              className={styles.row}
            >
              <div
                ref={(el) => {
                  shadeRefs.current[2] = el;
                }}
                className={styles.rowShade}
                aria-hidden="true"
              />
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
          </li>

          {/* Row 4 (unfolds from under Row 3) */}
          <li
            ref={(el) => {
              slotRefs.current[3] = el;
            }}
            className={`${styles.rowSlot} ${styles.slot3}`}
          >
            <div
              ref={(el) => {
                cardRefs.current[3] = el;
              }}
              className={styles.row}
            >
              <div
                ref={(el) => {
                  shadeRefs.current[3] = el;
                }}
                className={styles.rowShade}
                aria-hidden="true"
              />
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
          </li>
        </ul>
      </div>
    </section>
  );
}
