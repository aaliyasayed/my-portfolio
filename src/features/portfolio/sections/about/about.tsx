'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useNavigation } from '@/features/portfolio/context/navigation-context';
import { HtmlContent } from '@/components/html-content';
import { SECTION_IDS } from '@/constants';
import type { AboutItem } from '@/lib/types';
import styles from './about.module.scss';

interface AboutProps {
  about: AboutItem;
  sectionNumber?: string;
}

const DEFAULT_MANIFESTO =
  "Good frontend engineering goes beyond making interfaces work {years} — it's about building systems that are thoughtful, consistent, and easy to evolve {highlight} across consumer and enterprise products.";

export const About = ({ about, sectionNumber }: AboutProps) => {
  const { navigateTo } = useNavigation();
  const manifestoRef = useRef<HTMLDivElement>(null);

  const manifestoTokens = useMemo(() => {
    const source = about.manifestoText?.trim() || DEFAULT_MANIFESTO;
    return source.split(/\s+/).filter(Boolean);
  }, [about.manifestoText]);

  useEffect(() => {
    const container = manifestoRef.current;
    if (!container) return;
    const words = Array.from(container.querySelectorAll<HTMLElement>('[data-m-word]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      words.forEach((w) => {
        w.style.opacity = '1';
      });
      return;
    }

    let vh = window.innerHeight || 1;
    let isListening = false;
    let ticking = false;
    let rafId = 0;
    let lastLit = -2;

    const update = () => {
      ticking = false;
      rafId = 0;
      const rect = container.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, (vh * 0.86 - rect.top) / (vh * 0.58 + rect.height * 0.42)),
      );
      const lit = Math.floor(progress * words.length * 1.15);
      if (lit === lastLit) return;

      if (lastLit === -2) {
        for (let i = 0; i < words.length; i++) {
          words[i].style.opacity = i <= lit ? '1' : '0.18';
        }
      } else if (lit > lastLit) {
        const start = Math.max(0, lastLit + 1);
        const end = Math.min(words.length - 1, lit);
        for (let i = start; i <= end; i++) {
          words[i].style.opacity = '1';
        }
      } else {
        const start = Math.max(0, lit + 1);
        const end = Math.min(words.length - 1, lastLit);
        for (let i = start; i <= end; i++) {
          words[i].style.opacity = '0.18';
        }
      }
      lastLit = lit;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      vh = window.innerHeight || 1;
      update();
    };

    const attachScroll = () => {
      if (isListening) return;
      isListening = true;
      window.addEventListener('scroll', onScroll, { passive: true });
    };

    const detachScroll = () => {
      if (!isListening) return;
      isListening = false;
      window.removeEventListener('scroll', onScroll);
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
      { rootMargin: '150px 0px 150px 0px' },
    );

    update();
    io.observe(container);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      detachScroll();
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const years = about.yearsOfExperience?.trim() || '8+';
  const highlightLabel = about.manifestoHighlight?.trim() || 'Full-Stack';

  return (
    <section id="about" aria-label="About" className={styles.section}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>{sectionNumber || '02'} / {about.heading || 'About'}</p>

        <div ref={manifestoRef} className={styles.manifesto}>
          {manifestoTokens.map((token, idx) => {
            if (token === '{years}' || token === '__YEARS__') {
              return (
                <span key={idx} className={styles.pillDark}>
                  {years} Years
                </span>
              );
            }
            if (token === '{highlight}' || token === '__FULLSTACK__') {
              return (
                <span key={idx} className={styles.pillPink}>
                  {highlightLabel}
                </span>
              );
            }
            return (
              <span key={idx} data-m-word className={styles.word}>
                {token}{' '}
              </span>
            );
          })}
        </div>

        <div className={styles.grid}>
          <div className={styles.portraitCol}>
            <div className={styles.portraitFrame}>
              {about.imageUrl?.trim() ? (
                <img
                  src={about.imageUrl}
                  alt={about.heading || 'Aliya Sayed'}
                  width={480}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className={styles.portraitImg}
                />
              ) : (
                <div className={styles.portraitFallback}>AS</div>
              )}
              {about.badgeText?.trim() && (
                <span className={styles.yearsBadge}>
                  <span className={styles.badgeDot} aria-hidden="true" />
                  {about.badgeText}
                </span>
              )}
            </div>
          </div>

          <div className={styles.bioCol}>
            <HtmlContent html={about.aboutContent} className={styles.bioText} />

            {about.titleTags && about.titleTags.length > 0 && (
              <div className={styles.tags}>
                {about.titleTags.slice(0, 10).map((tag) => (
                  <span key={tag} className={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.btnDark}
                onClick={() => navigateTo(SECTION_IDS.CONTACT)}
              >
                <span>{about.contactButtonText || 'Contact'} ↗</span>
              </button>
              {about.resumeUrl?.trim() && (
                <a
                  href={about.resumeUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnOutline}
                >
                  {about.resumeButtonText || 'Resume'}
                </a>
              )}
              {about.linkedin && (
                <a
                  href={about.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIconBtn}
                  aria-label="LinkedIn (opens in new tab)"
                >
                  <img
                    src="/icons/linkedin.svg"
                    alt=""
                    aria-hidden="true"
                    width={18}
                    height={18}
                    decoding="async"
                    className={styles.socialIconImg}
                  />
                </a>
              )}
              {about.github && (
                <a
                  href={about.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIconBtn}
                  aria-label="GitHub (opens in new tab)"
                >
                  <img
                    src="/icons/github.svg"
                    alt=""
                    aria-hidden="true"
                    width={18}
                    height={18}
                    decoding="async"
                    className={styles.socialIconImg}
                  />
                </a>
              )}
              {about.codepen && (
                <a
                  href={about.codepen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIconBtn}
                  aria-label="CodePen (opens in new tab)"
                >
                  <img
                    src="/icons/codepen.svg"
                    alt=""
                    aria-hidden="true"
                    width={18}
                    height={18}
                    decoding="async"
                    className={styles.socialIconImg}
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
