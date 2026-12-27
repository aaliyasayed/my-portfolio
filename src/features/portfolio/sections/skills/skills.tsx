'use client';

import { useEffect, useMemo, useRef, useState, memo } from 'react';
import type { AboutItem, SkillsData } from '@/lib/types';
import { BrandMark } from '@/components/brand-mark/brand-mark';
import styles from './skills.module.scss';

interface SkillsProps {
  skills: SkillsData;
  about?: AboutItem;
}

interface OrbitSkill {
  id: string;
  name: string;
  note: string;
}

const ORBIT_SKILLS: OrbitSkill[] = [
  { id: 'react', name: 'React.js', note: 'React.js · Concurrent UI, custom hooks & reusable component systems' },
  { id: 'nextjs', name: 'Next.js', note: 'Next.js · App Router, RSC, streaming & OpenNext edge deployments' },
  { id: 'typescript', name: 'TypeScript', note: 'TypeScript · Strict end-to-end typing & schema-validated APIs' },
  { id: 'javascript', name: 'JavaScript', note: 'JavaScript · ESNext, async architecture & DOM performance' },
  { id: 'redux', name: 'Redux', note: 'Redux · Redux Toolkit, Thunk & scalable client state patterns' },
  { id: 'html5', name: 'HTML5', note: 'HTML5 · Semantic landmarks, SEO structure & native browser APIs' },
  { id: 'css3', name: 'CSS3', note: 'CSS3 · Grid, Subgrid, fluid scales & GPU-composited animations' },
  { id: 'scss', name: 'SCSS', note: 'SCSS · CSS Modules, design tokens & maintainable style systems' },
  { id: 'tailwind', name: 'Tailwind CSS', note: 'Tailwind CSS · Utility-first design systems & responsive layouts' },
  { id: 'wcag', name: 'WCAG 2.1 AA', note: 'WCAG 2.1 AA · Keyboard navigation, ARIA semantics & contrast audits' },
  { id: 'nodejs', name: 'Node.js', note: 'Node.js · Backend runtime, tooling scripts & API integrations' },
  { id: 'express', name: 'Express.js', note: 'Express.js · REST API development, middleware & backend services' },
  { id: 'git', name: 'Git', note: 'Git · Branching workflows, code reviews & clean commit history' },
  { id: 'docker', name: 'Docker', note: 'Docker · Containerized dev environments & repeatable builds' },
  { id: 'playwright', name: 'Playwright', note: 'Playwright · End-to-end browser testing & visual verification' },
  { id: 'jest', name: 'Jest', note: 'Jest · Unit testing, TDD components & regression safety' },
];

const CHAOS_POS: Array<[number, number, number]> = [
  [-515, -180, -16],
  [-335, -222, 13],
  [-120, -210, -10],
  [115, -225, 14],
  [340, -192, -12],
  [520, -140, 10],
  [540, 20, -15],
  [455, 165, 12],
  [265, 215, -9],
  [45, 224, 15],
  [-195, 212, -13],
  [-410, 178, 11],
  [-535, 62, -8],
  [-505, -52, 17],
  [-220, -98, -14],
  [235, -92, 10],
];

function SkillIcon({ id }: { id: string }) {
  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" />
          <path d="M9 15.5V8.5l7.2 9" />
          <path d="M15 8.5v4.2" />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" />
          <text x="12" y="15.8" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.2" fontWeight="700" fontFamily="var(--font-mono)">
            TS
          </text>
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" />
          <text x="12" y="15.8" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.2" fontWeight="700" fontFamily="var(--font-mono)">
            JS
          </text>
        </svg>
      );
    case 'redux':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="5.5" r="2" fill="currentColor" stroke="none" />
          <circle cx="6.2" cy="16.5" r="2" fill="currentColor" stroke="none" />
          <circle cx="17.8" cy="16.5" r="2" fill="currentColor" stroke="none" />
          <path d="M10.4 7.1A6.8 6.8 0 0 0 6.8 14.3" />
          <path d="M8.5 17.5a6.8 6.8 0 0 0 7.1 0" />
          <path d="M17.2 14.3a6.8 6.8 0 0 0-3.6-7.2" />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d="M4.5 3.5h15l-1.4 14.8L12 20.5l-6.1-2.2L4.5 3.5Z" />
          <path d="M15.4 8H8.7l.3 3.4h6l-.4 4.2-2.6.9-2.6-.9-.2-1.8" />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d="M4.5 3.5h15l-1.4 14.8L12 20.5l-6.1-2.2L4.5 3.5Z" />
          <path d="M8.4 8h7.2l-.4 3.4H9.4l.1 0h5.4l-.4 4.2-2.5.9-2.5-.9-.2-1.7" />
        </svg>
      );
    case 'scss':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8.5 4.5C6.5 4.5 6 6 6 7.5v2.2C6 11 5 12 3.8 12c1.2 0 2.2 1 2.2 2.3v2.2c0 1.5.5 3 2.5 3" />
          <path d="M15.5 4.5c2 0 2.5 1.5 2.5 3v2.2c0 1.3 1 2.3 2.2 2.3-1.2 0-2.2 1-2.2 2.3v2.2c0 1.5-.5 3-2.5 3" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 6c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.4.7.2 1.3.7 1.8 1.3.9 1 2 2.1 4.4 2.1 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.4-.7-.2-1.3-.7-1.8-1.3C15.5 7.1 14.4 6 12 6Z" />
          <path d="M7.2 12c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.4.7.2 1.3.7 1.8 1.3.9 1 2 2.1 4.4 2.1 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.4-.7-.2-1.3-.7-1.8-1.3-.9-1-2-2.1-4.4-2.1Z" />
        </svg>
      );
    case 'wcag':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" />
          <circle cx="12" cy="7.3" r="1.4" fill="currentColor" stroke="none" />
          <path d="M7.5 10.2h9" />
          <path d="M12 10.2v3.6l-2.3 3.9" />
          <path d="M12 13.8l2.3 3.9" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" />
          <path d="M9.5 15V9.2l5 5.6V9.2" strokeLinecap="round" />
        </svg>
      );
    case 'express':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 12h15" />
          <path d="m14.5 7 5 5-5 5" />
          <path d="M4.5 7v10" />
          <circle cx="9.2" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6.5" cy="6" r="2.1" />
          <circle cx="17.5" cy="8.5" r="2.1" />
          <circle cx="6.5" cy="18" r="2.1" />
          <path d="M6.5 8.2v7.6" />
          <path d="M17.5 10.6c0 4-5.5 3-11 5.2" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 13.5h13.8c1.1 0 2-.4 2.7-1.2-1-.6-2.1-.6-2.8-.2-.3-1-1-1.6-1.8-1.9-.5.9-.5 2.1.1 2.9" />
          <path d="M3.5 13.5c0 3.7 2.8 6 7 6 4.4 0 7.6-2.4 8.5-6.2" />
          <rect x="6" y="10.2" width="2.4" height="2.2" rx="0.4" />
          <rect x="9.1" y="10.2" width="2.4" height="2.2" rx="0.4" />
          <rect x="12.2" y="10.2" width="2.4" height="2.2" rx="0.4" />
          <rect x="9.1" y="7.2" width="2.4" height="2.2" rx="0.4" />
        </svg>
      );
    case 'playwright':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 6.5c2.2-1 4.8-1 7 0v4.8c0 2.9-1.6 5.2-3.5 5.9-1.9-.7-3.5-3-3.5-5.9V6.5Z" />
          <path d="M12.5 8.2c2.2-1 4.8-1 7 0v4.8c0 2.9-1.6 5.2-3.5 5.9-1.9-.7-3.5-3-3.5-5.9V8.2Z" />
          <circle cx="8" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="16" cy="12.2" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'jest':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" />
          <path d="m8.2 12.2 2.6 2.6 5.2-5.4" />
        </svg>
      );
  }
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export const Skills = memo(({ skills }: SkillsProps) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const chaosHeadingRef = useRef<HTMLDivElement>(null);
  const orbitHeadingRef = useRef<HTMLDivElement>(null);

  const skillItems = useMemo(
    () =>
      (skills?.items ?? []).map((item) => ({
        ...item,
        subtitle: (item.subtitle || '').replace(/WCGA/gi, 'WCAG'),
      })),
    [skills?.items],
  );

  // Auto-cycle active spotlight every 2.6s when not hovered/focused
  useEffect(() => {
    if (isPaused || ORBIT_SKILLS.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % ORBIT_SKILLS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [isPaused]);

  // Zero-re-render rAF lerp-damped scroll choreography: Chaos (0) → Orbit (1)
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let targetP = reduced ? 1 : 0;
    let displayP = reduced ? 1 : 0;

    const computeScrollTarget = () => {
      if (window.innerWidth < 768) return 1;
      const rect = trackEl.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const applyProgress = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      const e = easeOutCubic(p);
      const winW = window.innerWidth;
      const isMobile = winW < 768;
      const stageH = stageRef.current?.clientHeight || (isMobile ? 410 : 620);
      const orbitRadius = isMobile
        ? Math.round(Math.min(stageH * 0.39, winW * 0.39, 152))
        : Math.round(Math.min(stageH * 0.43, winW * 0.36, 252));
      const chaosScale = Math.min(1, Math.max(0.42, (winW - 96) / 1160));
      const chaosScaleY = isMobile ? 0.65 : Math.min(1, Math.max(0.7, stageH / 520));

      tileRefs.current.slice(0, ORBIT_SKILLS.length).forEach((el, i) => {
        if (!el) return;
        const [cx, cy, rot] = CHAOS_POS[i % CHAOS_POS.length];
        const angle = (i / ORBIT_SKILLS.length) * Math.PI * 2 - Math.PI / 2;
        const ox = Math.cos(angle) * orbitRadius;
        const oy = Math.sin(angle) * orbitRadius;

        const tx = lerp(cx * chaosScale, ox, e);
        const ty = lerp(cy * chaosScaleY, oy, e);
        const r = lerp(rot, 0, e);
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${r.toFixed(1)}deg)`;
      });

      if (ringOuterRef.current) {
        const d = orbitRadius * 2;
        ringOuterRef.current.style.width = `${d}px`;
        ringOuterRef.current.style.height = `${d}px`;
        ringOuterRef.current.style.opacity = e.toFixed(3);
        ringOuterRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${lerp(0.84, 1, e).toFixed(3)})`;
      }

      if (ringInnerRef.current) {
        const d = Math.round(orbitRadius * 1.26);
        ringInnerRef.current.style.width = `${d}px`;
        ringInnerRef.current.style.height = `${d}px`;
        ringInnerRef.current.style.opacity = e.toFixed(3);
        ringInnerRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${lerp(0.78, 1, e).toFixed(3)})`;
      }

      if (hubRef.current) {
        hubRef.current.style.opacity = lerp(0.32, 1, e).toFixed(3);
        hubRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${lerp(0.78, 1, e).toFixed(3)})`;
      }

      if (chaosHeadingRef.current && orbitHeadingRef.current) {
        const chaosOp = Math.max(0, 1 - p * 2.1);
        const orbitOp = Math.max(0, (p - 0.38) * 1.9);
        chaosHeadingRef.current.style.opacity = Math.min(1, chaosOp).toFixed(3);
        chaosHeadingRef.current.style.transform = `translate3d(0, ${(-p * 14).toFixed(1)}px, 0)`;
        orbitHeadingRef.current.style.opacity = Math.min(1, orbitOp).toFixed(3);
        orbitHeadingRef.current.style.transform = `translate3d(0, ${((1 - Math.min(1, orbitOp)) * 14).toFixed(1)}px, 0)`;
      }
    };

    const tick = () => {
      const diff = targetP - displayP;
      if (Math.abs(diff) < 0.001) {
        displayP = targetP;
        applyProgress(displayP);
        rafId = 0;
        return;
      }
      displayP += diff * 0.1;
      applyProgress(displayP);
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (reduced || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (reduced) return;
      targetP = computeScrollTarget();
      kick();
    };

    const onResize = () => {
      targetP = reduced ? 1 : computeScrollTarget();
      displayP = targetP;
      applyProgress(displayP);
    };

    targetP = reduced ? 1 : computeScrollTarget();
    displayP = targetP;
    applyProgress(displayP);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const activeSkill = ORBIT_SKILLS[activeIdx] ?? ORBIT_SKILLS[0];

  return (
    <section id="skills" aria-label="Skills and architecture" className={styles.section}>
      {/* Part A: Dark #000 Sticky Scroll-Scrubbed 16-Icon Chaos → Orbit */}
      <div ref={trackRef} className={styles.scrollTrack}>
        <div className={styles.stickyStage}>
          <div className={styles.stageWrap}>
            <div className={styles.header}>
              <div className={styles.headingStack}>
                <p className={styles.kicker}>05 / {skills?.heading || 'Skills'} &amp; Architecture</p>
                <div className={styles.headingOverlay}>
                  <h2 ref={chaosHeadingRef} className={`${styles.heading} ${styles.headingLayer}`}>
                    <span className={styles.primary}>Scattered Tools</span>
                    <br />
                    <span className={styles.muted}>Are Chaos.</span>
                  </h2>
                  <h2
                    ref={orbitHeadingRef}
                    className={`${styles.heading} ${styles.headingLayer} ${styles.headingOrbit}`}
                  >
                    <span className={styles.primary}>Every Tool, One Stack</span>
                    <br />
                    <span className={styles.muted}>In One Orbit.</span>
                  </h2>
                </div>
              </div>
            </div>

            <div
              ref={stageRef}
              className={styles.stage}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div ref={ringOuterRef} className={styles.ringOuter} aria-hidden="true" />
              <div ref={ringInnerRef} className={styles.ringInner} aria-hidden="true" />

              <div ref={hubRef} className={styles.hub}>
                <div className={styles.hubCircle}>
                  <BrandMark size={26} />
                </div>
                <div className={styles.hubLabels}>
                  <span className={styles.hubTitle}>UI Engineer</span>
                  <span className={styles.hubMeta}>Design × Code</span>
                </div>
              </div>

              {ORBIT_SKILLS.map((skill, i) => (
                <button
                  key={skill.id}
                  ref={(el) => {
                    tileRefs.current[i] = el;
                  }}
                  type="button"
                  aria-label={skill.name}
                  title={skill.name}
                  className={`${styles.tile} ${i === activeIdx ? styles.tileActive : ''}`}
                  onClick={() => {
                    setIsPaused(true);
                    setActiveIdx(i);
                  }}
                  onMouseEnter={() => setActiveIdx(i)}
                  onFocus={() => {
                    setIsPaused(true);
                    setActiveIdx(i);
                  }}
                >
                  <span className={styles.tileIcon}>
                    <SkillIcon id={skill.id} />
                  </span>
                </button>
              ))}
            </div>

            {activeSkill && (
              <div className={styles.readoutWrap}>
                <div className={styles.readout} aria-live="polite">
                  <span className={styles.readoutDot} aria-hidden="true" />
                  <span className={styles.readoutText}>{activeSkill.note}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Part B: Light #f4f3f7 Skill Details & Animated SVG Illustrations */}
      <div className={styles.lightBand}>
        <div className={styles.wrap}>
          <div className={styles.lightHeader}>
            <div>
              <p className={styles.kicker}>Architecture &amp; Craft</p>
              <h2 className={styles.lightHeading}>
                <span className={styles.inkPrimary}>Crafted in</span>
                <br />
                <span className={styles.inkMuted}>Every Layer.</span>
              </h2>
            </div>
            <p className={styles.lightLead}>
              How each core discipline connects — from reusable component systems and runtime profiling to accessible, edge-ready delivery.
            </p>
          </div>

          <div className={styles.pillars}>
            <article className={styles.pillar}>
              <div>
                <h3 className={styles.pillarTitle}>1. Frontend &amp; UI Architecture</h3>
                <p className={styles.pillarText}>
                  Token-driven React &amp; Next.js systems, Redux Toolkit state flows, and Webpack Module Federation micro-frontends.
                </p>
              </div>
              <div className={styles.diagramBox}>
                <svg viewBox="0 0 280 96" className={styles.diagramSvg} aria-label="Frontend architecture flow diagram">
                  <rect x="6" y="30" width="66" height="36" rx="8" fill="#0d0c12" />
                  <text x="39" y="52" textAnchor="middle" fill="#f4f3f7" fontSize="11" fontFamily="var(--font-mono)">
                    Tokens
                  </text>
                  <line x1="72" y1="48" x2="108" y2="48" stroke="rgba(13,12,18,0.28)" strokeWidth="1.5" strokeDasharray="3 3" />
                  <rect x="108" y="30" width="66" height="36" rx="8" fill="#ff3fa0" />
                  <text x="141" y="52" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
                    UI Kit
                  </text>
                  <line x1="174" y1="48" x2="210" y2="48" stroke="rgba(13,12,18,0.28)" strokeWidth="1.5" strokeDasharray="3 3" />
                  <rect x="210" y="30" width="64" height="36" rx="8" fill="#ffffff" stroke="rgba(13,12,18,0.16)" />
                  <text x="242" y="52" textAnchor="middle" fill="#0d0c12" fontSize="11" fontFamily="var(--font-mono)">
                    Apps
                  </text>
                  <circle cx="90" cy="48" r="3.5" fill="#ff3fa0" className={styles.pulseDot} />
                  <circle cx="192" cy="48" r="3.5" fill="#ff3fa0" className={styles.pulseDotDelay} />
                </svg>
              </div>
            </article>

            <article className={styles.pillar}>
              <div>
                <h3 className={styles.pillarTitle}>2. Debugging &amp; Performance</h3>
                <p className={styles.pillarText}>
                  Chrome, React &amp; Redux DevTools profiling focused on sub-second LCP, 60fps rendering, and lean JS bundles.
                </p>
              </div>
              <div className={styles.diagramBox}>
                <svg viewBox="0 0 280 96" className={styles.diagramSvg} aria-label="60fps performance gauge and waveform">
                  <circle cx="52" cy="48" r="28" fill="#ffffff" stroke="rgba(13,12,18,0.1)" strokeWidth="5" />
                  <circle
                    cx="52"
                    cy="48"
                    r="28"
                    fill="none"
                    stroke="#ff3fa0"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="162 176"
                    transform="rotate(-90 52 48)"
                  />
                  <text x="52" y="52" textAnchor="middle" fill="#0d0c12" fontSize="12" fontWeight="600" fontFamily="var(--font-mono)">
                    95%
                  </text>
                  <path
                    d="M 104 64 L 130 60 L 152 40 L 174 52 L 200 26 L 228 34 L 266 20"
                    fill="none"
                    stroke="rgba(13,12,18,0.16)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 104 64 L 130 60 L 152 40 L 174 52 L 200 26 L 228 34 L 266 20"
                    fill="none"
                    stroke="#ff3fa0"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className={styles.wavePath}
                  />
                  <circle cx="266" cy="20" r="4.5" fill="#ff3fa0" className={styles.pulseDot} />
                  <text x="104" y="84" fill="rgba(13,12,18,0.56)" fontSize="11" fontFamily="var(--font-mono)">
                    60fps · LCP &amp; INP profiled
                  </text>
                </svg>
              </div>
            </article>

            <article className={styles.pillar}>
              <div>
                <h3 className={styles.pillarTitle}>3. UI/UX, QA &amp; Full-Stack</h3>
                <p className={styles.pillarText}>
                  Design systems, WCAG 2.1 AA accessibility, Playwright &amp; Jest testing, and Node/Cloudflare edge APIs.
                </p>
              </div>
              <div className={styles.diagramBox}>
                <svg viewBox="0 0 280 96" className={styles.diagramSvg} aria-label="UX, Accessibility, and Edge workflow diagram">
                  <rect x="6" y="30" width="66" height="36" rx="8" fill="#ffffff" stroke="rgba(13,12,18,0.16)" />
                  <text x="39" y="52" textAnchor="middle" fill="#0d0c12" fontSize="11" fontFamily="var(--font-mono)">
                    Design
                  </text>
                  <line x1="72" y1="48" x2="104" y2="48" stroke="rgba(13,12,18,0.28)" strokeWidth="1.5" />
                  <polygon points="140,14 176,48 140,82 104,48" fill="#ff3fa0" />
                  <text x="140" y="52" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
                    A11y
                  </text>
                  <line x1="176" y1="48" x2="208" y2="48" stroke="rgba(13,12,18,0.28)" strokeWidth="1.5" />
                  <rect x="208" y="30" width="66" height="36" rx="8" fill="#0d0c12" />
                  <text x="241" y="52" textAnchor="middle" fill="#f4f3f7" fontSize="11" fontFamily="var(--font-mono)">
                    Edge
                  </text>
                </svg>
              </div>
            </article>
          </div>

          {skillItems.length > 0 && (
            <ul className={styles.domainList}>
              {skillItems.map((item, idx) => (
                <li key={`${item.title}-${idx}`} className={styles.domainItem}>
                  <div className={styles.domainTop}>
                    <span className={styles.domainCheck} aria-hidden="true">
                      ✓
                    </span>
                    <span className={styles.domainTitle}>{item.title}</span>
                    <span className={styles.domainPct}>{item.percentage}%</span>
                  </div>
                  <p className={styles.domainSub}>{item.subtitle}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
});

Skills.displayName = 'Skills';
