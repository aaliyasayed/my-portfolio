import type {
  AcademicItem,
  CertificationItem,
  JobItem,
  NavigationItem,
  SkillItem,
} from '@/lib/types';

/** Blank rows for the admin editor when adding list items. */
export const emptyNavItem = (): NavigationItem => ({
  id: '',
  label: '',
  href: '',
  visible: true,
  showSection: true,
});

export const emptySkillItem = (): SkillItem => ({
  title: '',
  percentage: 0,
  subtitle: '',
  description: '',
});

export const emptyJobItem = (): JobItem => ({
  title: '',
  company: '',
  logoUrl: '',
  employmentType: '',
  dateRange: '',
  location: '',
  description: '',
  skills: [],
});

export const emptyAcademicItem = (): AcademicItem => ({
  degree: '',
  school: '',
  dateRange: '',
  coursework: [],
  highlights: '',
});

export const emptyCertificationItem = (): CertificationItem => ({
  name: '',
  issuer: '',
  issueDate: '',
  credentialId: '',
  logoUrl: '',
  credentialUrl: '',
});
