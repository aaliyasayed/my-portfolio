"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { stripHtmlToText } from "@/lib/html";
import type {
  AboutItem,
  ContactData,
  ExperienceData,
  SkillsData,
} from "@/lib/types";
import styles from "./hero-summary-modal.module.scss";

interface HeroSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReadPortfolio: () => void;
  about: AboutItem;
  experience?: ExperienceData;
  skills?: SkillsData;
  contact?: ContactData;
}

const PROJECT_TYPES = [
  {
    num: "01",
    title: "Enterprise SaaS & Workflows",
    desc: "Kanban boards, decision modelers, micro-frontends, and role-based CMS dashboards.",
  },
  {
    num: "02",
    title: "Consumer E-Commerce SPAs",
    desc: "High-traffic customer journeys engineered for Core Web Vitals and crisp responsiveness.",
  },
  {
    num: "03",
    title: "Design Systems & A11y UI",
    desc: "Token-driven React libraries meeting WCAG 2.1 AA with SCSS/Tailwind theming.",
  },
  {
    num: "04",
    title: "Full-Stack Next.js & Edge",
    desc: "End-to-end apps with Next.js App Router, REST APIs, Cloudflare Workers, D1, and R2.",
  },
];

const FALLBACK_SKILLS = [
  "React.js",
  "Next.js 16",
  "TypeScript",
  "Redux",
  "WCAG 2.1 AA",
  "Cloudflare",
];

function summarizeJob(raw: string | undefined, role: string, company: string) {
  const plain = stripHtmlToText(raw);
  if (!plain || /^jd goes here/i.test(plain)) {
    return `${role} contributing to frontend architecture, UI systems, and product delivery at ${company}.`;
  }
  if (plain.length <= 200) return plain;
  const trimmed = plain.slice(0, 200).replace(/\s+\S*$/, "").replace(/[.,;:!?-]+$/, "");
  return `${trimmed}…`;
}

function renderDateRange(range: string) {
  const parts = range.split(/(present)/i);
  return parts.map((part, idx) =>
    /^present$/i.test(part) ? <em key={idx}>{part}</em> : part,
  );
}

export function HeroSummaryModal({
  isOpen,
  onClose,
  onReadPortfolio,
  about,
  experience,
  skills,
  contact,
}: HeroSummaryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [contentIn, setContentIn] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isAnimatingRef = useRef(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const prevOverflowRef = useRef<{ html: string; body: string } | null>(null);
  const pendingActionRef = useRef<"close" | "portfolio" | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const unlockScroll = useCallback(() => {
    if (prevOverflowRef.current) {
      document.documentElement.style.overflow = prevOverflowRef.current.html;
      document.body.style.overflow = prevOverflowRef.current.body;
      prevOverflowRef.current = null;
    }
  }, []);

  const lockScroll = useCallback(() => {
    if (!prevOverflowRef.current) {
      prevOverflowRef.current = {
        html: document.documentElement.style.overflow,
        body: document.body.style.overflow,
      };
    }
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }, []);

  useEffect(() => {
    return () => {
      unlockScroll();
    };
  }, [unlockScroll]);

  // Trigger render + lock scroll when opening
  useEffect(() => {
    if (isOpen && !rendered) {
      lastTriggerRef.current = document.activeElement as HTMLElement | null;
      lockScroll();
      setRendered(true);
    }
  }, [isOpen, rendered, lockScroll]);

  // Animate sheet UP on double rAF so layout/paint settle before frame 1
  useEffect(() => {
    if (!rendered || !isOpen) return;
    const el = modalRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      el.style.transform = "translate3d(0, 0%, 0)";
      setContentIn(true);
      closeBtnRef.current?.focus({ preventScroll: true });
      return;
    }

    isAnimatingRef.current = true;
    let raf1 = 0;
    let raf2 = 0;
    let revealTimer: number | null = null;
    let cancelled = false;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const anim = el.animate(
          [
            { transform: "translate3d(0, 100%, 0)" },
            { transform: "translate3d(0, 0%, 0)" },
          ],
          {
            duration: 480,
            easing: "cubic-bezier(0.32, 0.72, 0, 1)",
            fill: "forwards",
          },
        );

        revealTimer = window.setTimeout(() => {
          if (!cancelled) setContentIn(true);
        }, 160);

        anim.finished
          .catch(() => {})
          .finally(() => {
            isAnimatingRef.current = false;
            if (!cancelled) closeBtnRef.current?.focus({ preventScroll: true });
          });
      });
    });

    return () => {
      cancelled = true;
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (revealTimer !== null) window.clearTimeout(revealTimer);
    };
  }, [rendered, isOpen]);

  const runClose = useCallback(
    (action: "close" | "portfolio") => {
      if (isAnimatingRef.current) return;
      const el = modalRef.current;
      pendingActionRef.current = action;

      const finish = () => {
        isAnimatingRef.current = false;
        setContentIn(false);
        setRendered(false);
        unlockScroll();
        onClose();
        const nextAction = pendingActionRef.current;
        pendingActionRef.current = null;
        if (nextAction === "portfolio") {
          onReadPortfolio();
        } else {
          lastTriggerRef.current?.focus({ preventScroll: true });
        }
      };

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!el || reduced) {
        finish();
        return;
      }

      isAnimatingRef.current = true;
      setContentIn(false);

      const anim = el.animate(
        [
          { transform: "translate3d(0, 0%, 0)" },
          { transform: "translate3d(0, 100%, 0)" },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          fill: "forwards",
        },
      );

      anim.finished.catch(() => {}).finally(finish);
    },
    [onClose, onReadPortfolio, unlockScroll],
  );

  // ESC closes smoothly in reverse
  useEffect(() => {
    if (!rendered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        runClose("close");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rendered, runClose]);

  const years = about.yearsOfExperience?.trim() || "8+";
  const locationText = contact?.location?.trim() || "Bangalore / Remote";

  const skillTags = useMemo(() => {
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
          if (!seen.has(key) && list.length < 6) {
            seen.add(key);
            list.push(s);
          }
        });
    });
    return list.length > 0 ? list : FALLBACK_SKILLS;
  }, [skills?.items]);

  const jobs = useMemo(() => (experience?.jobs ?? []).slice(0, 4), [experience?.jobs]);

  if (!mounted || !rendered) return null;

  return createPortal(
    <div
      ref={modalRef}
      className={`${styles.modal} ${styles.visible} ${contentIn ? styles.contentIn : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="heroSummaryModalTitle"
    >
      <div className={styles.ambient} aria-hidden="true" />

      <div className={styles.floatingCloseWrap}>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close summary"
          onClick={() => runClose("close")}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <div className={styles.scrollContainer}>
        <div className={styles.grid}>
        <aside className={`${styles.colProfile} ${styles.reveal} ${styles.d1}`}>
          <div className={styles.portraitFrame}>
            {about.imageUrl?.trim() ? (
              <img
                src={about.imageUrl}
                alt={about.heading || "Aliya Sayed"}
                decoding="async"
                className={styles.portraitImg}
              />
            ) : (
              <div className={styles.portraitFallback} aria-hidden="true">
                AS
              </div>
            )}
            <span className={styles.portraitBadge}>
              <span className={styles.pinkDot} aria-hidden="true" />
              <span>Co-Founder · Mentigo.app</span>
            </span>
          </div>

          <div className={styles.profileMeta}>
            <div className={styles.metaBox}>
              <div className={styles.metaBoxLabel}>Experience</div>
              <div className={styles.metaBoxVal}>{years} Years</div>
            </div>
            <div className={styles.metaBox}>
              <div className={styles.metaBoxLabel}>Location</div>
              <div className={styles.metaBoxVal}>{locationText}</div>
            </div>
          </div>

          <div className={styles.skillTags} aria-label="Core skills">
            {skillTags.map((tag) => (
              <span key={tag} className={styles.skillTag}>
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            className={styles.readBtn}
            onClick={() => runClose("portfolio")}
          >
            <span>Read Full Portfolio</span>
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
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
          </button>
        </aside>

        <div className={styles.colMain}>
          <div className={`${styles.mainIntro} ${styles.reveal} ${styles.d2}`}>
            <p className={styles.kicker}>
              <span className={styles.pinkDot} aria-hidden="true" />
              <span>Quick Summary · Aliya Sayed</span>
            </p>
            <h2 id="heroSummaryModalTitle" className={styles.title}>
              Work Experience &amp; <em>Craft.</em>
            </h2>
            <p className={styles.lead}>
              A concise snapshot of the teams I&apos;ve shipped with and the
              frontend, design-system, and full-stack products I&apos;ve built
              over {years} years.
            </p>
          </div>

          <section
            className={`${styles.expBlock} ${styles.reveal} ${styles.d2}`}
            aria-labelledby="heroSummaryExpHeading"
          >
            <h3 id="heroSummaryExpHeading" className={styles.secHead}>
              01 / Work Experience
            </h3>
            <div className={styles.expList}>
              {jobs.map((job, idx) => (
                <div
                  key={`${job.company}-${job.title}-${idx}`}
                  className={styles.expRow}
                >
                  <div className={styles.expDate}>
                    {renderDateRange(job.dateRange)}
                  </div>
                  <div>
                    <div className={styles.expRole}>
                      {job.title} ·{" "}
                      <span className={styles.expCo}>{job.company}</span>
                    </div>
                    <p className={styles.expDesc}>
                      {summarizeJob(job.description, job.title, job.company)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            className={`${styles.projectsBlock} ${styles.reveal} ${styles.d3}`}
            aria-labelledby="heroSummaryProjHeading"
          >
            <h3 id="heroSummaryProjHeading" className={styles.secHead}>
              02 / Types of Projects Built
            </h3>
            <div className={styles.projGrid}>
              {PROJECT_TYPES.map((item) => (
                <article key={item.num} className={styles.projCard}>
                  <div className={styles.projTop}>
                    <span className={styles.projNum}>{item.num}</span>
                    <h4 className={styles.projTitle}>{item.title}</h4>
                  </div>
                  <p className={styles.projDesc}>{item.desc}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
      </div>
    </div>,
    document.body,
  );
}
