"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTracking } from "@/hooks/use-tracking";
import { stripHtmlToText } from "@/lib/html";
import { SECTION_IDS } from "@/constants";
import type {
  AboutItem,
  CaseStudiesPageData,
  ContactData,
  ExperienceData,
  HeroData,
  ProjectsPageData,
  SkillsData,
} from "@/lib/types";
import { HeroSummaryModal } from "./hero-summary-modal";
import styles from "./hero.module.scss";

interface HeroProps {
  hero: HeroData;
  about: AboutItem;
  skills?: SkillsData;
  experience?: ExperienceData;
  projects?: ProjectsPageData;
  caseStudies?: CaseStudiesPageData;
  contact?: ContactData;
}

const FLIP_WORDS = ["clarity.", "scale.", "precision.", "speed.", "craft."];

export const Hero = ({
  hero,
  about,
  skills,
  experience,
  contact,
}: HeroProps) => {
  const { trackCtaClick } = useTracking();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRafRef = useRef<number>(0);
  const cancelScrollRef = useRef<(() => void) | null>(null);
  const inViewRef = useRef(true);

  const [flipIdx, setFlipIdx] = useState(0);
  const [exitIdx, setExitIdx] = useState<number | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const handleCloseSummary = useCallback(() => {
    setSummaryOpen(false);
  }, []);

  // Flip the last headline word smoothly every 2.35s (paused when off-screen, hidden, or modal open)
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    let clearTimer: number | null = null;
    const interval = window.setInterval(() => {
      if (document.hidden || summaryOpen || !inViewRef.current) return;
      setFlipIdx((prev) => {
        setExitIdx(prev);
        if (clearTimer !== null) window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => setExitIdx(null), 680);
        return (prev + 1) % FLIP_WORDS.length;
      });
    }, 2350);

    return () => {
      window.clearInterval(interval);
      if (clearTimer !== null) window.clearTimeout(clearTimer);
    };
  }, [summaryOpen]);

  // 60fps 2D Canvas luminous 3-bar aurora ribbon (paused offscreen, hidden tab, or when modal open)
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let rafId = 0;
    let t = 0;
    let lastNow = 0;
    let inView = true;
    let width = 0;
    let height = 0;

    const updateSize = () => {
      const r = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = Math.max(1, Math.floor(r.width));
      height = Math.max(1, Math.floor(r.height));
      const bw = Math.floor(width * dpr);
      const bh = Math.floor(height * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawAurora = () => {
      if (width === 0 || height === 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const bands = [
        {
          y: height * 0.34,
          amp: 68,
          freq: 0.0022,
          spd: 1.25,
          ph: 0.2,
          c: "56, 189, 248",
        },
        {
          y: height * 0.5,
          amp: 82,
          freq: 0.0019,
          spd: 1.55,
          ph: 1.7,
          c: "255, 63, 160",
        },
        {
          y: height * 0.66,
          amp: 62,
          freq: 0.0025,
          spd: 1.1,
          ph: 3.0,
          c: "245, 158, 11",
        },
      ];

      const passes: Array<{ w: number; a: string }> = [
        { w: 72, a: "0.095" },
        { w: 22, a: "0.16" },
        { w: 2.2, a: "0.78" },
      ];

      for (let b = 0; b < bands.length; b++) {
        const d = bands[b];
        const phase = t * d.spd + d.ph;
        const drift = t * 0.72;

        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 22) {
          const y =
            d.y +
            Math.sin(x * d.freq + phase) * d.amp +
            Math.sin(x * 0.0011 - drift) * 30;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        for (let p = 0; p < passes.length; p++) {
          ctx.strokeStyle = `rgba(${d.c}, ${passes[p].a})`;
          ctx.lineWidth = passes[p].w;
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastNow = 0;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden || !inView || summaryOpen) return;
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
      lastNow = now;
      t += dt;
      drawAurora();
      if (!reduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (rafId) return;
      drawAurora();
      if (!reduced && !document.hidden && inView && !summaryOpen) {
        lastNow = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    updateSize();

    const ro = new ResizeObserver(() => {
      updateSize();
      drawAurora();
    });
    ro.observe(section);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        inViewRef.current = inView;
        if (inView) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    io.observe(section);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    const onResize = () => {
      updateSize();
      drawAurora();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize, { passive: true });
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, [summaryOpen]);

  // Clean up any active programmatic scroll on unmount
  useEffect(() => {
    return () => {
      cancelScrollRef.current?.();
    };
  }, []);

  // Slow, unhurried ease-in-out sine scroll (cancellable on user input)
  const slowScrollDown = useCallback(() => {
    cancelScrollRef.current?.();

    const target =
      (sectionRef.current?.nextElementSibling as HTMLElement | null) ??
      document.getElementById("about");
    if (!target) return;

    const targetY = target.getBoundingClientRect().top + window.scrollY;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      window.scrollTo({ top: targetY, behavior: "instant" });
      return;
    }

    const startY = window.scrollY;
    const delta = targetY - startY;
    const duration = 2600;
    const startTime = performance.now();
    const easeInOutSine = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2;

    const cleanup = () => {
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }
      window.removeEventListener("wheel", onCancel);
      window.removeEventListener("touchstart", onCancel);
      window.removeEventListener("pointerdown", onCancel);
      window.removeEventListener("keydown", onKeyCancel);
      cancelScrollRef.current = null;
    };

    const onCancel = () => cleanup();
    const onKeyCancel = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        cleanup();
      }
    };

    cancelScrollRef.current = cleanup;
    window.addEventListener("wheel", onCancel, { passive: true });
    window.addEventListener("touchstart", onCancel, { passive: true });
    window.addEventListener("pointerdown", onCancel, { passive: true });
    window.addEventListener("keydown", onKeyCancel, { passive: true });

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      window.scrollTo({
        top: startY + delta * easeInOutSine(progress),
        behavior: "instant",
      });
      if (progress < 1) {
        scrollRafRef.current = window.requestAnimationFrame(step);
      } else {
        cleanup();
      }
    };
    scrollRafRef.current = window.requestAnimationFrame(step);
  }, []);

  const years = about?.yearsOfExperience?.trim() || "8+";

  const leadText = useMemo(() => {
    const cleaned = stripHtmlToText(hero.description);
    return (
      cleaned ||
      "Co-founder at Mentigo.app and former engineer at ACKO, Furlenco, and SigTuple — focused on thoughtful UI systems, smooth interactions, and fast web applications."
    );
  }, [hero.description]);

  const teamsLabel = useMemo(() => {
    const companies = (experience?.jobs ?? [])
      .filter((j) => !/independent|freelance/i.test(j.company))
      .map((j) => j.company.split(/[\s.]/)[0])
      .filter((name, i, arr) => name && arr.indexOf(name) === i)
      .slice(0, 3);
    return companies.length > 0
      ? companies.join(" · ")
      : "Mentigo · ACKO · Furlenco";
  }, [experience?.jobs]);

  const stackLabel = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    (skills?.items ?? []).forEach((group) => {
      (group.subtitle || "")
        .replace(/WCGA/gi, "WCAG")
        .split(/[•,]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((s) => {
          const key = s.toLowerCase();
          if (!seen.has(key) && list.length < 3) {
            seen.add(key);
            list.push(s);
          }
        });
    });
    return list.length > 0
      ? list.join(" · ")
      : "React · Next.js · TypeScript";
  }, [skills?.items]);

  return (
    <section
      ref={sectionRef}
      id={SECTION_IDS.HOME}
      aria-label="Introduction"
      className={styles.hero}
    >
      <canvas
        ref={canvasRef}
        className={styles.auroraCanvas}
        aria-hidden="true"
      />
      <div className={styles.vignette} aria-hidden="true" />

      <div className={styles.wrap}>
        <div className={`${styles.introPill} ${styles.enter}`}>
          <span className={styles.pinkDot} aria-hidden="true" />
          <span>Hi, I&apos;m Aliya</span>
          <span className={styles.sepDot} aria-hidden="true">
            ·
          </span>
          <span className={styles.roleAccent}>Senior Engineer</span>
        </div>

        <h1 className={`${styles.heading} ${styles.enter} ${styles.d1}`}>
          Designing and shipping interfaces with{" "}
          <span
            className={styles.flipSlot}
            aria-label="clarity, scale, precision, speed, craft"
          >
            {FLIP_WORDS.map((word, idx) => {
              const cls = [
                styles.flipWord,
                idx === flipIdx ? styles.flipActive : "",
                idx === exitIdx ? styles.flipExit : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <span key={word} className={cls} aria-hidden={idx !== flipIdx}>
                  {word}
                </span>
              );
            })}
          </span>
        </h1>

        <p className={`${styles.lead} ${styles.enter} ${styles.d2}`}>
          {leadText}
        </p>

        <div className={`${styles.ctaGroup} ${styles.enter} ${styles.d3}`}>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => {
              trackCtaClick("hero-summarise-open", "button");
              setSummaryOpen(true);
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
            </svg>
            <span>Summarise</span>
          </button>

          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => {
              trackCtaClick("hero-scroll-down", "button");
              slowScrollDown();
            }}
          >
            <span>Scroll Down</span>
            <span className={styles.bounceArrow} aria-hidden="true">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </span>
          </button>
        </div>

        <div
          className={`${styles.snapStrip} ${styles.enter} ${styles.d3}`}
          aria-label="Career snapshot"
        >
          <div className={styles.snapCell}>
            <span className={styles.snapLabel}>Experience</span>
            <span className={styles.snapVal}>{years} Years · Since 2018</span>
          </div>
          <div className={styles.snapCell}>
            <span className={styles.snapLabel}>Teams</span>
            <span className={styles.snapVal}>{teamsLabel}</span>
          </div>
          <div className={styles.snapCell}>
            <span className={styles.snapLabel}>Core Stack</span>
            <span className={styles.snapVal}>{stackLabel}</span>
          </div>
        </div>
      </div>

      <HeroSummaryModal
        isOpen={summaryOpen}
        onClose={handleCloseSummary}
        onReadPortfolio={slowScrollDown}
        about={about}
        experience={experience}
        skills={skills}
        contact={contact}
      />
    </section>
  );
};
