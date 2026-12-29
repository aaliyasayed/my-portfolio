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
  navIds: string[];
  numbered: boolean;
  label: string;
  isAvailable?: (portfolio: PortfolioData) => boolean;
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
    navIds: ['home', 'hero'],
    numbered: false,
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
    navIds: ['case-studies', 'featured-case-studies'],
    numbered: true,
    label: 'Featured Case Studies',
    isAvailable: (p) =>
      Boolean(p.caseStudies?.visible && (p.caseStudies.items?.length ?? 0) > 0),
    View: asView(FeaturedCaseStudies as ComponentType<never>),
    resolveProps: (p) => ({ caseStudies: p.caseStudies }),
  },
  {
    id: 'about',
    dataKey: 'about',
    navIds: ['about'],
    numbered: true,
    label: 'About',
    View: asView(About as ComponentType<never>),
    resolveProps: (p) => ({ about: p.about }),
  },
  {
    id: 'featured-projects',
    dataKey: 'projects',
    navIds: ['projects', 'featured-projects'],
    numbered: false,
    label: 'Featured Projects',
    isAvailable: (p) =>
      Boolean(p.projects?.visible && (p.projects.items?.length ?? 0) > 0),
    View: asView(FeaturedProjects as ComponentType<never>),
    resolveProps: (p) => ({ projects: p.projects }),
  },
  {
    id: 'impact-metrics',
    dataKey: 'impactMetrics',
    navIds: ['metrics', 'impact-metrics'],
    numbered: true,
    label: 'Impact Metrics',
    isAvailable: (p) =>
      p.impactMetrics === undefined || (p.impactMetrics.items?.length ?? 0) > 0,
    View: asView(ImpactMetrics as ComponentType<never>),
    resolveProps: (p) => ({
      impactMetrics: p.impactMetrics,
      about: p.about,
      experience: p.experience,
      caseStudies: p.caseStudies,
      hero: p.hero,
    }),
  },
  {
    id: 'skills',
    dataKey: 'skills',
    navIds: ['skills'],
    numbered: true,
    label: 'Skills',
    View: asView(Skills as ComponentType<never>),
    resolveProps: (p) => ({ skills: p.skills, about: p.about }),
  },
  {
    id: 'experience',
    dataKey: 'experience',
    navIds: ['experience'],
    numbered: true,
    label: 'Experience',
    View: asView(Experience as ComponentType<never>),
    resolveProps: (p) => ({ experience: p.experience }),
  },
  {
    id: 'education',
    dataKey: 'education',
    navIds: ['education'],
    numbered: true,
    label: 'Education',
    View: asView(Education as ComponentType<never>),
    resolveProps: (p) => ({ education: p.education }),
  },
  {
    id: 'contact',
    dataKey: 'contact',
    navIds: ['contact'],
    numbered: true,
    label: 'Contact',
    View: asView(Contact as ComponentType<never>),
    resolveProps: (p) => ({
      contact: p.contact,
      about: p.about,
      hero: p.hero,
    }),
  },
];

export function isSectionShownOnHome(
  section: PortfolioSectionDef,
  portfolio: PortfolioData,
): boolean {
  if (section.isAvailable && !section.isAvailable(portfolio)) {
    return false;
  }

  const navItems = portfolio.meta?.navigation ?? [];
  const match = navItems.find((item) => {
    if (section.navIds.includes(item.id)) return true;
    const href = item.href?.trim() ?? '';
    if (href === `#${section.id}`) return true;
    if (section.id === 'featured-projects' && (href === '/projects' || href.startsWith('/projects/'))) {
      return true;
    }
    if (
      section.id === 'featured-case-studies' &&
      (href === '/case-studies' || href.startsWith('/case-studies/'))
    ) {
      return true;
    }
    return false;
  });

  if (match && match.showSection === false) {
    return false;
  }

  return true;
}
