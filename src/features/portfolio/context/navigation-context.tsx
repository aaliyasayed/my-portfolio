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
import { throttle } from '@/lib/throttle';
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
  const activeSectionTimer = useRef<number | null>(null);
  const isManualNavigation = useRef(false);

  const navigateTo = useCallback((sectionId: string) => {
    isManualNavigation.current = true;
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

  const calculateVisibleSection = useCallback(() => {
    if (isManualNavigation.current) return;

    const sectionIds = [
      SECTION_IDS.HOME,
      ...navItems.map((item) => item.id),
      SECTION_IDS.CONTACT,
    ];

    const sections = sectionIds
      .map((id) => ({
        id,
        element: document.getElementById(id),
        offset: document.getElementById(id)?.getBoundingClientRect().top || 0,
      }))
      .filter((section) => section.element);

    const viewportHeight = window.innerHeight;
    const scrollPosition = window.scrollY;

    const visibleSections = sections.map((section) => {
      const rect = section.element!.getBoundingClientRect();
      const sectionHeight = rect.height;
      const sectionTop = rect.top + scrollPosition;
      const sectionBottom = sectionTop + sectionHeight;

      const visibleTop = Math.max(scrollPosition, sectionTop);
      const visibleBottom = Math.min(scrollPosition + viewportHeight, sectionBottom);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);

      const visiblePercentage = visibleHeight / sectionHeight;

      return {
        id: section.id,
        visiblePercentage,
      };
    });

    visibleSections.sort((a, b) => b.visiblePercentage - a.visiblePercentage);

    if (visibleSections.length > 0 && visibleSections[0].visiblePercentage > 0.3) {
      const mostVisibleSection = visibleSections[0].id;

      if (activeSectionTimer.current) {
        window.clearTimeout(activeSectionTimer.current);
        activeSectionTimer.current = null;
      }

      activeSectionTimer.current = window.setTimeout(() => {
        setActiveSection(mostVisibleSection);
      }, NAV_DEBOUNCE_MS);
    }
  }, [navItems]);

  useEffect(() => {
    const throttledScrollHandler = throttle(calculateVisibleSection, 100);
    window.addEventListener('scroll', throttledScrollHandler);
    calculateVisibleSection();

    return () => {
      window.removeEventListener('scroll', throttledScrollHandler);
      if (activeSectionTimer.current) {
        window.clearTimeout(activeSectionTimer.current);
        activeSectionTimer.current = null;
      }
    };
  }, [calculateVisibleSection]);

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
