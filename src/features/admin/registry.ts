import type { ComponentType } from 'react';
import type { PortfolioData } from '@/lib/types';
import type { EditorOnChange } from '@/features/admin/types';
import {
  HeroEditor,
  AboutEditor,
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
  Editor: EditorComponent;
};

export type NavSeparatorOption = {
  type: 'separator';
};

export type NavOption = NavTabOption | NavSeparatorOption;

/** Admin top nav — meta, portfolio sections, projects, and case studies. */
export const navOptions: NavOption[] = [
  { type: 'tab', id: 'metaData', label: 'Meta Data', Editor: MetaDataEditor },
  { type: 'separator' },
  { type: 'tab', id: 'hero', label: 'Hero', Editor: HeroEditor },
  { type: 'tab', id: 'about', label: 'About', Editor: AboutEditor },
  { type: 'tab', id: 'skills', label: 'Skills', Editor: SkillsEditor },
  { type: 'tab', id: 'experience', label: 'Experience', Editor: ExperienceEditor },
  { type: 'tab', id: 'education', label: 'Education', Editor: EducationEditor },
  { type: 'tab', id: 'contact', label: 'Contact', Editor: ContactEditor },
  { type: 'separator' },
  { type: 'tab', id: 'projects', label: 'Projects', Editor: ProjectsEditor },
  { type: 'tab', id: 'caseStudies', label: 'Case Studies', Editor: CaseStudiesEditor },
];

export type AdminTabId = NavTabOption['id'];

export function isNavTab(option: NavOption): option is NavTabOption {
  return option.type === 'tab';
}
