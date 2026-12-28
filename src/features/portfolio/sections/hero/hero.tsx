"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LightTunnel } from "@/components/light-tunnel";
import { useNavigation } from "@/features/portfolio/context/navigation-context";
import { useTracking } from "@/hooks/use-tracking";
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

interface AnswerItem {
  key: string;
  chipLabel: string;
  icon: string;
  prompt: string;
  kicker: string;
  title: string;
  body: string;
  meta: string;
  target: string;
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const Hero = ({
  hero,
  about,
  skills,
  experience,
  projects,
  caseStudies,
  contact,
}: HeroProps) => {
  const { navigateTo } = useNavigation();
  const { trackCtaClick } = useTracking();

  const [query, setQuery] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [activeAnswer, setActiveAnswer] = useState<AnswerItem | null>(null);
  const [typedText, setTypedText] = useState("");
  const promptIdxRef = useRef(0);
  const charIdxRef = useRef(0);
  const deletingRef = useRef(false);

  const answers = useMemo<AnswerItem[]>(() => {
    const firstStudy = caseStudies?.items?.[0];
    const firstProject = projects?.items?.[0];
    const ackoJob =
      experience?.jobs?.find((j) => /acko/i.test(j.company)) ??
      experience?.jobs?.[0];
    const years = about?.yearsOfExperience?.trim() || "8+";

    return [
      {
        key: "experience",
        chipLabel: ackoJob
          ? `${ackoJob.company.split(" ")[0]} Architecture`
          : "Architecture",
        icon: "◈",
        prompt: ackoJob
          ? `How did you architect UI systems at ${ackoJob.company}?`
          : "Walk through your frontend architecture experience",
        kicker: ackoJob ? `Experience · ${ackoJob.company}` : "Experience",
        title: ackoJob
          ? `${ackoJob.title} (${ackoJob.dateRange})`
          : "Frontend Architecture",
        body: ackoJob?.description
          ? stripTags(ackoJob.description).slice(0, 220) +
            (stripTags(ackoJob.description).length > 220 ? "…" : "")
          : "Owned frontend architecture, reusable component systems, and scalable SaaS workflows.",
        meta:
          ackoJob?.skills?.slice(0, 4).join(" · ") ||
          "React · TypeScript · Module Federation",
        target: "experience",
      },
      {
        key: "case-study",
        chipLabel: "Cloudflare LCP Audit",
        icon: "⚡",
        prompt: "Walk through your Cloudflare Lighthouse audit",
        kicker: firstStudy
          ? `Case Study · ${firstStudy.category}`
          : "Case Study",
        title: firstStudy?.title || "Performance & Lighthouse Optimization",
        body:
          firstStudy?.subtitle ||
          "Improving Core Web Vitals, main-thread CPU, bundle size, and WCAG 2.1 AA accessibility on Next.js 16 + Cloudflare Workers.",
        meta: firstStudy
          ? `${firstStudy.readTime} · ${firstStudy.tags.slice(0, 3).join(" · ")}`
          : "Next.js 16 · Cloudflare Workers · WCAG AA",
        target: "featured-case-studies",
      },
      {
        key: "project",
        chipLabel: firstProject
          ? firstProject.title.split("—")[0].trim()
          : "Selected Work",
        icon: "↗",
        prompt: firstProject
          ? `Tell me about ${firstProject.title.split("—")[0].trim()}`
          : "Show me your featured projects",
        kicker: firstProject
          ? `Featured Project · ${firstProject.year}`
          : "Featured Projects",
        title: firstProject?.title || "Selected Engineering Work",
        body:
          firstProject?.summary ||
          firstProject?.tagline ||
          "Production web platforms, custom CMS dashboards, and SaaS applications.",
        meta: firstProject
          ? `${firstProject.category} · ${firstProject.techStack.slice(0, 3).join(" · ")}`
          : "Next.js · React · TypeScript",
        target: "featured-projects",
      },
      {
        key: "contact",
        chipLabel: "Hire / Contact",
        icon: "●",
        prompt: "Are you available for new roles or projects?",
        kicker: `Availability · ${contact?.location || "Remote"}`,
        title: "Open to Senior Frontend & Full-Stack Conversations",
        body: `${years} years shipping scalable React & Next.js apps. Reach out directly at ${contact?.email || "hello@example.com"}.`,
        meta: `${contact?.phone ? `${stripTags(contact.phone)} · ` : ""}Replies within a day`,
        target: SECTION_IDS.CONTACT,
      },
    ];
  }, [about, caseStudies, contact, experience, projects]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      return;
    }

    let timer: number | null = null;
    let cancelled = false;

    const tick = () => {
      if (cancelled || inputFocused || query.length > 0) return;
      const current = answers[promptIdxRef.current]?.prompt || "";
      if (!deletingRef.current) {
        charIdxRef.current += 1;
        setTypedText(current.slice(0, charIdxRef.current));
        if (charIdxRef.current >= current.length) {
          deletingRef.current = true;
          timer = window.setTimeout(tick, 1900);
          return;
        }
        timer = window.setTimeout(tick, 38);
      } else {
        charIdxRef.current -= 1;
        setTypedText(current.slice(0, charIdxRef.current));
        if (charIdxRef.current <= 0) {
          deletingRef.current = false;
          promptIdxRef.current = (promptIdxRef.current + 1) % answers.length;
          timer = window.setTimeout(tick, 300);
          return;
        }
        timer = window.setTimeout(tick, 18);
      }
    };

    timer = window.setTimeout(tick, 240);
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [answers, inputFocused, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackCtaClick("hero-ask-submit", "form");
    const q = query.trim().toLowerCase();
    if (!q) {
      setActiveAnswer(answers[promptIdxRef.current]);
      return;
    }
    if (/acko|furlenco|sigtuple|exp|work|job|fed|kanban/.test(q)) {
      setActiveAnswer(answers[0]);
    } else if (/alaska|mentigo|dumizo|proj|cms|bike|saas/.test(q)) {
      setActiveAnswer(answers[2]);
    } else if (/hire|contact|email|role|avail|call|phone/.test(q)) {
      setActiveAnswer(answers[3]);
    } else {
      setActiveAnswer(answers[1]);
    }
  };

  const renderTagline = () => {
    const raw = hero.tagline || hero.heading;
    const parts = raw.split(/(\{[^}]+\})/g);
    return parts.map((part, i) =>
      part.startsWith("{") && part.endsWith("}") ? (
        <span key={i} className={styles.serifAccent}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    );
  };

  const leadText = useMemo(() => {
    const cleaned = stripTags(hero.description || "");
    return (
      cleaned ||
      "8+ years building scalable web applications and thoughtful user experiences. Specializing in React, Next.js, design systems, and complex UI engineering."
    );
  }, [hero.description]);

  const marqueeItems = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ label: string; strong: boolean }> = [];

    const addItem = (raw: string, strong: boolean) => {
      const cleaned = raw.replace(/WCGA/gi, "WCAG").trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push({ label: cleaned, strong });
    };

    (skills?.items ?? []).forEach((item) => {
      const parts = (item.subtitle || "")
        .split(/[•,]/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length > 0) {
        parts.forEach((p, idx) => addItem(p, idx < 2));
      } else {
        addItem(item.title, true);
      }
    });

    if (list.length === 0) {
      (about?.titleTags ?? []).forEach((tag, idx) => addItem(tag, idx < 4));
    }

    return [...list, ...list];
  }, [about?.titleTags, skills?.items]);

  const showOverlay = !inputFocused && query.length === 0;

  return (
    <section
      id={SECTION_IDS.HOME}
      aria-label="Introduction"
      className={styles.hero}
    >
      <LightTunnel />
      <div className={styles.bgWrap} aria-hidden="true">
        <img
          src="https://assets.aaliyasayed.com/wallpapers/hero-wallpaper.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className={styles.bgImage}
        />
        <div className={styles.bgOverlay} />
      </div>

      <div className={styles.content}>
        <div className={`${styles.badge} ${styles.enter}`}>
          <span className={styles.badgeDot} aria-hidden="true" />
          <span>
            {hero.greeting} {hero.heading} · Senior Frontend Engineer
          </span>
        </div>

        <h1 className={`${styles.heading} ${styles.enter} ${styles.d1}`}>
          {renderTagline()}
        </h1>

        <p className={`${styles.lead} ${styles.enter} ${styles.d2}`}>
          {leadText}
        </p>

        <div className={`${styles.askBlock} ${styles.enter} ${styles.d3}`}>
          <form className={styles.askBar} onSubmit={handleSubmit}>
            <span className={styles.askPrefix}>Ask</span>
            <div className={styles.askField}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                aria-label="Ask about Aliya's work, stack, or availability"
                className={styles.askInput}
              />
              {showOverlay && (
                <div className={styles.twOverlay} aria-hidden="true">
                  <span>{typedText || answers[0]?.prompt}</span>
                  <span className={styles.caret} />
                </div>
              )}
            </div>
            <button type="submit" className={styles.runBtn}>
              <span>Run ↗</span>
            </button>
          </form>

          <div className={styles.chips}>
            {answers.map((item) => (
              <button
                key={item.key}
                type="button"
                className={styles.chip}
                onClick={() => {
                  trackCtaClick(`hero-chip-${item.key}`, "button");
                  setActiveAnswer(item);
                }}
              >
                <span className={styles.chipIcon} aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.chipLabel}</span>
              </button>
            ))}
          </div>

          <div
            className={`${styles.answerCollapse} ${activeAnswer ? styles.open : ""}`}
            aria-live="polite"
          >
            <div className={styles.answerInner}>
              {activeAnswer && (
                <div className={styles.answerCard}>
                  <div className={styles.answerTop}>
                    <div className={styles.answerKickerWrap}>
                      <span className={styles.badgeDot} aria-hidden="true" />
                      <span className={styles.answerKicker}>
                        {activeAnswer.kicker}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.answerClose}
                      aria-label="Dismiss answer"
                      onClick={() => setActiveAnswer(null)}
                    >
                      ×
                    </button>
                  </div>
                  <h2 className={styles.answerTitle}>{activeAnswer.title}</h2>
                  <p className={styles.answerBody}>{activeAnswer.body}</p>
                  <div className={styles.answerFooter}>
                    <span className={styles.answerMeta}>
                      {activeAnswer.meta}
                    </span>
                    <button
                      type="button"
                      className={styles.answerJump}
                      onClick={() => navigateTo(activeAnswer.target)}
                    >
                      Jump to section →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.marqueeWrap}>
        <p className={styles.marqueeLabel}>Core Stack &amp; Skills</p>
        <div className={styles.marqueeTrack}>
          {marqueeItems.map((item, idx) => (
            <span key={`${item.label}-${idx}`} className={styles.marqueeEntry}>
              <span
                className={
                  item.strong ? styles.marqueeStrong : styles.marqueeSoft
                }
              >
                {item.label}
              </span>
              <span className={styles.marqueeDot} aria-hidden="true">
                •
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
