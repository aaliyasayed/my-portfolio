'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useCallback, memo } from 'react';
import styles from './navbar.module.scss';
import { useNavigation } from '@/features/portfolio/context/navigation-context';
import { useTracking } from '@/hooks/use-tracking';
import { NAVBAR_BREAKPOINT_MD, SECTION_IDS } from '@/constants';

function isRouteHref(href: string): boolean {
  return href.startsWith('/');
}

export const Navbar = memo(() => {
  const pathname = usePathname();
  const { activeSection, navigateTo, navItems } = useNavigation();
  const { trackCtaClick } = useTracking();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < NAVBAR_BREAKPOINT_MD);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 24);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    if (!mobileMenuOpen || !isMobile) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen, isMobile]);

  const toggleMobileMenu = useCallback(() => {
    trackCtaClick('mobile-menu-toggle', 'button');
    setMobileMenuOpen((prev) => !prev);
  }, [trackCtaClick]);

  const handleContactClick = useCallback(
    (e: React.MouseEvent) => {
      if (pathname !== '/') return;
      e.preventDefault();
      trackCtaClick('nav-contact', 'link');
      navigateTo('contact');
    },
    [navigateTo, trackCtaClick, pathname],
  );

  const handleNavItemClick = useCallback(
    (e: React.MouseEvent, id: string) => {
      trackCtaClick(`nav-${id}`, 'link');
      if (pathname !== '/') return;
      e.preventDefault();
      navigateTo(id);
      setMobileMenuOpen(false);
    },
    [navigateTo, trackCtaClick, pathname],
  );

  const isItemActive = (item: { id: string; href: string }) => {
    if (isRouteHref(item.href)) {
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    if (pathname !== '/') return false;
    return activeSection === item.id && activeSection !== SECTION_IDS.CONTACT;
  };

  const contactActive = pathname === '/' && activeSection === SECTION_IDS.CONTACT;

  return (
    <>
      {mobileMenuOpen && isMobile && (
        <div
          className={styles.menuBackdrop}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden
        />
      )}
      <nav
        className={`${styles.navbar} ${scrolled || isMobile ? styles.visible : ''} ${mobileMenuOpen && isMobile ? styles.menuOpen : ''}`}
        aria-label="Primary"
        inert={!scrolled && !isMobile ? true : undefined}
      >
      <div className={styles.navLeft}>
        <button
          type="button"
          className={`${styles.menuToggle} ${mobileMenuOpen ? styles.active : ''}`}
          onClick={toggleMobileMenu}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          <span />
          <span />
          <span />
        </button>
        <ul className={`${styles.navItems} ${mobileMenuOpen ? styles.open : ''}`}>
          {navItems.map((item) => {
            const hashHref = `#${item.id}`;
            const active = isItemActive(item);
            return (
              <li key={item.id} className={active ? styles.active : ''}>
                {isRouteHref(item.href) ? (
                  <Link href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    {item.label}
                  </Link>
                ) : (
                  <a href={hashHref} onClick={(e) => handleNavItemClick(e, item.id)}>
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`${styles.emailButton} ${contactActive ? styles.emailActive : ''}`}>
        <Link
          href={pathname === '/' ? `#${SECTION_IDS.CONTACT}` : '/#contact'}
          onClick={handleContactClick}
          aria-label="Contact via email"
        >
          <img src="/icons/email.svg" alt="" aria-hidden="true" width="24" height="24" />
        </Link>
      </div>
      </nav>
    </>
  );
});

Navbar.displayName = 'Navbar';
