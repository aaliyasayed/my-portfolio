'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useCallback, useRef, memo } from 'react';
import styles from './navbar.module.scss';
import { useNavigation } from '@/features/portfolio/context/navigation-context';
import { useTracking } from '@/hooks/use-tracking';
import { SECTION_IDS } from '@/constants';
import { BrandMark } from '@/components/brand-mark/brand-mark';

function isRouteHref(href: string): boolean {
  return href.startsWith('/');
}

interface NavbarProps {
  brandName?: string;
  ctaLabel?: string;
  resumeUrl?: string;
  resumeLabel?: string;
}

export const Navbar = memo(({
  brandName = 'aliya.sayed',
  ctaLabel = "Let's Talk ↗",
  resumeUrl,
  resumeLabel = 'Resume',
}: NavbarProps) => {
  const pathname = usePathname();
  const { activeSection, navigateTo, navItems } = useNavigation();
  const { trackCtaClick } = useTracking();
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const hiddenRef = useRef(false);
  const viewportHeightRef = useRef(0);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    viewportHeightRef.current = window.innerHeight;
    lastScrollY.current = window.scrollY;

    const onResize = () => {
      viewportHeightRef.current = window.innerHeight;
    };

    const setHiddenIfChanged = (next: boolean) => {
      if (hiddenRef.current === next) return;
      hiddenRef.current = next;
      setHidden(next);
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(() => {
        ticking.current = false;
        const y = window.scrollY;
        const heroThreshold = pathname === '/' ? viewportHeightRef.current * 0.7 : 140;

        if (mobileMenuOpen || y <= heroThreshold) {
          setHiddenIfChanged(false);
        } else if (y > lastScrollY.current + 3) {
          setHiddenIfChanged(true);
        } else if (y < lastScrollY.current - 3) {
          setHiddenIfChanged(false);
        }
        lastScrollY.current = y;
      });
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [mobileMenuOpen, pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const toggleMobileMenu = useCallback(() => {
    trackCtaClick('mobile-menu-toggle', 'button');
    setMobileMenuOpen((prev) => !prev);
  }, [trackCtaClick]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent, id: string) => {
      trackCtaClick(`nav-${id}`, 'link');
      setMobileMenuOpen(false);
      if (pathname !== '/') return;
      const targetId = id === 'home' ? SECTION_IDS.HOME : id;
      if (document.getElementById(targetId)) {
        e.preventDefault();
        navigateTo(targetId);
      }
    },
    [navigateTo, trackCtaClick, pathname],
  );

  const handleJump = useCallback(
    (e: React.MouseEvent, sectionId: string, label: string) => {
      trackCtaClick(`nav-${label}`, 'link');
      setMobileMenuOpen(false);
      if (pathname !== '/') return;
      e.preventDefault();
      navigateTo(sectionId);
    },
    [navigateTo, trackCtaClick, pathname],
  );

  const trimmedResumeUrl = resumeUrl?.trim() || '';
  const hasResumeUrl = Boolean(trimmedResumeUrl);

  const displayNavItems = navItems
    .filter((item) => item.id !== 'home' && item.id !== 'contact')
    .slice(0, 6);

  const isItemActive = (item: { id: string; href: string }) => {
    if (isRouteHref(item.href)) {
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    if (pathname !== '/') return false;
    return activeSection === item.id;
  };

  return (
    <>
      {mobileMenuOpen && (
        <div
          className={styles.menuBackdrop}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <header className={`${styles.header} ${hidden ? styles.hidden : ''}`} role="banner">
        <div className={styles.inner}>
          <div className={styles.left}>
            <Link
              href="/"
              className={styles.brand}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Aliya Sayed home"
            >
              <BrandMark size={24} />
              <span className={styles.brandText}>{brandName}</span>
            </Link>
          </div>

          <div className={styles.right}>
            <nav aria-label="Primary" className={styles.pillNav}>
              {displayNavItems.map((item) => {
                const href = isRouteHref(item.href)
                  ? item.href
                  : pathname === '/'
                    ? `#${item.id}`
                    : `/#${item.id}`;
                const active = isItemActive(item);
                return isRouteHref(item.href) ? (
                  <Link
                    key={item.id}
                    href={href}
                    className={`${styles.navLink} ${active ? styles.active : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.id}
                    href={href}
                    className={`${styles.navLink} ${active ? styles.active : ''}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
            {hasResumeUrl && (
              <a
                href={trimmedResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackCtaClick('nav-resume', 'link');
                  setMobileMenuOpen(false);
                }}
                className={`${styles.ctaBtn} ${styles.resumeBtn}`}
              >
                <span>{resumeLabel}</span>
              </a>
            )}
            <Link
              href={pathname === '/' ? `#${SECTION_IDS.CONTACT}` : '/#contact'}
              onClick={(e) => handleJump(e, SECTION_IDS.CONTACT, 'contact')}
              className={`${styles.ctaBtn} ${styles.talkBtn}`}
            >
              <span>{ctaLabel}</span>
            </Link>
            <button
              type="button"
              className={`${styles.menuToggle} ${mobileMenuOpen ? styles.open : ''}`}
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile"
          className={`${styles.mobileDrawer} ${mobileMenuOpen ? styles.mobileOpen : ''}`}
          inert={!mobileMenuOpen ? true : undefined}
        >
          {navItems.map((item) => {
            const href = isRouteHref(item.href)
              ? item.href
              : pathname === '/'
                ? `#${item.id}`
                : `/#${item.id}`;
            return isRouteHref(item.href) ? (
              <Link
                key={item.id}
                href={href}
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.id}
                href={href}
                className={styles.mobileLink}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            );
          })}
          <div className={styles.mobileActions}>
            {hasResumeUrl && (
              <a
                href={trimmedResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackCtaClick('nav-mobile-resume', 'link');
                  setMobileMenuOpen(false);
                }}
                className={`${styles.ctaBtn} ${styles.resumeBtn}`}
              >
                <span>{resumeLabel}</span>
              </a>
            )}
            <Link
              href={pathname === '/' ? `#${SECTION_IDS.CONTACT}` : '/#contact'}
              onClick={(e) => handleJump(e, SECTION_IDS.CONTACT, 'mobile-contact')}
              className={`${styles.ctaBtn} ${styles.talkBtn}`}
            >
              <span>{ctaLabel}</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
});

Navbar.displayName = 'Navbar';
