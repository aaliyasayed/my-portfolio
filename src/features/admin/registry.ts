import type { ComponentType } from 'react';
import type { PortfolioData } from '@/lib/types';
import type { PortfolioSectionKey } from '@/lib/validations';
import type { EditorOnChange } from '@/features/admin/types';
import type { AdminNavIconId } from '@/features/admin/components/nav-icons';
import {
  HeroEditor,
  SummaryEditor,
  AboutEditor,
  ImpactMetricsEditor,
  SkillsEditor,
  ExperienceEditor,
  EducationEditor,
  ContactEditor,
} from '@/features/admin/sections';
import { MetaDataEditor } from '@/features/admin/meta';
import { ProjectsEditor } from '@/features/admin/projects';
import { CaseStudiesEditor } from '@/features/admin/case-studies';

type EditorComponent = ComponentType<{ data: PortfolioData; onChange: EditorOnChange }>;

export type NavTabOption = {
  type: 'tab';
  id: string;
  label: string;
  icon: AdminNavIconId;
  sectionKey?: PortfolioSectionKey;
  count?: (data: PortfolioData) => number;
  Editor?: EditorComponent;
};

export type NavAccordionGroup = {
  type: 'accordion';
  id: string;
  label: string;
  icon: AdminNavIconId;
  defaultOpen?: boolean;
  items: NavTabOption[];
};

export type NavEntry = NavTabOption | NavAccordionGroup;

export const navEntries: NavEntry[] = [
  { type: 'tab', id: 'overview', label: 'Overview', icon: 'overview' },
  {
    type: 'tab',
    id: 'metaData',
    label: 'Site & SEO',
    icon: 'seo',
    sectionKey: 'meta',
    Editor: MetaDataEditor,
  },
  {
    type: 'accordion',
    id: 'content',
    label: 'Content',
    icon: 'content',
    defaultOpen: true,
    items: [
      {
        type: 'tab',
        id: 'hero',
        label: 'Hero',
        icon: 'hero',
        sectionKey: 'hero',
        Editor: HeroEditor,
      },
      {
        type: 'tab',
        id: 'summaryModal',
        label: 'Summary Modal',
        icon: 'summary',
        sectionKey: 'hero',
        count: (d) => d.hero.summaryModal?.projectTypes?.length ?? 0,
        Editor: SummaryEditor,
      },
      {
        type: 'tab',
        id: 'about',
        label: 'About & Profile',
        icon: 'about',
        sectionKey: 'about',
        Editor: AboutEditor,
      },
      {
        type: 'tab',
        id: 'impactMetrics',
        label: 'Impact Metrics',
        icon: 'metrics',
        sectionKey: 'impactMetrics',
        count: (d) => d.impactMetrics?.items.length ?? 0,
        Editor: ImpactMetricsEditor,
      },
      {
        type: 'tab',
        id: 'skills',
        label: 'Skills & Stack',
        icon: 'skills',
        sectionKey: 'skills',
        count: (d) => d.skills.orbitSkills?.length ?? d.skills.items.length,
        Editor: SkillsEditor,
      },
      {
        type: 'tab',
        id: 'experience',
        label: 'Experience',
        icon: 'experience',
        sectionKey: 'experience',
        count: (d) => d.experience.jobs.length,
        Editor: ExperienceEditor,
      },
      {
        type: 'tab',
        id: 'education',
        label: 'Education',
        icon: 'education',
        sectionKey: 'education',
        count: (d) => d.education.academics.length,
        Editor: EducationEditor,
      },
      {
        type: 'tab',
        id: 'contact',
        label: 'Contact & Footer',
        icon: 'contact',
        sectionKey: 'contact',
        Editor: ContactEditor,
      },
    ],
  },
  {
    type: 'accordion',
    id: 'work',
    label: 'Work & Writing',
    icon: 'work',
    defaultOpen: true,
    items: [
      {
        type: 'tab',
        id: 'projects',
        label: 'Projects',
        icon: 'projects',
        sectionKey: 'projects',
        count: (d) => d.projects.items?.length ?? 0,
        Editor: ProjectsEditor,
      },
      {
        type: 'tab',
        id: 'caseStudies',
        label: 'Case Studies',
        icon: 'caseStudies',
        sectionKey: 'caseStudies',
        count: (d) => d.caseStudies?.items?.length ?? 0,
        Editor: CaseStudiesEditor,
      },
    ],
  },
];

export const allNavTabs: NavTabOption[] = navEntries.flatMap((entry) =>
  entry.type === 'accordion' ? entry.items : [entry],
);

export type AdminTabId = NavTabOption['id'];
