'use client';

import { useEffect, useMemo, useRef, useState, memo } from 'react';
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
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mounted, setMounted] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lightBandRef = useRef<HTMLDivElement>(null);
  const lightSheetRef = useRef<HTMLDivElement>(null);

  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLLIElement | null>>([]);
  const portalRefs = useRef<Array<HTMLDivElement | null>>([]);

  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const readoutWrapRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-cycle active spotlight every 2.4s when not hovered/focused
  useEffect(() => {
    if (isPaused || ORBIT_SKILLS.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % ORBIT_SKILLS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [isPaused]);

  // Unified passive rAF scroll choreography:
  // 1) Dark sticky Chaos (0) → Orbit (1)
  // 2) Light RisingSheet entry over #000
  // 3) Cross-section Flying-Tile Portal Morph (Orbit → Light Dock Row)
  useEffect(() => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const lightBand = lightBandRef.current;
    const lightSheet = lightSheetRef.current;
    if (!trackEl || !stageEl || !lightBand || !lightSheet) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let orbitTarget = reduced ? 1 : 0;
    let orbitDisplay = reduced ? 1 : 0;
    let sheetTarget = reduced ? 1 : 0;
    let sheetDisplay = reduced ? 1 : 0;
    let flightTarget = 0;
    let flightDisplay = 0;

    const applyOrbit = (p: number) => {
      const stageW = stageEl.clientWidth || window.innerWidth;
      const stageH = stageEl.clientHeight || Math.min(720, window.innerHeight - 104);
      const isMobile = window.innerWidth < 768;
      const orbitRadius = isMobile
        ? Math.round(Math.min(stageW * 0.39, stageH * 0.34, 152))
        : Math.round(Math.min(stageW * 0.38, stageH * 0.33, 248));
      const centerOffsetY = isMobile ? 24 : stageH * 0.08;

      ORBIT_SKILLS.forEach((_, i) => {
        const el = tileRefs.current[i];
        if (!el) return;

        const h1 = chaosHash(i, 1.3);
        const h2 = chaosHash(i, 2.7);
        const h3 = chaosHash(i, 4.1);
        const h4 = chaosHash(i, 5.9);

        // Push scattered tiles left/right so the center Chaos heading stays readable
        const chaosX = (i % 2 ? 1 : -1) * (0.18 + 0.3 * h1) * stageW;
        const chaosY = (-0.42 + 0.84 * h2) * stageH;
        const chaosRot = (h3 - 0.5) * 36;
        const chaosScale = 0.85 + 0.35 * h4;

        const angle = (i / ORBIT_SKILLS.length) * Math.PI * 2 - Math.PI / 2;
        const targetX = Math.cos(angle) * orbitRadius;
        const targetY = centerOffsetY + Math.sin(angle) * orbitRadius;

        const raw = clamp01((p - 0.12 - (i / ORBIT_SKILLS.length) * 0.45) / 0.35);
        const u = smoothstep(raw);

        const x = lerp(chaosX, targetX, u);
        const y = lerp(chaosY, targetY, u);
        const rot = chaosRot * (1 - u);
        const scale = lerp(chaosScale, 1, u);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      });

      const ringT = clamp01((p - 0.5) / 0.3);
      if (ringOuterRef.current) {
        const d = orbitRadius * 2;
        ringOuterRef.current.style.width = `${d}px`;
        ringOuterRef.current.style.height = `${d}px`;
        ringOuterRef.current.style.opacity = ringT.toFixed(3);
        ringOuterRef.current.style.transform = `translate3d(-50%, calc(-50% + ${centerOffsetY.toFixed(1)}px), 0) scale(${lerp(0.84, 1, ringT).toFixed(3)})`;
      }

      if (ringInnerRef.current) {
        const d = Math.round(orbitRadius * 1.26);
        ringInnerRef.current.style.width = `${d}px`;
        ringInnerRef.current.style.height = `${d}px`;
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
      const radius = (1 - eased) * 16;
      lightSheet.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0) scaleX(${sx.toFixed(4)})`;
      lightSheet.style.borderTopLeftRadius = `${radius.toFixed(1)}px`;
      lightSheet.style.borderTopRightRadius = `${radius.toFixed(1)}px`;
    };

    const applyFlight = (t: number) => {
      const active = !reduced && t > 0;
      ORBIT_SKILLS.forEach((_, i) => {
        const src = tileRefs.current[i];
        const dst = slotRefs.current[i];
        const clone = portalRefs.current[i];
        if (!src || !dst) return;

        if (reduced) {
          src.style.visibility = 'visible';
          dst.style.visibility = 'visible';
          if (clone) clone.style.visibility = 'hidden';
          return;
        }

        const r = clamp01((t - (i / ORBIT_SKILLS.length) * 0.3) / 0.7);
        src.style.visibility = active ? 'hidden' : 'visible';
        dst.style.visibility = r < 1 ? 'hidden' : 'visible';

        if (!clone) return;
        const flying = active && r < 1;
        clone.style.visibility = flying ? 'visible' : 'hidden';

        if (flying) {
          const srcRect = src.getBoundingClientRect();
          const dstRect = dst.getBoundingClientRect();
          const u = easeInOutCubic(r);
          const size = lerp(srcRect.width, dstRect.width, u);
          const srcCx = srcRect.left + srcRect.width / 2;
          const srcCy = srcRect.top + srcRect.height / 2;
          const dstCx = dstRect.left + dstRect.width / 2;
          const dstCy = dstRect.top + dstRect.height / 2;

          // Cubic-eased X paired with linear Y produces the sweeping curved arc
          const x = lerp(srcCx, dstCx, u) - size / 2;
          const y = lerp(srcCy, dstCy, r) - size / 2;
          const rot = Math.sin(Math.PI * r) * (i % 2 ? 14 : -14);
          const day = clamp01((r - 0.25) / 0.5);

          clone.style.width = `${size.toFixed(1)}px`;
          clone.style.height = `${size.toFixed(1)}px`;
          clone.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
          clone.style.setProperty('--day', day.toFixed(3));
        }
      });
    };

    const computeTargets = () => {
      if (reduced) {
        orbitTarget = 1;
        sheetTarget = 1;
        flightTarget = 0;
        return;
      }
      const vh = window.innerHeight || 1;
      const trackRect = trackEl.getBoundingClientRect();
      const scrubDist = Math.max(1, 1.4 * vh);
      orbitTarget = clamp01(-trackRect.top / scrubDist);

      const bandRect = lightBand.getBoundingClientRect();
      sheetTarget = clamp01((vh - bandRect.top) / Math.max(1, vh * 0.5));

      const slot0 = slotRefs.current[0];
      if (slot0) {
        const slot0Rect = slot0.getBoundingClientRect();
        const slot0Offset = slot0Rect.top + slot0Rect.height / 2 - bandRect.top;
        const startTop = vh;
        const endTop = vh * 0.42 - slot0Offset;
        flightTarget = clamp01((startTop - bandRect.top) / Math.max(1, startTop - endTop));
      } else {
        flightTarget = 0;
      }
    };

    const tick = () => {
      let moving = false;

      const oDiff = orbitTarget - orbitDisplay;
      if (Math.abs(oDiff) >= 0.001) {
        orbitDisplay += oDiff * 0.14;
        moving = true;
      } else {
        orbitDisplay = orbitTarget;
      }

      const sDiff = sheetTarget - sheetDisplay;
      if (Math.abs(sDiff) >= 0.001) {
        sheetDisplay += sDiff * 0.14;
        moving = true;
      } else {
        sheetDisplay = sheetTarget;
      }

      const fDiff = flightTarget - flightDisplay;
      if (Math.abs(fDiff) >= 0.0008) {
        flightDisplay += fDiff * 0.18;
        moving = true;
      } else {
        flightDisplay = flightTarget;
      }

      applyOrbit(orbitDisplay);
      applySheet(sheetDisplay);
      applyFlight(flightDisplay);

      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (reduced || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (reduced) return;
      computeTargets();
      kick();
    };

    const onResize = () => {
      computeTargets();
      orbitDisplay = orbitTarget;
      sheetDisplay = sheetTarget;
      flightDisplay = flightTarget;
      applyOrbit(orbitDisplay);
      applySheet(sheetDisplay);
      applyFlight(flightDisplay);
    };

    computeTargets();
    orbitDisplay = orbitTarget;
    sheetDisplay = sheetTarget;
    flightDisplay = flightTarget;
    applyOrbit(orbitDisplay);
    applySheet(sheetDisplay);
    applyFlight(flightDisplay);

    const portals = portalRefs.current;
    const sources = tileRefs.current;
    const slots = slotRefs.current;

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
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

  const activeSkill = ORBIT_SKILLS[activeIdx] ?? ORBIT_SKILLS[0];

  return (
    <section id="skills" aria-label="Skills and architecture" className={styles.section}>
      {/* Part A: Dark #000 Sticky Scroll-Scrubbed 16-Icon Chaos → Orbit */}
      <div ref={trackRef} className={styles.scrollTrack}>
        <div className={styles.stickyStage}>
          <div
            ref={stageRef}
            className={styles.stage}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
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
              <div ref={readoutWrapRef} className={styles.readoutWrap}>
                <div className={styles.readout} aria-live="polite">
                  <span className={styles.readoutDot} aria-hidden="true" />
                  <span className={styles.readoutText}>{activeSkill.note}</span>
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
                <div className={styles.portalFaceLight}>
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
