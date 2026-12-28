'use client';

import {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
import {
  SECTION_IDS,
  SCROLL_OFFSET,
  NAV_DEBOUNCE_MS,
  NAV_SCROLL_RESET_MS,
} from '@/constants';
import type { NavigationItem } from '@/lib/types';

type NavigationContextType = {
  activeSection: string;
  navigateTo: (sectionId: string) => void;
  navItems: NavigationItem[];
};

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

interface NavigationProviderProps {
  navItems: NavigationItem[];
  children: ReactNode;
}

export const NavigationProvider = ({ navItems, children }: NavigationProviderProps) => {
  const [activeSection, setActiveSection] = useState<string>(SECTION_IDS.HOME);
  const activeSectionRef = useRef<string>(SECTION_IDS.HOME);
  const activeSectionTimer = useRef<number | null>(null);
  const isManualNavigation = useRef(false);
  const ratiosRef = useRef<Map<string, number>>(new Map());

  const navigateTo = useCallback((sectionId: string) => {
    isManualNavigation.current = true;
    activeSectionRef.current = sectionId;
    setActiveSection(sectionId);

    const section = document.getElementById(sectionId);
    if (section) {
      const y = section.getBoundingClientRect().top + window.pageYOffset - SCROLL_OFFSET;
      window.scrollTo({ top: y, behavior: 'smooth' });
      window.setTimeout(() => {
        isManualNavigation.current = false;
      }, NAV_SCROLL_RESET_MS);
    }
  }, []);

  useEffect(() => {
    const sectionIds = Array.from(
      new Set([SECTION_IDS.HOME, ...navItems.map((item) => item.id), SECTION_IDS.CONTACT]),
    );
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const ratios = ratiosRef.current;
    ratios.clear();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        if (isManualNavigation.current) return;

        let bestId = '';
        let bestRatio = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId && bestId !== activeSectionRef.current) {
          if (activeSectionTimer.current) {
            window.clearTimeout(activeSectionTimer.current);
          }
          activeSectionTimer.current = window.setTimeout(() => {
            activeSectionTimer.current = null;
            if (isManualNavigation.current) return;
            activeSectionRef.current = bestId;
            setActiveSection(bestId);
          }, NAV_DEBOUNCE_MS);
        }
      },
      {
        threshold: [0, 0.25, 0.5, 0.75],
        rootMargin: '-15% 0px -35% 0px',
      },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      ratios.clear();
      if (activeSectionTimer.current) {
        window.clearTimeout(activeSectionTimer.current);
        activeSectionTimer.current = null;
      }
    };
  }, [navItems]);

  const contextValue = useMemo(
    () => ({
      activeSection,
      navigateTo,
      navItems,
    }),
    [activeSection, navigateTo, navItems]
  );

  return (
    <NavigationContext.Provider value={contextValue}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
