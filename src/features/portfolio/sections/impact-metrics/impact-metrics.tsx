'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { DEFAULT_IMPACT_METRICS } from '@/lib/portfolio-defaults';
import type {
  AboutItem,
  CaseStudiesPageData,
  ExperienceData,
  HeroData,
  ImpactMetricRow,
  ImpactMetricsData,
} from '@/lib/types';
import styles from './impact-metrics.module.scss';

interface ImpactMetricsProps {
  impactMetrics?: ImpactMetricsData;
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

function interpolate(template: string, years: string, companies: string): string {
  return template
    .replace(/\{years\}/g, years)
    .replace(/\{companies\}/g, companies);
}

export function ImpactMetrics({
  impactMetrics,
  about,
  experience,
  sectionNumber,
}: ImpactMetricsProps) {
  const [headerRef, headerVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.16 });
  const sectionRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLLIElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shadeRefs = useRef<Array<HTMLDivElement | null>>([]);

  const data = impactMetrics ?? DEFAULT_IMPACT_METRICS;
  const rows: ImpactMetricRow[] = useMemo(() => data.items ?? [], [data.items]);
  const rowCount = rows.length;

  const years = about.yearsOfExperience?.trim() || '8+';
  const companies = useMemo(() => {
    const list = (experience?.jobs ?? [])
      .map((j) => j.company.replace(/\s*\(.*?\)\s*/g, '').trim())
      .filter((c) => c && !/independent/i.test(c))
      .slice(0, 4);
    return list.length > 0 ? list.join(', ') : 'product teams';
  }, [experience?.jobs]);

  // IntersectionObserver-gated direct 1:1 rAF scroll choreography:
  // 1) Celer RisingSheet backdrop mask (GPU transform only)
  // 2) Deck-of-cards hinged unfold (origin-top-right) with GPU opacity shade veil
  useEffect(() => {
    if (rowCount === 0) return;
    const section = sectionRef.current;
    const sheet = sheetRef.current;
    if (!section || !sheet) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      sheet.style.transform = 'translate3d(0, 0, 0) scaleX(1)';
      for (let i = 0; i < rowCount; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        card.style.transform = 'none';
        card.classList.add(styles.rowRevealed);
        const shade = shadeRefs.current[i];
        if (shade) shade.style.opacity = '0';
      }
      return;
    }

    let vh = window.innerHeight || 1;
    let isListening = false;
    let ticking = false;
    let rafId = 0;
    let lastSheetP = -1;
    const lastRowP = new Array<number>(rowCount).fill(-1);
    lastRowP[0] = 1;
    const revealed = new Uint8Array(rowCount);

    const markRevealed = (idx: number) => {
      if (revealed[idx]) return;
      revealed[idx] = 1;
      cardRefs.current[idx]?.classList.add(styles.rowRevealed);
    };

    const update = () => {
      ticking = false;
      rafId = 0;

      // READ PHASE ONLY
      const sectionRect = section.getBoundingClientRect();
      const slotTops: number[] = [];
      for (let i = 0; i < rowCount; i++) {
        slotTops.push(slotRefs.current[i]?.getBoundingClientRect().top ?? Infinity);
      }

      const sheetP = clamp01((vh - sectionRect.top) / Math.max(1, vh * 0.3));

      // WRITE PHASE ONLY (strictly GPU transform & opacity)
      if (Math.abs(sheetP - lastSheetP) >= 0.0005) {
        lastSheetP = sheetP;
        const easedSheet = sineInOut(sheetP);
        const sx = 0.9 + 0.1 * easedSheet;
        const sy = (1 - easedSheet) * 80;
        sheet.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0) scaleX(${sx.toFixed(4)})`;
      }

      if (slotTops[0] < vh * 0.9) {
        markRevealed(0);
      }

      for (let i = 1; i < rowCount; i++) {
        const p = clamp01((vh * 0.95 - slotTops[i]) / Math.max(1, vh * 0.48));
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
      for (let i = 1; i < rowCount; i++) lastRowP[i] = -1;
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
  }, [rowCount]);

  if (rowCount === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="metrics"
      aria-label="Impact metrics"
      className={styles.section}
    >
      <div aria-hidden="true" className={styles.sheetWrap}>
        <div ref={sheetRef} className={styles.sheet} />
      </div>

      <div className={styles.wrap}>
        <div className={`${styles.header} ${headerVisible ? styles.visible : ''}`} ref={headerRef}>
          <div>
            <p className={styles.kicker}>
              {sectionNumber || '03'} / {data.kickerLabel || 'Impact Metrics'}
            </p>
            <h2 className={styles.heading}>
              <span className={styles.primary}>{data.headingPrimary}</span>
              <br />
              <span className={styles.muted}>{data.headingMuted}</span>
            </h2>
          </div>
          {data.lead && <p className={styles.lead}>{data.lead}</p>}
        </div>

        <ul className={styles.rows}>
          {rows.map((item, idx) => {
            const progress = clamp01(typeof item.vizProgress === 'number' ? item.vizProgress : 0.92);
            const valueText = interpolate(item.value, years, companies);
            const descText = interpolate(item.description, years, companies);
            const slotClass =
              idx === 0
                ? styles.slot0
                : idx === 1
                  ? styles.slot1
                  : idx === 2
                    ? styles.slot2
                    : styles.slot3;

            return (
              <li
                key={`${item.title}-${idx}`}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className={`${styles.rowSlot} ${slotClass}`}
                style={{ zIndex: Math.max(1, 20 - idx) }}
              >
                <div
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={styles.row}
                >
                  {idx > 0 && (
                    <div
                      ref={(el) => {
                        shadeRefs.current[idx] = el;
                      }}
                      className={styles.rowShade}
                      aria-hidden="true"
                    />
                  )}
                  <div className={styles.valueCol}>
                    <span
                      className={`${styles.value} ${item.accentValue ? styles.valuePink : ''}`}
                    >
                      {valueText}
                    </span>
                  </div>
                  <div className={styles.copyCol}>
                    <h3 className={styles.rowTitle}>{item.title}</h3>
                    <p className={styles.rowText}>{descText}</p>
                  </div>
                  <div className={styles.vizCol}>
                    {item.vizType === 'progress' && (
                      <>
                        <div className={styles.barHeader}>
                          <span>{item.vizLeftLabel || `${about.careerStartYear || '2018'} → Present`}</span>
                          <span className={styles.pinkText}>{item.vizRightLabel || 'Active'}</span>
                        </div>
                        <div className={styles.track}>
                          <div
                            className={`${styles.fill} ${styles.fillGradient}`}
                            style={{ '--sx': progress } as React.CSSProperties}
                          />
                        </div>
                      </>
                    )}

                    {item.vizType === 'comparison' && (
                      <div className={styles.barGroup}>
                        <div>
                          <div className={styles.barHeader}>
                            <span className={styles.dimText}>
                              {item.vizCompareBaselineLabel || 'Baseline'}
                            </span>
                            <span className={styles.dimText}>
                              {item.vizCompareBaselineValue || '100%'}
                            </span>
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
                            <span className={styles.pinkText}>
                              {item.vizCompareTargetLabel || 'After'}
                            </span>
                            <span className={styles.pinkText}>
                              {item.vizCompareTargetValue || '120%'}
                            </span>
                          </div>
                          <div className={styles.track}>
                            <div
                              className={`${styles.fill} ${styles.fillPink}`}
                              style={{ '--sx': progress } as React.CSSProperties}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {item.vizType === 'sparkline' && (
                      <svg
                        viewBox="0 0 280 50"
                        className={styles.sparkSvg}
                        aria-label={`${item.title} progression`}
                      >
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
                    )}

                    {item.vizType === 'status' && (
                      <div className={styles.statusPill}>
                        <span className={styles.statusLabel}>
                          {item.vizStatusLabel || 'build · verify'}
                        </span>
                        <span className={styles.statusPass}>
                          {item.vizStatusBadge || 'PASS'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
