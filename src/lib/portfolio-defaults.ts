import type {
  CaseStudiesPageData,
  FooterData,
  HeroSummaryModalData,
  ImpactMetricsData,
  OrbitSkillIconId,
  OrbitSkillItem,
  PortfolioData,
  SkillPillarItem,
} from './types';

export const ORBIT_ICON_OPTIONS: Array<{ value: OrbitSkillIconId; label: string }> = [
  { value: 'react', label: 'React' },
  { value: 'nextjs', label: 'Next.js' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'redux', label: 'Redux' },
  { value: 'html5', label: 'HTML5' },
  { value: 'css3', label: 'CSS3' },
  { value: 'scss', label: 'SCSS' },
  { value: 'tailwind', label: 'Tailwind CSS' },
  { value: 'wcag', label: 'WCAG / A11y' },
  { value: 'nodejs', label: 'Node.js' },
  { value: 'express', label: 'Express.js' },
  { value: 'git', label: 'Git' },
  { value: 'docker', label: 'Docker' },
  { value: 'playwright', label: 'Playwright' },
  { value: 'jest', label: 'Jest' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'cloudflare', label: 'Cloudflare' },
  { value: 'figma', label: 'Figma' },
  { value: 'vite', label: 'Vite' },
];

export const DEFAULT_FLIP_WORDS = ['clarity.', 'scale.', 'precision.', 'speed.', 'craft.'];

export const DEFAULT_SUMMARY_MODAL: HeroSummaryModalData = {
  kicker: 'Quick Summary',
  titlePrimary: 'Work Experience &',
  titleAccent: 'Craft.',
  lead: 'A concise snapshot of the teams I have shipped with and the frontend, design-system, and full-stack products built over {years} years.',
  ctaLabel: 'Read Full Portfolio',
  projectTypes: [
    {
      title: 'Enterprise SaaS & Workflows',
      description: 'Kanban boards, decision modelers, micro-frontends, and role-based CMS dashboards.',
    },
    {
      title: 'Consumer E-Commerce SPAs',
      description: 'High-traffic customer journeys engineered for Core Web Vitals and crisp responsiveness.',
    },
    {
      title: 'Design Systems & A11y UI',
      description: 'Token-driven React libraries meeting WCAG 2.1 AA with SCSS and Tailwind theming.',
    },
    {
      title: 'Full-Stack Next.js & Edge',
      description: 'End-to-end apps with Next.js App Router, REST APIs, Cloudflare Workers, D1, and R2.',
    },
  ],
};

export const DEFAULT_MANIFESTO_TEXT =
  "Good frontend engineering goes beyond making interfaces work {years} — it's about building systems that are thoughtful, consistent, and easy to evolve {highlight} across consumer and enterprise products.";

export const DEFAULT_IMPACT_METRICS: ImpactMetricsData = {
  kickerLabel: 'Impact Metrics',
  headingPrimary: 'Proven Impact',
  headingMuted: 'In Production.',
  lead: 'Outcomes pulled directly from shipping history across SaaS platforms, consumer web apps, and Cloudflare edge builds.',
  items: [
    {
      value: '{years} yrs',
      title: 'Frontend & Product Engineering',
      description: 'Shipping resilient React & Next.js products at {companies}.',
      vizType: 'progress',
      vizLeftLabel: '2018 → Present',
      vizRightLabel: 'Active',
      vizProgress: 0.92,
    },
    {
      value: '+20%',
      accentValue: true,
      title: 'Customer Engagement Lift',
      description: 'Contributed to migrating a multi-page user journey to a Single Page Application at Furlenco.',
      vizType: 'comparison',
      vizCompareBaselineLabel: 'Multi-Page Baseline',
      vizCompareBaselineValue: '100%',
      vizCompareTargetLabel: 'SPA Journey',
      vizCompareTargetValue: '120%',
      vizProgress: 0.92,
    },
    {
      value: '100%',
      title: 'WCAG 2.1 AA Audit Fixes',
      description: 'Unlocked pinch-zoom (1.4.4), replaced aria-hidden with inert, and upgraded semantic mobile controls.',
      vizType: 'sparkline',
    },
    {
      value: '0',
      title: 'Build & Type Errors',
      description: 'Clean TypeScript & Next.js 16 + OpenNext deployment on Cloudflare Workers, D1, and R2.',
      vizType: 'status',
      vizStatusLabel: 'next build · cf-typegen',
      vizStatusBadge: 'PASS',
    },
  ],
};

export const DEFAULT_ORBIT_SKILLS: OrbitSkillItem[] = [
  { id: 'react', name: 'React.js', note: 'React.js · Concurrent UI, custom hooks & reusable component systems' },
  { id: 'nextjs', name: 'Next.js', note: 'Next.js · App Router, RSC, streaming & OpenNext edge deployments' },
  { id: 'typescript', name: 'TypeScript', note: 'TypeScript · Strict end-to-end typing & schema-validated APIs' },
  { id: 'javascript', name: 'JavaScript', note: 'JavaScript · ESNext, async architecture & DOM performance' },
  { id: 'redux', name: 'Redux', note: 'Redux · Redux Toolkit, Thunk & scalable client state patterns' },
  { id: 'html5', name: 'HTML5', note: 'HTML5 · Semantic landmarks, SEO structure & native browser APIs' },
  { id: 'css3', name: 'CSS3', note: 'CSS3 · Grid, Subgrid, fluid scales & GPU-composited animations' },
  { id: 'scss', name: 'SCSS', note: 'SCSS · CSS Modules, design tokens & maintainable style systems' },
  { id: 'tailwind', name: 'Tailwind CSS', note: 'Tailwind CSS · Utility-first design systems & responsive layouts' },
  { id: 'wcag', name: 'WCAG 2.1 AA', note: 'WCAG 2.1 AA · Keyboard navigation, ARIA semantics & contrast audits' },
  { id: 'nodejs', name: 'Node.js', note: 'Node.js · Backend runtime, tooling scripts & API integrations' },
  { id: 'express', name: 'Express.js', note: 'Express.js · REST API development, middleware & backend services' },
  { id: 'git', name: 'Git', note: 'Git · Branching workflows, code reviews & clean commit history' },
  { id: 'docker', name: 'Docker', note: 'Docker · Containerized dev environments & repeatable builds' },
  { id: 'playwright', name: 'Playwright', note: 'Playwright · End-to-end browser testing & visual verification' },
  { id: 'jest', name: 'Jest', note: 'Jest · Unit testing, TDD components & regression safety' },
];

export const DEFAULT_SKILL_PILLARS: SkillPillarItem[] = [
  {
    title: '1. Frontend & UI Architecture',
    description:
      'Token-driven React & Next.js systems, Redux Toolkit state flows, and Webpack Module Federation micro-frontends.',
    diagramType: 'architecture',
  },
  {
    title: '2. Debugging & Performance',
    description:
      'Chrome, React & Redux DevTools profiling focused on sub-second LCP, 60fps rendering, and lean JS bundles.',
    diagramType: 'performance',
    diagramMetric: '95%',
  },
  {
    title: '3. UI/UX, QA & Full-Stack',
    description:
      'Design systems, WCAG 2.1 AA accessibility, Playwright & Jest testing, and Node/Cloudflare edge APIs.',
    diagramType: 'workflow',
  },
];

export const DEFAULT_CASE_STUDIES_FALLBACK: CaseStudiesPageData = {
  visible: true,
  navLabel: 'Case Studies',
  heading: 'Engineering',
  subheading: 'Deep dives into architecture trade-offs, performance profiling, and real-world outcomes.',
  featuredKicker: 'Featured Case Study',
  featuredSummarySub: 'From audit to production',
  readMoreLabel: 'Read full case study →',
  highlightTerms: [
    'Cloudflare Workers',
    'Next.js 16',
    'Lighthouse',
    'Performance',
    'Core Web Vitals',
    'WCAG',
    'Accessibility',
    'React',
  ],
  items: [],
};

export const DEFAULT_FOOTER_DATA: FooterData = {
  ctaHeadingPrimary: "Let's Build Something",
  ctaHeadingMuted: 'Scalable',
  ctaHeadingAccent: 'Together.',
  primaryCtaLabel: 'Start a Conversation ↗',
  secondaryCtaLabel: 'Explore Work',
  secondaryCtaHref: '/projects',
  telemetryBadge: 'Next.js 16 · Cloudflare',
  wordmarkPrimary: 'From Ask to',
  wordmarkAccent: 'Done.',
  copyrightName: 'Aliya Sayed',
};

export const DEFAULT_PORTFOLIO_FALLBACKS = {
  metaBrandName: 'aliya.sayed',
  metaCtaLabel: "Let's Talk ↗",
  heroRoleBadge: 'Senior Engineer',
  heroHeadlinePrefix: 'Designing and shipping interfaces with',
  heroSummaryButtonText: 'Summarise',
  aboutCareerStartYear: '2018',
  aboutBadgeText: 'Co-Founder · Mentigo.app',
  aboutManifestoHighlight: 'Full-Stack',
  skillsChaosHeadingPrimary: 'Scattered Tools',
  skillsChaosHeadingMuted: 'Are Chaos.',
  skillsOrbitHeadingPrimary: 'Every Tool, One Stack',
  skillsOrbitHeadingMuted: 'In One Orbit.',
  skillsHubTitle: 'UI Engineer',
  skillsHubSubtitle: 'Design × Code',
  skillsLightHeadingPrimary: 'Crafted in',
  skillsLightHeadingMuted: 'Every Layer.',
  skillsLightLead:
    'How each core discipline connects — from reusable component systems and runtime profiling to accessible, edge-ready delivery.',
  experienceDisplayHeadingPrimary: 'Career Journey',
  experienceDisplayHeadingMuted: '2018 —',
  experienceDisplayHeadingAccent: 'Present.',
  educationDisplayHeadingPrimary: 'Grounded in',
  educationDisplayHeadingMuted: 'Fundamentals.',
  projectsFeaturedHeadingPrimary: 'Selected Work',
  projectsFeaturedHeadingMuted: 'Built to Scale.',
  projectsFeaturedLead:
    'Real products shipped end-to-end — from SaaS platforms and custom dashboards to accessible web apps.',
  projectsViewAllLabel: 'View all projects →',
};

/**
 * Ensures every optional field added in the backend-driven schema has a safe,
 * populated value without overwriting anything already saved in D1.
 */
export function normalizePortfolio(raw: PortfolioData): PortfolioData {
  const modal = raw.hero.summaryModal;
  const caseStudies = raw.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;

  return {
    ...raw,
    meta: {
      ...raw.meta,
      brandName: raw.meta.brandName || raw.meta.seo.siteName || DEFAULT_PORTFOLIO_FALLBACKS.metaBrandName,
      ctaLabel: raw.meta.ctaLabel || DEFAULT_PORTFOLIO_FALLBACKS.metaCtaLabel,
    },
    hero: {
      ...raw.hero,
      roleBadge: raw.hero.roleBadge ?? DEFAULT_PORTFOLIO_FALLBACKS.heroRoleBadge,
      headlinePrefix: raw.hero.headlinePrefix ?? DEFAULT_PORTFOLIO_FALLBACKS.heroHeadlinePrefix,
      flipWords:
        raw.hero.flipWords && raw.hero.flipWords.length > 0
          ? raw.hero.flipWords
          : [...DEFAULT_FLIP_WORDS],
      summaryButtonText:
        raw.hero.summaryButtonText ?? DEFAULT_PORTFOLIO_FALLBACKS.heroSummaryButtonText,
      summaryModal: {
        kicker: modal?.kicker ?? DEFAULT_SUMMARY_MODAL.kicker,
        titlePrimary: modal?.titlePrimary ?? DEFAULT_SUMMARY_MODAL.titlePrimary,
        titleAccent: modal?.titleAccent ?? DEFAULT_SUMMARY_MODAL.titleAccent,
        lead: modal?.lead ?? DEFAULT_SUMMARY_MODAL.lead,
        ctaLabel: modal?.ctaLabel ?? DEFAULT_SUMMARY_MODAL.ctaLabel,
        projectTypes:
          modal?.projectTypes && modal.projectTypes.length > 0
            ? modal.projectTypes
            : (DEFAULT_SUMMARY_MODAL.projectTypes ?? []).map((p) => ({ ...p })),
      },
    },
    about: {
      ...raw.about,
      careerStartYear: raw.about.careerStartYear ?? DEFAULT_PORTFOLIO_FALLBACKS.aboutCareerStartYear,
      badgeText: raw.about.badgeText ?? DEFAULT_PORTFOLIO_FALLBACKS.aboutBadgeText,
      manifestoText: raw.about.manifestoText ?? DEFAULT_MANIFESTO_TEXT,
      manifestoHighlight:
        raw.about.manifestoHighlight ?? DEFAULT_PORTFOLIO_FALLBACKS.aboutManifestoHighlight,
    },
    impactMetrics: raw.impactMetrics
      ? {
          kickerLabel: raw.impactMetrics.kickerLabel ?? DEFAULT_IMPACT_METRICS.kickerLabel,
          headingPrimary: raw.impactMetrics.headingPrimary,
          headingMuted: raw.impactMetrics.headingMuted,
          lead: raw.impactMetrics.lead,
          items: Array.isArray(raw.impactMetrics.items) ? raw.impactMetrics.items : [],
        }
      : {
          ...DEFAULT_IMPACT_METRICS,
          items: DEFAULT_IMPACT_METRICS.items.map((item) => ({ ...item })),
        },
    skills: {
      ...raw.skills,
      chaosHeadingPrimary:
        raw.skills.chaosHeadingPrimary ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsChaosHeadingPrimary,
      chaosHeadingMuted:
        raw.skills.chaosHeadingMuted ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsChaosHeadingMuted,
      orbitHeadingPrimary:
        raw.skills.orbitHeadingPrimary ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsOrbitHeadingPrimary,
      orbitHeadingMuted:
        raw.skills.orbitHeadingMuted ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsOrbitHeadingMuted,
      hubTitle: raw.skills.hubTitle ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsHubTitle,
      hubSubtitle: raw.skills.hubSubtitle ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsHubSubtitle,
      lightHeadingPrimary:
        raw.skills.lightHeadingPrimary ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsLightHeadingPrimary,
      lightHeadingMuted:
        raw.skills.lightHeadingMuted ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsLightHeadingMuted,
      lightLead: raw.skills.lightLead ?? DEFAULT_PORTFOLIO_FALLBACKS.skillsLightLead,
      orbitSkills:
        raw.skills.orbitSkills && raw.skills.orbitSkills.length > 0
          ? raw.skills.orbitSkills
          : DEFAULT_ORBIT_SKILLS.map((s) => ({ ...s })),
      pillars:
        raw.skills.pillars && raw.skills.pillars.length > 0
          ? raw.skills.pillars
          : DEFAULT_SKILL_PILLARS.map((p) => ({ ...p })),
      items: Array.isArray(raw.skills.items) ? raw.skills.items : [],
    },
    experience: {
      ...raw.experience,
      displayHeadingPrimary:
        raw.experience.displayHeadingPrimary ??
        DEFAULT_PORTFOLIO_FALLBACKS.experienceDisplayHeadingPrimary,
      displayHeadingMuted:
        raw.experience.displayHeadingMuted ??
        DEFAULT_PORTFOLIO_FALLBACKS.experienceDisplayHeadingMuted,
      displayHeadingAccent:
        raw.experience.displayHeadingAccent ??
        DEFAULT_PORTFOLIO_FALLBACKS.experienceDisplayHeadingAccent,
      jobs: Array.isArray(raw.experience.jobs) ? raw.experience.jobs : [],
    },
    education: {
      ...raw.education,
      displayHeadingPrimary:
        raw.education.displayHeadingPrimary ??
        DEFAULT_PORTFOLIO_FALLBACKS.educationDisplayHeadingPrimary,
      displayHeadingMuted:
        raw.education.displayHeadingMuted ??
        DEFAULT_PORTFOLIO_FALLBACKS.educationDisplayHeadingMuted,
      academics: Array.isArray(raw.education.academics) ? raw.education.academics : [],
      certifications: Array.isArray(raw.education.certifications)
        ? raw.education.certifications
        : [],
    },
    projects: {
      ...raw.projects,
      featuredHeadingPrimary:
        raw.projects.featuredHeadingPrimary ??
        DEFAULT_PORTFOLIO_FALLBACKS.projectsFeaturedHeadingPrimary,
      featuredHeadingMuted:
        raw.projects.featuredHeadingMuted ??
        DEFAULT_PORTFOLIO_FALLBACKS.projectsFeaturedHeadingMuted,
      featuredLead:
        raw.projects.featuredLead ?? DEFAULT_PORTFOLIO_FALLBACKS.projectsFeaturedLead,
      viewAllLabel:
        raw.projects.viewAllLabel ?? DEFAULT_PORTFOLIO_FALLBACKS.projectsViewAllLabel,
      items: Array.isArray(raw.projects.items) ? raw.projects.items : [],
    },
    caseStudies: {
      ...DEFAULT_CASE_STUDIES_FALLBACK,
      ...caseStudies,
      highlightTerms:
        caseStudies.highlightTerms && caseStudies.highlightTerms.length > 0
          ? caseStudies.highlightTerms
          : [...(DEFAULT_CASE_STUDIES_FALLBACK.highlightTerms ?? [])],
      items: Array.isArray(caseStudies.items) ? caseStudies.items : [],
    },
    contact: {
      ...raw.contact,
      footer: {
        ...DEFAULT_FOOTER_DATA,
        ...(raw.contact.footer ?? {}),
      },
    },
  };
}
