import type { ComponentType } from 'react';
import type { PortfolioData } from '@/lib/types';
import { Hero } from './sections/hero';
import { FeaturedCaseStudies } from './sections/featured-case-studies';
import { About } from './sections/about';
import { FeaturedProjects } from './sections/featured-projects';
import { ImpactMetrics } from './sections/impact-metrics';
import { Skills } from './sections/skills';
import { Experience } from './sections/experience';
import { Education } from './sections/education';
import { Contact } from './sections/contact';

type SectionView = ComponentType<Record<string, unknown>>;
const asView = (C: ComponentType<never>): SectionView => C as unknown as SectionView;

export interface PortfolioSectionDef {
  id: string;
  dataKey: keyof Omit<PortfolioData, 'meta'>;
  label: string;
  View: SectionView;
  resolveProps: (portfolio: PortfolioData) => Record<string, unknown>;
}

/**
 * Work-first alternating Celer flow:
 * 1. Hero (Dark #000)
 * 2. Featured Case Study Trace (Dark #000)
 * 3. About Manifesto (Light #f4f3f7)
 * 4. Featured Projects Rail (Light #f4f3f7)
 * 5. Impact Metrics (Dark #000)
 * 6. Skills Chaos-to-Orbit (Dark #000)
 * 7. Experience (Light #f4f3f7)
 * 8. Education (Light #f4f3f7)
 * 9. Contact (Inset Dark #000 on #f4f3f7) + Closing Footer (Dark #000)
 */
export const portfolioSections: PortfolioSectionDef[] = [
  {
    id: 'hero',
    dataKey: 'hero',
    label: 'Hero',
    View: asView(Hero as ComponentType<never>),
    resolveProps: (p) => ({
      hero: p.hero,
      about: p.about,
      skills: p.skills,
      experience: p.experience,
      projects: p.projects,
      caseStudies: p.caseStudies,
      contact: p.contact,
    }),
  },
  {
    id: 'featured-case-studies',
    dataKey: 'caseStudies',
    label: 'Featured Case Studies',
    View: asView(FeaturedCaseStudies as ComponentType<never>),
    resolveProps: (p) => ({ caseStudies: p.caseStudies }),
  },
  {
    id: 'about',
    dataKey: 'about',
    label: 'About',
    View: asView(About as ComponentType<never>),
    resolveProps: (p) => ({ about: p.about }),
  },
  {
    id: 'featured-projects',
    dataKey: 'projects',
    label: 'Featured Projects',
    View: asView(FeaturedProjects as ComponentType<never>),
    resolveProps: (p) => ({ projects: p.projects }),
  },
  {
    id: 'impact-metrics',
    dataKey: 'about',
    label: 'Impact Metrics',
    View: asView(ImpactMetrics as ComponentType<never>),
    resolveProps: (p) => ({
      about: p.about,
      experience: p.experience,
      caseStudies: p.caseStudies,
      hero: p.hero,
    }),
  },
  {
    id: 'skills',
    dataKey: 'skills',
    label: 'Skills',
    View: asView(Skills as ComponentType<never>),
    resolveProps: (p) => ({ skills: p.skills, about: p.about }),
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
    resolveProps: (p) => ({
      contact: p.contact,
      about: p.about,
      hero: p.hero,
    }),
  },
];
