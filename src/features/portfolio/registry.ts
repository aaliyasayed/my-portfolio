import type { ComponentType } from 'react';
import type { PortfolioData } from '@/lib/types';
import { Hero } from './sections/hero';
import { About } from './sections/about';
import { Skills } from './sections/skills';
import { Experience } from './sections/experience';
import { Education } from './sections/education';
import { Contact } from './sections/contact';

type SectionView = ComponentType<Record<string, unknown>>;
const asView = (C: ComponentType<never>): SectionView => C as unknown as SectionView;

export interface PortfolioSectionDef {
  id: string;
  dataKey: keyof Omit<PortfolioData, 'meta' | 'projects'>;
  label: string;
  View: SectionView;
  resolveProps: (portfolio: PortfolioData) => Record<string, unknown>;
}

/** Public home page sections only — editors live under features/admin. */
export const portfolioSections: PortfolioSectionDef[] = [
  {
    id: 'hero',
    dataKey: 'hero',
    label: 'Hero',
    View: asView(Hero as ComponentType<never>),
    resolveProps: (p) => ({ hero: p.hero, about: p.about }),
  },
  {
    id: 'about',
    dataKey: 'about',
    label: 'About',
    View: asView(About as ComponentType<never>),
    resolveProps: (p) => ({ about: p.about }),
  },
  {
    id: 'skills',
    dataKey: 'skills',
    label: 'Skills',
    View: asView(Skills as ComponentType<never>),
    resolveProps: (p) => ({ skills: p.skills }),
  },
  {
    id: 'experience',
    dataKey: 'experience',
    label: 'Experience',
    View: asView(Experience as ComponentType<never>),
    resolveProps: (p) => ({ experience: p.experience }),
  },
  {
    id: 'education',
    dataKey: 'education',
    label: 'Education',
    View: asView(Education as ComponentType<never>),
    resolveProps: (p) => ({ education: p.education }),
  },
  {
    id: 'contact',
    dataKey: 'contact',
    label: 'Contact',
    View: asView(Contact as ComponentType<never>),
    resolveProps: (p) => ({ contact: p.contact, about: p.about }),
  },
];
