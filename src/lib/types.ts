/**
 * Shared TypeScript types for the portfolio document and its sections.
 *
 * Used by:
 *   - `src/lib/portfolio.ts` (return type of `getPortfolio()`)
 *   - section components (props)
 *   - `NavigationContext` (nav items)
 */

export type BackgroundOverlay = 'light' | 'medium' | 'dark';

export type ParticleDensity = 'subtle' | 'medium' | 'dense';

export interface Background {
  image: string;
  /** When false, background is hidden on the public site (image is kept in admin). */
  enabled?: boolean;
  /** Scrim strength over the image (default: medium). */
  overlay?: BackgroundOverlay;
  /** Scroll-linked depth on the image. */
  isParallax?: boolean;
  /** Floating particle field over the section background. */
  isAnimated?: boolean;
  /** Particle count / motion when isAnimated is on (default: medium). */
  particleDensity?: ParticleDensity;
}

/** Site-wide ambient particle background (replaces static dot grid). */
export interface SiteParticles {
  enabled?: boolean;
  density?: ParticleDensity;
}

/** True when a background image should render (omitted `enabled` is treated as on). */
export function isBackgroundActive(background?: Background): boolean {
  return Boolean(background?.image?.trim()) && background?.enabled !== false;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  /** When false, hidden from the navbar (default: shown). */
  visible?: boolean;
  /** When false, hides the corresponding section on the home page (default: shown). */
  showSection?: boolean;
}

export interface PortfolioMetaSeo {
  /** Document `<title>` */
  title: string;
  /** Meta description (also used for Open Graph / Twitter) */
  description: string;
  keywords: string[];
  /** Path (e.g. `/photos/self.jpeg`) or absolute URL; Open Graph / Twitter preview */
  ogImage?: string;
  ogType?: string;
  /** Full canonical URL; defaults to site root */
  canonicalUrl?: string;
  robots?: string;
  locale?: string;
  author?: string;
  siteName?: string;
}

/** SEO, optional site-wide particles, and navbar links. */
export interface PortfolioMeta {
  /** Animated particle backdrop for the whole site. */
  particles?: SiteParticles;
  navigation: NavigationItem[];
  seo: PortfolioMetaSeo;
}

export function isSiteParticlesEnabled(particles?: SiteParticles): boolean {
  return particles?.enabled !== false;
}

export interface HeroData {
  heading: string;
  greeting: string;
  tagline?: string;
  description?: string;
  stats?: string[];
  scrollText: string;
  backgroundImage?: string;
  background?: Background;
  highlighted?: boolean;
}

export interface AboutItem {
  background?: Background;
  highlighted?: boolean;
  heading: string;
  subheading: string;
  yearsOfExperience?: string;
  yearsLabel?: string;
  imageUrl: string;
  contactButtonText: string;
  resumeUrl: string;
  resumeButtonText: string;
  titleTags: string[];
  aboutContent: string;
  linkedin?: string;
  github?: string;
  codepen?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
}

export interface SkillItem {
  title: string;
  percentage: number;
  subtitle: string;
  description?: string;
}

export interface SkillsData {
  background?: Background;
  highlighted?: boolean;
  heading: string;
  subheading: string;
  items: SkillItem[];
}

export interface JobItem {
  title: string;
  company: string;
  logoUrl?: string;
  employmentType?: string;
  dateRange: string;
  location?: string;
  /** Rich HTML */
  description: string;
  skills: string[];
}

export interface ExperienceData {
  heading: string;
  subheading: string;
  jobs: JobItem[];
  background?: Background;
  highlighted?: boolean;
}

export interface AcademicItem {
  degree: string;
  school: string;
  dateRange: string;
  /** Relevant coursework or key subjects */
  coursework?: string[];
  /** Achievements / highlights (rich HTML) */
  highlights?: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  logoUrl?: string;
  credentialUrl?: string;
}

export interface EducationData {
  heading: string;
  subheading: string;
  background?: Background;
  highlighted?: boolean;
  academics: AcademicItem[];
  certifications: CertificationItem[];
}

export interface MetricItem {
  label: string;
  value: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  year: string;
  role: string;
  featured?: boolean;
  coverImage?: string;
  liveUrl?: string;
  repoUrl?: string;
  metrics?: MetricItem[];
  techStack: string[];
  challenge?: string;
  architecture?: string;
  outcome?: string;
}

export interface ProjectsPageData {
  /** When false: no nav link and /projects returns 404 */
  visible: boolean;
  navLabel?: string;
  heading: string;
  subheading: string;
  items?: ProjectItem[];
}

export interface CaseStudyItem {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  publishedAt: string;
  featured?: boolean;
  coverImage?: string;
  metrics?: MetricItem[];
  tags: string[];
  challenge?: string;
  approach?: string;
  outcome?: string;
  bodyHtml?: string;
  relatedProjectSlug?: string;
}

export interface CaseStudiesPageData {
  /** When false: no nav link and /case-studies returns 404 */
  visible: boolean;
  navLabel?: string;
  heading: string;
  subheading: string;
  items: CaseStudyItem[];
}

export interface ContactData {
  background?: Background;
  highlighted?: boolean;
  heading: string;
  subheading: string;
  getInTouchHeading: string;
  getInTouchText: string;
  email: string;
  phone?: string;
  location?: string;
  formLabels: {
    name: string;
    email: string;
    subject: string;
    message: string;
  };
  formButtons: {
    submit: string;
    sending: string;
  };
  formMessages: {
    success: { title: string; text: string };
    error: { title: string; text: string };
  };
}

/** Full portfolio document as stored in the D1 `portfolio.data` column. */
export interface PortfolioData {
  hero: HeroData;
  about: AboutItem;
  skills: SkillsData;
  experience: ExperienceData;
  education: EducationData;
  contact: ContactData;
  projects: ProjectsPageData;
  caseStudies?: CaseStudiesPageData;
  meta: PortfolioMeta;
}
