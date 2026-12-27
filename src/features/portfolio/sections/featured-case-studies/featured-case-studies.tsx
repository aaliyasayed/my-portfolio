'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef } from 'react';
import type { CaseStudiesPageData } from '@/lib/types';
import styles from './featured-case-studies.module.scss';

interface FeaturedCaseStudiesProps {
  caseStudies?: CaseStudiesPageData;
  sectionNumber?: string;
}

interface CascadeStep {
  index: string;
  title: string;
  description: string;
  logs: string[];
}

interface SegmentMeta {
  startDist: number;
  endDist: number;
  len: number;
}

const HIGHLIGHT_TERMS = [
  'Cloudflare Workers',
  'Next.js 16',
  'Lighthouse',
  'Performance',
  'Core Web Vitals',
  'WCAG',
  'Accessibility',
  'React',
];

function decodeHtml(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCascadeSteps(html: string): CascadeStep[] {
  const matches = Array.from(html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi));
  if (matches.length === 0) return [];

  return matches.slice(0, 4).map((m, idx) => {
    const raw = m[1];
    const strongMatch = raw.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i);
    const title = strongMatch
      ? decodeHtml(strongMatch[1]).replace(/:$/, '')
      : `Step 0${idx + 1}`;
    const body = decodeHtml(raw.replace(/<strong[^>]*>[\s\S]*?<\/strong>\s*:?\s*/i, ''));

    const sentences = body
      .split(/(?<=[.,;])\s+(?=[a-zA-Z0-9`"'<])/)
      .map((s) => s.replace(/\.$/, '').trim())
      .filter(Boolean);

    const logs: string[] = [];
    if (sentences.length >= 2) {
      logs.push(sentences[0]);
      logs.push(sentences.slice(1).join(' '));
    } else if (body.length > 56) {
      const mid = body.indexOf(' and ', 18);
      if (mid > 0) {
        logs.push(body.slice(0, mid).replace(/\.$/, '').trim());
        logs.push(body.slice(mid + 5).replace(/\.$/, '').trim());
      } else {
        logs.push(body.replace(/\.$/, ''));
      }
    } else if (body) {
      logs.push(body.replace(/\.$/, ''));
    }

    return {
      index: `0${idx + 1}`,
      title,
      description: body,
      logs: logs.slice(0, 2),
    };
  });
}

function renderHighlightedTitle(title: string, extraTerms: string[]) {
  const terms = Array.from(new Set([...extraTerms, ...HIGHLIGHT_TERMS]))
    .filter((t) => t.length >= 3)
    .sort((a, b) => b.length - a.length);

  if (terms.length === 0) return title;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = title.split(regex);

  return parts.map((part, i) => {
    const isMatch = terms.some((t) => t.toLowerCase() === part.toLowerCase());
    return isMatch ? (
      <span key={i} className={styles.highlight}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}

export function FeaturedCaseStudies({ caseStudies, sectionNumber }: FeaturedCaseStudiesProps) {
  const cascadeRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const summaryRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const basePathRefs = useRef<Array<SVGPathElement | null>>([]);
  const activePathRefs = useRef<Array<SVGPathElement | null>>([]);
  const haloRef = useRef<SVGCircleElement>(null);
  const coreRef = useRef<SVGCircleElement>(null);
  const segmentsRef = useRef<SegmentMeta[]>([]);
  const totalLenRef = useRef(0);

  const study = useMemo(() => {
    if (!caseStudies?.visible) return null;
    const all = caseStudies.items ?? [];
    return all.find((c) => c.featured) ?? all[0] ?? null;
  }, [caseStudies]);

  const steps = useMemo<CascadeStep[]>(() => {
    if (!study) return [];
    const parsed = study.approach ? parseCascadeSteps(study.approach) : [];
    if (parsed.length > 0) return parsed;
    return [
      {
        index: '01',
        title: 'Challenge Identified',
        description: study.subtitle,
        logs: [study.category, study.readTime],
      },
      {
        index: '02',
        title: 'Architecture & Delivery',
        description: 'Engineered for measurable performance, accessibility, and maintainability.',
        logs: (study.metrics ?? []).slice(0, 2).map((m) => `${m.label}: ${m.value}`),
      },
    ];
  }, [study]);

  const segmentCount = steps.length + 1;

  useEffect(() => {
    if (!study || steps.length === 0) return;

    const cascadeEl = cascadeRef.current;
    const svgEl = svgRef.current;
    const haloEl = haloRef.current;
    const coreEl = coreRef.current;
    const summaryEl = summaryRef.current;

    if (!cascadeEl || !svgEl || !haloEl || !coreEl || !summaryEl) {
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let targetProgress = 0;
    let displayProgress = 0;

    const computeScrollTarget = () => {
      const wrapRect = cascadeEl.getBoundingClientRect();
      const sumRect = summaryEl.getBoundingClientRect();
      const startY = wrapRect.top - window.innerHeight * 0.55;
      const endY = sumRect.top - window.innerHeight * 0.55;
      const span = Math.max(1, endY - startY);
      return Math.max(0, Math.min(1, -startY / span));
    };

    const applyProgress = (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const segments = segmentsRef.current;
      const total = totalLenRef.current;
      const dist = clamped * total;

      let beaconPt: DOMPoint | null = null;

      segments.forEach((seg, i) => {
        const pathEl = activePathRefs.current[i];
        if (!pathEl) return;

        if (dist <= seg.startDist || seg.len <= 0) {
          pathEl.style.opacity = '0';
          pathEl.style.strokeDasharray = `${seg.len} ${seg.len + 10}`;
          pathEl.style.strokeDashoffset = `${seg.len}`;
        } else if (dist >= seg.endDist) {
          pathEl.style.opacity = '1';
          pathEl.style.strokeDasharray = `${seg.len} ${seg.len + 10}`;
          pathEl.style.strokeDashoffset = '0';
          if (i === segments.length - 1) {
            beaconPt = pathEl.getPointAtLength(seg.len);
          }
        } else {
          const local = dist - seg.startDist;
          pathEl.style.opacity = '1';
          pathEl.style.strokeDasharray = `${seg.len} ${seg.len + 10}`;
          pathEl.style.strokeDashoffset = `${seg.len - local}`;
          beaconPt = pathEl.getPointAtLength(local);
        }
      });

      if (beaconPt && dist > 1) {
        const pt: DOMPoint = beaconPt;
        const cx = pt.x.toFixed(1);
        const cy = pt.y.toFixed(1);
        haloEl.setAttribute('cx', cx);
        haloEl.setAttribute('cy', cy);
        coreEl.setAttribute('cx', cx);
        coreEl.setAttribute('cy', cy);
        haloEl.style.opacity = '1';
        coreEl.style.opacity = '1';
      } else {
        haloEl.style.opacity = '0';
        coreEl.style.opacity = '0';
      }

      // Highlight card strictly after the beacon finishes reaching its top edge
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const enterSeg = segments[idx];
        const nextSeg = segments[idx + 1];
        const touched = enterSeg ? dist >= enterSeg.endDist - 1 : false;
        const completed = nextSeg ? dist >= nextSeg.endDist - 1 : dist >= total - 2;
        if (completed) {
          el.dataset.state = 'done';
        } else if (touched) {
          el.dataset.state = 'active';
        } else {
          el.dataset.state = 'idle';
        }
      });

      summaryEl.dataset.lit = total > 0 && dist >= total - 2 ? 'true' : 'false';
    };

    const tick = () => {
      const diff = targetProgress - displayProgress;
      if (Math.abs(diff) < 0.0004) {
        displayProgress = targetProgress;
        applyProgress(displayProgress);
        rafId = 0;
        return;
      }
      displayProgress += diff * 0.075;
      applyProgress(displayProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const kickLoop = () => {
      if (reduced || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const measurePath = () => {
      const wrapRect = cascadeEl.getBoundingClientRect();
      const w = wrapRect.width;
      const h = wrapRect.height;
      if (w <= 0 || h <= 0) return;

      const vb = `0 0 ${w} ${h}`;
      svgEl.setAttribute('viewBox', vb);
      const isDesktop = window.innerWidth >= 768;

      const cards = cardRefs.current.slice(0, steps.length).filter((c): c is HTMLElement => Boolean(c));
      if (cards.length === 0) return;

      const rects = cards.map((c) => {
        const r = c.getBoundingClientRect();
        return {
          left: r.left - wrapRect.left,
          right: r.right - wrapRect.left,
          top: r.top - wrapRect.top,
          bottom: r.bottom - wrapRect.top,
          midY: r.top - wrapRect.top + r.height * 0.5,
        };
      });

      const sumR = summaryEl.getBoundingClientRect();
      const sumRect = {
        left: sumR.left - wrapRect.left,
        right: sumR.right - wrapRect.left,
        top: sumR.top - wrapRect.top,
      };

      const dList: string[] = [];

      if (isDesktop) {
        // Segment 0: Entry drop from top to card 0
        const entryX = rects[0].left + 28;
        dList.push(`M ${entryX} 0 L ${entryX} ${rects[0].top}`);

        // Segments 1..N-1: Exit right edge of card i -> step right -> drop onto top of card i+1
        for (let i = 0; i < rects.length - 1; i++) {
          const cur = rects[i];
          const nxt = rects[i + 1];
          const dropX = Math.min(nxt.right - 24, cur.right + 28);
          dList.push(`M ${cur.right} ${cur.midY} L ${dropX} ${cur.midY} L ${dropX} ${nxt.top}`);
        }

        // Final segment: Last card bottom straight into summary bar top
        const last = rects[rects.length - 1];
        const finalX = Math.min(sumRect.right - 96, last.left + (last.right - last.left) * 0.6);
        dList.push(`M ${finalX} ${last.bottom} L ${finalX} ${sumRect.top}`);
      } else {
        const railX = 12;
        dList.push(`M ${railX} 0 L ${railX} ${rects[0].top}`);
        for (let i = 0; i < rects.length - 1; i++) {
          dList.push(`M ${railX} ${rects[i].top} L ${railX} ${rects[i + 1].top}`);
        }
        dList.push(`M ${railX} ${rects[rects.length - 1].top} L ${railX} ${sumRect.top}`);
      }

      const meta: SegmentMeta[] = [];
      let cum = 0;

      dList.forEach((d, i) => {
        const baseEl = basePathRefs.current[i];
        const activeEl = activePathRefs.current[i];
        if (!baseEl || !activeEl) return;
        baseEl.setAttribute('d', d);
        activeEl.setAttribute('d', d);
        const len = activeEl.getTotalLength();
        meta.push({ startDist: cum, endDist: cum + len, len });
        cum += len;
      });

      segmentsRef.current = meta;
      totalLenRef.current = cum;

      if (reduced) {
        targetProgress = 1;
        displayProgress = 1;
        applyProgress(1);
      } else {
        targetProgress = computeScrollTarget();
        displayProgress = targetProgress;
        applyProgress(displayProgress);
      }
    };

    const onScroll = () => {
      if (reduced) return;
      targetProgress = computeScrollTarget();
      kickLoop();
    };

    const ro = new ResizeObserver(() => measurePath());
    ro.observe(cascadeEl);
    measurePath();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measurePath, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measurePath);
    };
  }, [steps.length, study]);

  if (!study) return null;

  const summaryMetrics = (study.metrics ?? []).slice(0, 3).map((m) => m.value).join(' · ');

  return (
    <section
      id="featured-case-studies"
      aria-label="Featured case study trace"
      className={styles.section}
    >
      <div className={styles.wrap}>
        <div className={styles.header}>
          <p className={styles.kicker}>{sectionNumber || '01'} / Featured Case Study</p>
          <h2 className={styles.heading}>
            {renderHighlightedTitle(study.title, study.tags)}
          </h2>
          <p className={styles.subMeta}>
            {study.category} · {study.publishedAt} · {study.readTime}
          </p>
        </div>

        <div ref={cascadeRef} className={styles.cascade}>
          {/* Individual per-segment SVG connectors + clean 2-layer beacon (behind cards) */}
          <svg ref={svgRef} className={styles.connectorSvg} aria-hidden="true">
            <defs>
              <radialGradient id="caseBeaconGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff3fa0" stopOpacity="0.72" />
                <stop offset="45%" stopColor="#ff3fa0" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ff3fa0" stopOpacity="0" />
              </radialGradient>
            </defs>
            {Array.from({ length: segmentCount }).map((_, i) => (
              <path
                key={`base-${i}`}
                ref={(el) => {
                  basePathRefs.current[i] = el;
                }}
                className={styles.basePath}
                fill="none"
                strokeWidth="1.25"
              />
            ))}
            {Array.from({ length: segmentCount }).map((_, i) => (
              <path
                key={`active-${i}`}
                ref={(el) => {
                  activePathRefs.current[i] = el;
                }}
                className={styles.activePath}
                fill="none"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0 }}
              />
            ))}
            <circle ref={haloRef} r="22" fill="url(#caseBeaconGlow)" className={styles.beaconHalo} />
            <circle ref={coreRef} r="3.6" className={styles.beaconCore} />
          </svg>

          <div className={styles.steps}>
            {steps.map((step, idx) => (
              <article
                key={step.index}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-state="idle"
                className={`${styles.card} ${styles[`pos${idx}`] ?? ''}`}
              >
                <div className={styles.cardTop}>
                  <span className={styles.stepNum}>{step.index}</span>
                  <span className={styles.statusText}>
                    {idx === steps.length - 1 ? 'Verified' : 'Running'}
                  </span>
                </div>

                <h3 className={styles.cardTitle}>{step.title}</h3>
                <p className={styles.cardDesc}>{step.description}</p>

                <div className={styles.logs}>
                  {step.logs.map((line, i) => (
                    <p
                      key={i}
                      className={styles.logLine}
                      style={{ transitionDelay: `${i * 140}ms` }}
                    >
                      <span className={styles.logArrow} aria-hidden="true">
                        ›
                      </span>
                      <span>{line}</span>
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div ref={summaryRef} data-lit="false" className={styles.summary}>
            <div className={styles.summaryLeft}>
              <span className={styles.summaryBig}>{study.readTime.replace(' read', '')}</span>
              <span className={styles.summarySub}>From audit to production</span>
            </div>
            <div className={styles.summaryRight}>
              {summaryMetrics && <span className={styles.summaryMetrics}>{summaryMetrics}</span>}
              <Link href={`/case-studies/${study.slug}`} className={styles.summaryLink}>
                <span className={styles.summaryDot} aria-hidden="true" />
                Read full case study →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
