'use client';

import { useCallback, useEffect, useMemo, useRef, useState, memo } from 'react';
import { createPortal } from 'react-dom';
import type { AboutItem, SkillsData } from '@/lib/types';
import { BrandMark } from '@/components/brand-mark/brand-mark';
import styles from './skills.module.scss';

interface SkillsProps {
  skills: SkillsData;
  about?: AboutItem;
  sectionNumber?: string;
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

const SkillIcon = memo(function SkillIcon({ id }: { id: string }) {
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
});

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function sineInOut(p: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * p);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function chaosHash(i: number, seed: number): number {
  const x = Math.sin(12.9898 * i + 78.233 * seed) * 43758.5453;
  return x - Math.floor(x);
}

export const Skills = memo(({ skills, sectionNumber }: SkillsProps) => {
  const [mounted, setMounted] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lightBandRef = useRef<HTMLDivElement>(null);
  const lightSheetRef = useRef<HTMLDivElement>(null);

  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLLIElement | null>>([]);
  const portalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const portalLightRefs = useRef<Array<HTMLDivElement | null>>([]);

  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const readoutWrapRef = useRef<HTMLDivElement>(null);
  const readoutTextRef = useRef<HTMLSpanElement>(null);
  const chaosHeadingRef = useRef<HTMLDivElement>(null);
  const orbitHeadingRef = useRef<HTMLDivElement>(null);

  const activeIdxRef = useRef(0);
  const isPausedRef = useRef(false);
  const inViewRef = useRef(false);

  const setActiveSpotlight = useCallback((nextIdx: number) => {
    const prevIdx = activeIdxRef.current;
    if (prevIdx === nextIdx) return;
    const prevEl = tileRefs.current[prevIdx];
    const nextEl = tileRefs.current[nextIdx];
    if (prevEl) prevEl.classList.remove(styles.tileActive);
    if (nextEl) nextEl.classList.add(styles.tileActive);
    activeIdxRef.current = nextIdx;
    if (readoutTextRef.current) {
      readoutTextRef.current.textContent = ORBIT_SKILLS[nextIdx]?.note ?? '';
    }
  }, []);

  const skillItems = useMemo(
    () =>
      (skills?.items ?? []).map((item) => ({
        ...item,
        subtitle: (item.subtitle || '').replace(/WCGA/gi, 'WCAG'),
      })),
    [skills?.items],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-cycle active spotlight every 2.4s via DOM refs (0 React re-renders, paused off-screen/hidden/hovered)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || ORBIT_SKILLS.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timerId: number | null = null;

    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const start = () => {
      if (timerId !== null || !inViewRef.current || document.hidden) return;
      timerId = window.setInterval(() => {
        if (!inViewRef.current || document.hidden || isPausedRef.current) return;
        setActiveSpotlight((activeIdxRef.current + 1) % ORBIT_SKILLS.length);
      }, 2400);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
        else stop();
      },
      { threshold: 0 },
    );

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    io.observe(sectionEl);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [setActiveSpotlight]);

  // Unified IntersectionObserver-gated direct 1:1 scroll choreography (zero per-frame layout thrashing):
  // 1) Dark sticky Chaos (0) → Orbit (1)
  // 2) Light RisingSheet entry over #000 (transform-only)
  // 3) Cross-section Flying-Tile Portal Morph (pre-measured offsets + GPU transform/opacity only)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const lightBand = lightBandRef.current;
    const lightSheet = lightSheetRef.current;
    if (!sectionEl || !trackEl || !stageEl || !lightBand || !lightSheet) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = ORBIT_SKILLS.length;

    let vh = window.innerHeight || 1;
    let stageW = 0;
    let stageH = 0;
    let centerOffsetY = 0;
    let basePortalSize = 60;
    let slot0Offset = 0;
    let isListening = false;
    let ticking = false;
    let rafId = 0;

    let lastOrbitP = -1;
    let lastSheetP = -1;
    let lastFlightT = -1;

    const chaosX = new Float64Array(count);
    const chaosY = new Float64Array(count);
    const chaosRot = new Float64Array(count);
    const chaosScale = new Float64Array(count);
    const targetX = new Float64Array(count);
    const targetY = new Float64Array(count);
    const curX = new Float64Array(count);
    const curY = new Float64Array(count);
    const dstRelX = new Float64Array(count);
    const dstRelY = new Float64Array(count);
    const dstSize = new Float64Array(count);

    // Track visibility state per element so unchanged visibility styles aren't rewritten
    const srcHidden = new Uint8Array(count);
    const dstHidden = new Uint8Array(count);
    const cloneVisible = new Uint8Array(count);

    const measure = () => {
      vh = window.innerHeight || 1;
      stageW = stageEl.clientWidth || window.innerWidth;
      stageH = stageEl.clientHeight || Math.min(720, vh - 104);
      const isMobile = window.innerWidth < 768;
      basePortalSize = isMobile ? 50 : 60;

      const orbitRadius = isMobile
        ? Math.round(Math.min(stageW * 0.39, stageH * 0.34, 152))
        : Math.round(Math.min(stageW * 0.38, stageH * 0.33, 248));
      centerOffsetY = isMobile ? 24 : stageH * 0.08;

      if (ringOuterRef.current) {
        const d = orbitRadius * 2;
        ringOuterRef.current.style.width = `${d}px`;
        ringOuterRef.current.style.height = `${d}px`;
      }
      if (ringInnerRef.current) {
        const d = Math.round(orbitRadius * 1.26);
        ringInnerRef.current.style.width = `${d}px`;
        ringInnerRef.current.style.height = `${d}px`;
      }

      for (let i = 0; i < count; i++) {
        const h1 = chaosHash(i, 1.3);
        const h2 = chaosHash(i, 2.7);
        const h3 = chaosHash(i, 4.1);
        const h4 = chaosHash(i, 5.9);

        // Push scattered tiles left/right so the center Chaos heading stays readable
        chaosX[i] = (i % 2 ? 1 : -1) * (0.18 + 0.3 * h1) * stageW;
        let cy = (-0.42 + 0.84 * h2) * stageH;
        // On narrow mobile screens, clear the center heading band vertically
        if (isMobile && cy > -0.16 * stageH && cy < 0.14 * stageH) {
          cy = i % 2 ? 0.2 * stageH : -0.22 * stageH;
        }
        chaosY[i] = cy;
        chaosRot[i] = (h3 - 0.5) * 36;
        chaosScale[i] = 0.85 + 0.35 * h4;

        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        targetX[i] = Math.cos(angle) * orbitRadius;
        targetY[i] = centerOffsetY + Math.sin(angle) * orbitRadius;
      }

      const bandRect = lightBand.getBoundingClientRect();
      for (let i = 0; i < count; i++) {
        const slot = slotRefs.current[i];
        if (!slot) continue;
        const slotRect = slot.getBoundingClientRect();
        dstRelX[i] = slotRect.left - bandRect.left + slotRect.width * 0.5;
        dstRelY[i] = slotRect.top - bandRect.top + slotRect.height * 0.5;
        dstSize[i] = slotRect.width || basePortalSize;
        if (i === 0) {
          slot0Offset = slotRect.top + slotRect.height * 0.5 - bandRect.top;
        }
      }

      lastOrbitP = -1;
      lastSheetP = -1;
      lastFlightT = -1;
    };

    const applyOrbit = (p: number) => {
      for (let i = 0; i < count; i++) {
        const el = tileRefs.current[i];
        const raw = clamp01((p - 0.12 - (i / count) * 0.45) / 0.35);
        const u = smoothstep(raw);

        const x = lerp(chaosX[i], targetX[i], u);
        const y = lerp(chaosY[i], targetY[i], u);
        const rot = chaosRot[i] * (1 - u);
        const scale = lerp(chaosScale[i], 1, u);

        curX[i] = x;
        curY[i] = y;

        if (el) {
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        }
      }

      const ringT = clamp01((p - 0.5) / 0.3);
      if (ringOuterRef.current) {
        ringOuterRef.current.style.opacity = ringT.toFixed(3);
        ringOuterRef.current.style.transform = `translate3d(-50%, calc(-50% + ${centerOffsetY.toFixed(1)}px), 0) scale(${lerp(0.84, 1, ringT).toFixed(3)})`;
      }

      if (ringInnerRef.current) {
        ringInnerRef.current.style.opacity = ringT.toFixed(3);
        ringInnerRef.current.style.transform = `translate3d(-50%, calc(-50% + ${centerOffsetY.toFixed(1)}px), 0) scale(${lerp(0.78, 1, ringT).toFixed(3)})`;
      }

      const hubT = clamp01((p - 0.6) / 0.2);
      if (hubRef.current) {
        hubRef.current.style.opacity = hubT.toFixed(3);
        hubRef.current.style.transform = `translate3d(-50%, calc(-50% + ${centerOffsetY.toFixed(1)}px), 0) scale(${(0.8 + 0.2 * hubT).toFixed(3)})`;
      }

      if (readoutWrapRef.current) {
        readoutWrapRef.current.style.opacity = clamp01((p - 0.72) / 0.18).toFixed(3);
      }

      if (chaosHeadingRef.current) {
        const chaosOp = 1 - clamp01((p - 0.3) / 0.15);
        chaosHeadingRef.current.style.opacity = chaosOp.toFixed(3);
        chaosHeadingRef.current.style.transform = `translate3d(0, ${(-clamp01((p - 0.25) / 0.25) * 18).toFixed(1)}px, 0)`;
      }

      if (orbitHeadingRef.current) {
        const orbitOp = clamp01((p - 0.55) / 0.2);
        orbitHeadingRef.current.style.opacity = orbitOp.toFixed(3);
        orbitHeadingRef.current.style.transform = `translate3d(0, ${((1 - orbitOp) * 24).toFixed(1)}px, 0)`;
      }
    };

    const applySheet = (p: number) => {
      const eased = sineInOut(p);
      const sx = 0.9 + 0.1 * eased;
      const sy = (1 - eased) * 80;
      lightSheet.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0) scaleX(${sx.toFixed(4)})`;
    };

    const applyFlight = (
      t: number,
      stageLeft: number,
      stageTop: number,
      bandLeft: number,
      bandTop: number,
    ) => {
      const active = !reduced && t > 0;
      const originX = stageLeft + stageW * 0.5;
      const originY = stageTop + stageH * 0.5;
      const halfBase = basePortalSize * 0.5;

      for (let i = 0; i < count; i++) {
        const src = tileRefs.current[i];
        const dst = slotRefs.current[i];
        const clone = portalRefs.current[i];
        if (!src || !dst) continue;

        if (reduced) {
          if (srcHidden[i]) {
            src.style.visibility = 'visible';
            srcHidden[i] = 0;
          }
          if (dstHidden[i]) {
            dst.style.visibility = 'visible';
            dstHidden[i] = 0;
          }
          if (clone && cloneVisible[i]) {
            clone.style.visibility = 'hidden';
            cloneVisible[i] = 0;
          }
          continue;
        }

        const r = clamp01((t - (i / count) * 0.3) / 0.7);
        const hideSrc = active ? 1 : 0;
        const hideDst = r < 1 ? 1 : 0;

        if (srcHidden[i] !== hideSrc) {
          src.style.visibility = hideSrc ? 'hidden' : 'visible';
          srcHidden[i] = hideSrc;
        }
        if (dstHidden[i] !== hideDst) {
          dst.style.visibility = hideDst ? 'hidden' : 'visible';
          dstHidden[i] = hideDst;
        }

        if (!clone) continue;
        const showClone = active && r < 1 ? 1 : 0;
        if (cloneVisible[i] !== showClone) {
          clone.style.visibility = showClone ? 'visible' : 'hidden';
          cloneVisible[i] = showClone;
        }

        if (showClone) {
          const u = easeInOutCubic(r);
          const srcCx = originX + curX[i];
          const srcCy = originY + curY[i];
          const dstCx = bandLeft + dstRelX[i];
          const dstCy = bandTop + dstRelY[i];
          const size = lerp(basePortalSize, dstSize[i] || basePortalSize, u);
          const scale = size / basePortalSize;

          // Cubic-eased X paired with linear Y produces the sweeping curved arc
          const x = lerp(srcCx, dstCx, u) - halfBase;
          const y = lerp(srcCy, dstCy, r) - halfBase;
          const rot = Math.sin(Math.PI * r) * (i % 2 ? 14 : -14);
          const day = clamp01((r - 0.25) / 0.5);

          clone.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          const lightFace = portalLightRefs.current[i];
          if (lightFace) {
            lightFace.style.opacity = day.toFixed(3);
          }
        }
      }
    };

    const update = () => {
      ticking = false;
      rafId = 0;

      if (reduced) {
        if (lastOrbitP !== 1) {
          applyOrbit(1);
          lastOrbitP = 1;
        }
        if (lastSheetP !== 1) {
          applySheet(1);
          lastSheetP = 1;
        }
        if (lastFlightT !== 0) {
          applyFlight(0, 0, 0, 0, 0);
          lastFlightT = 0;
        }
        return;
      }

      // READ PHASE ONLY (3 rect reads total, zero reads inside loop)
      const trackRect = trackEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const bandRect = lightBand.getBoundingClientRect();

      const orbitP = clamp01(-trackRect.top / Math.max(1, 1.4 * vh));
      const sheetP = clamp01((vh - bandRect.top) / Math.max(1, vh * 0.5));
      const flightT = slot0Offset
        ? clamp01((vh - bandRect.top) / Math.max(1, vh - (vh * 0.42 - slot0Offset)))
        : 0;

      // WRITE PHASE ONLY (strictly GPU transform & opacity)
      if (Math.abs(orbitP - lastOrbitP) >= 0.0005) {
        applyOrbit(orbitP);
        lastOrbitP = orbitP;
      }
      if (Math.abs(sheetP - lastSheetP) >= 0.0005) {
        applySheet(sheetP);
        lastSheetP = sheetP;
      }
      if (flightT > 0 || lastFlightT > 0) {
        applyFlight(flightT, stageRect.left, stageRect.top, bandRect.left, bandRect.top);
        lastFlightT = flightT;
      }
    };

    const scheduleUpdate = () => {
      if (ticking || reduced) return;
      ticking = true;
      rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      update();
    };

    const attachScroll = () => {
      if (isListening || reduced) return;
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
    io.observe(sectionEl);
    ro.observe(stageEl);
    ro.observe(lightBand);
    window.addEventListener('resize', onResize, { passive: true });

    const portals = portalRefs.current;
    const sources = tileRefs.current;
    const slots = slotRefs.current;

    return () => {
      detachScroll();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      portals.forEach((c) => {
        if (c) c.style.visibility = 'hidden';
      });
      sources.forEach((s) => {
        if (s) s.style.visibility = 'visible';
      });
      slots.forEach((d) => {
        if (d) d.style.visibility = 'visible';
      });
    };
  }, [mounted]);

  const initialSkill = ORBIT_SKILLS[0];

  return (
    <section ref={sectionRef} id="skills" aria-label="Skills and architecture" className={styles.section}>
      {/* Part A: Dark #000 Sticky Scroll-Scrubbed 16-Icon Chaos → Orbit */}
      <div ref={trackRef} className={styles.scrollTrack}>
        <div className={styles.stickyStage}>
          <div
            ref={stageRef}
            className={styles.stage}
            onMouseEnter={() => {
              isPausedRef.current = true;
            }}
            onMouseLeave={() => {
              isPausedRef.current = false;
            }}
          >
            <div ref={chaosHeadingRef} className={styles.chaosHeadingWrap}>
              <p className={styles.kicker}>{sectionNumber || '04'} / {skills?.heading || 'Skills'} &amp; Architecture</p>
              <h2 className={styles.heading}>
                <span className={styles.primary}>Scattered Tools</span>
                <br />
                <span className={styles.muted}>Are Chaos.</span>
              </h2>
            </div>

            <div ref={orbitHeadingRef} className={styles.orbitHeadingWrap}>
              <p className={styles.kicker}>{sectionNumber || '04'} / {skills?.heading || 'Skills'} &amp; Architecture</p>
              <h2 className={styles.heading}>
                <span className={styles.primary}>Every Tool, One Stack</span>
                <br />
                <span className={styles.muted}>In One Orbit.</span>
              </h2>
            </div>

            <div className={styles.originAnchor}>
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
                  className={`${styles.tile} ${i === 0 ? styles.tileActive : ''}`}
                  onClick={() => {
                    isPausedRef.current = true;
                    setActiveSpotlight(i);
                  }}
                  onMouseEnter={() => setActiveSpotlight(i)}
                  onFocus={() => {
                    isPausedRef.current = true;
                    setActiveSpotlight(i);
                  }}
                >
                  <span className={styles.tileIcon}>
                    <SkillIcon id={skill.id} />
                  </span>
                </button>
              ))}
            </div>

            {initialSkill && (
              <div ref={readoutWrapRef} className={styles.readoutWrap}>
                <div className={styles.readout} aria-live="polite">
                  <span className={styles.readoutDot} aria-hidden="true" />
                  <span ref={readoutTextRef} className={styles.readoutText}>
                    {initialSkill.note}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Part B: Light #f4f3f7 RisingSheet with Flying-Tile Dock Row */}
      <div ref={lightBandRef} className={styles.lightBand}>
        <div aria-hidden="true" className={styles.lightSheetWrap}>
          <div ref={lightSheetRef} className={styles.lightSheet} />
        </div>

        <div className={styles.wrap}>
          <ul className={styles.dockRow} aria-label="Core engineering skills">
            {ORBIT_SKILLS.map((skill, i) => (
              <li
                key={skill.id}
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
                className={styles.dockSlot}
                title={skill.name}
                aria-label={skill.name}
              >
                <span className={styles.dockIcon}>
                  <SkillIcon id={skill.id} />
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.lightHeader}>
            <h2 className={styles.lightHeading}>
              <span className={styles.inkPrimary}>Crafted in</span>
              <br />
              <span className={styles.inkMuted}>Every Layer.</span>
            </h2>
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

      {/* Fixed-position portal clones flying from Orbit to the Light Dock Row */}
      {mounted &&
        createPortal(
          <div aria-hidden="true">
            {ORBIT_SKILLS.map((skill, i) => (
              <div
                key={skill.id}
                ref={(el) => {
                  portalRefs.current[i] = el;
                }}
                className={styles.portalTile}
              >
                <div className={styles.portalFaceDark}>
                  <span className={styles.portalIcon}>
                    <SkillIcon id={skill.id} />
                  </span>
                </div>
                <div
                  ref={(el) => {
                    portalLightRefs.current[i] = el;
                  }}
                  className={styles.portalFaceLight}
                >
                  <span className={styles.portalIcon}>
                    <SkillIcon id={skill.id} />
                  </span>
                </div>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </section>
  );
});

Skills.displayName = 'Skills';
