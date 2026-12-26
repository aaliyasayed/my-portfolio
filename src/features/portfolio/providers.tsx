'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ParallaxProvider } from 'react-scroll-parallax';
import { NavigationProvider } from '@/features/portfolio/context/navigation-context';
import type { NavigationItem } from '@/lib/types';

interface ProvidersProps {
  navItems: NavigationItem[];
  children: ReactNode;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function Providers({ navItems, children }: ProvidersProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <ParallaxProvider isDisabled={reducedMotion}>
      <NavigationProvider navItems={navItems}>{children}</NavigationProvider>
    </ParallaxProvider>
  );
}
