import type {
  AcademicItem,
  CaseStudyItem,
  CertificationItem,
  JobItem,
  NavigationItem,
  ProjectItem,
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

export const emptyProjectItem = (): ProjectItem => ({
  slug: `project-${Date.now()}`,
  title: 'New Project',
  tagline: '',
  summary: '',
  category: 'Web App',
  year: String(new Date().getFullYear()),
  role: 'Frontend Engineer',
  featured: false,
  coverImage: '',
  liveUrl: '',
  repoUrl: '',
  metrics: [],
  techStack: [],
  challenge: '',
  architecture: '',
  outcome: '',
});

export const emptyCaseStudyItem = (): CaseStudyItem => ({
  slug: `case-study-${Date.now()}`,
  title: 'New Case Study',
  subtitle: '',
  category: 'Performance',
  readTime: '5 min read',
  publishedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  featured: false,
  coverImage: '',
  metrics: [],
  tags: [],
  challenge: '',
  approach: '',
  outcome: '',
  bodyHtml: '',
  relatedProjectSlug: '',
});
