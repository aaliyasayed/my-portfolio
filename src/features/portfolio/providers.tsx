'use client';

import type { ReactNode } from 'react';
import { NavigationProvider } from '@/features/portfolio/context/navigation-context';
import type { NavigationItem } from '@/lib/types';

interface ProvidersProps {
  navItems: NavigationItem[];
  children: ReactNode;
}

export function Providers({ navItems, children }: ProvidersProps) {
  return <NavigationProvider navItems={navItems}>{children}</NavigationProvider>;
}
