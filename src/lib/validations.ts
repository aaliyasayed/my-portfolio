import type { PortfolioData, PortfolioMetaSeo } from './types';

export const PORTFOLIO_SECTION_KEYS = [
  'meta',
  'hero',
  'about',
  'impactMetrics',
  'skills',
  'experience',
  'education',
  'contact',
  'projects',
  'caseStudies',
] as const;

export type PortfolioSectionKey = (typeof PORTFOLIO_SECTION_KEYS)[number];

const SECTION_KEY_SET = new Set<string>(PORTFOLIO_SECTION_KEYS);
const VIZ_TYPES = new Set(['progress', 'comparison', 'sparkline', 'status']);

export function isPortfolioSectionKey(key: string): key is PortfolioSectionKey {
  return SECTION_KEY_SET.has(key);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((item) => typeof item === 'string');
}

function isMetricArray(v: unknown): boolean {
  return (
    Array.isArray(v) &&
    v.every((m) => isObject(m) && typeof m.label === 'string' && typeof m.value === 'string')
  );
}

function isProjectItem(v: unknown): boolean {
  if (!isObject(v)) return false;
  return (
    typeof v.slug === 'string' &&
    typeof v.title === 'string' &&
    typeof v.tagline === 'string' &&
    typeof v.summary === 'string' &&
    typeof v.category === 'string' &&
    typeof v.year === 'string' &&
    typeof v.role === 'string' &&
    isStringArray(v.techStack) &&
    (v.featured === undefined || typeof v.featured === 'boolean') &&
    (v.metrics === undefined || isMetricArray(v.metrics))
  );
}

function isCaseStudyItem(v: unknown): boolean {
  if (!isObject(v)) return false;
  return (
    typeof v.slug === 'string' &&
    typeof v.title === 'string' &&
    typeof v.subtitle === 'string' &&
    typeof v.category === 'string' &&
    typeof v.readTime === 'string' &&
    typeof v.publishedAt === 'string' &&
    isStringArray(v.tags) &&
    (v.featured === undefined || typeof v.featured === 'boolean') &&
    (v.metrics === undefined || isMetricArray(v.metrics))
  );
}

function isSeo(v: unknown): v is PortfolioMetaSeo {
  if (!isObject(v)) return false;
  return (
    typeof v.title === 'string' &&
    typeof v.description === 'string' &&
    isStringArray(v.keywords)
  );
}

function isImpactMetricRow(v: unknown): boolean {
  if (!isObject(v)) return false;
  return (
    typeof v.value === 'string' &&
    typeof v.title === 'string' &&
    typeof v.description === 'string' &&
    typeof v.vizType === 'string' &&
    VIZ_TYPES.has(v.vizType) &&
    (v.accentValue === undefined || typeof v.accentValue === 'boolean') &&
    (v.vizProgress === undefined ||
      (typeof v.vizProgress === 'number' && Number.isFinite(v.vizProgress)))
  );
}

function findDuplicateSlugs(items: Array<Record<string, unknown>>): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const item of items) {
    const slug = typeof item.slug === 'string' ? item.slug.trim() : '';
    if (!slug) continue;
    if (seen.has(slug)) duplicates.add(slug);
    else seen.add(slug);
  }
  return Array.from(duplicates);
}

export function validatePortfolioDetailed(
  data: unknown,
): { ok: true; data: PortfolioData } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  if (!isObject(data)) {
    return { ok: false, errors: ['Portfolio document must be a JSON object.'] };
  }
  if ('navigation' in data) {
    errors.push('Legacy root-level "navigation" key is not supported; use meta.navigation.');
  }

  const meta = data.meta;
  if (!isObject(meta)) {
    errors.push('Meta section is missing or invalid.');
  } else {
    if (!isSeo(meta.seo)) {
      errors.push('Meta SEO requires title, description, and keywords array.');
    } else if (!meta.seo.title.trim()) {
      errors.push('Meta SEO title is required.');
    }
    if (!Array.isArray(meta.navigation)) {
      errors.push('Meta navigation must be an array.');
    } else if (
      !meta.navigation.every(
        (item) =>
          isObject(item) &&
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          typeof item.href === 'string' &&
          (item.visible === undefined || typeof item.visible === 'boolean'),
      )
    ) {
      errors.push('Each navigation item must include string id, label, and href.');
    }
  }

  const projects = data.projects;
  if (!isObject(projects)) {
    errors.push('Projects section is missing or invalid.');
  } else {
    if (typeof projects.visible !== 'boolean') {
      errors.push('Projects "visible" flag must be a boolean.');
    }
    if (typeof projects.heading !== 'string' || typeof projects.subheading !== 'string') {
      errors.push('Projects heading and subheading must be strings.');
    }
    if (projects.navLabel !== undefined && typeof projects.navLabel !== 'string') {
      errors.push('Projects navLabel must be a string.');
    }
    if (projects.items !== undefined) {
      if (!Array.isArray(projects.items) || !projects.items.every(isProjectItem)) {
        errors.push('One or more project items are invalid.');
      } else {
        for (const dup of findDuplicateSlugs(projects.items as Array<Record<string, unknown>>)) {
          errors.push(`Duplicate project slug: ${dup}`);
        }
      }
    }
  }

  const caseStudies = data.caseStudies;
  if (caseStudies !== undefined) {
    if (!isObject(caseStudies)) {
      errors.push('Case studies section must be an object.');
    } else {
      if (typeof caseStudies.visible !== 'boolean') {
        errors.push('Case studies "visible" flag must be a boolean.');
      }
      if (typeof caseStudies.heading !== 'string' || typeof caseStudies.subheading !== 'string') {
        errors.push('Case studies heading and subheading must be strings.');
      }
      if (caseStudies.navLabel !== undefined && typeof caseStudies.navLabel !== 'string') {
        errors.push('Case studies navLabel must be a string.');
      }
      if (!Array.isArray(caseStudies.items) || !caseStudies.items.every(isCaseStudyItem)) {
        errors.push('One or more case study items are invalid.');
      } else {
        for (const dup of findDuplicateSlugs(caseStudies.items as Array<Record<string, unknown>>)) {
          errors.push(`Duplicate case study slug: ${dup}`);
        }
      }
    }
  }

  const impactMetrics = data.impactMetrics;
  if (impactMetrics !== undefined) {
    if (!isObject(impactMetrics)) {
      errors.push('Impact metrics section must be an object.');
    } else {
      if (
        typeof impactMetrics.headingPrimary !== 'string' ||
        typeof impactMetrics.headingMuted !== 'string' ||
        typeof impactMetrics.lead !== 'string'
      ) {
        errors.push('Impact metrics requires headingPrimary, headingMuted, and lead strings.');
      }
      if (!Array.isArray(impactMetrics.items) || !impactMetrics.items.every(isImpactMetricRow)) {
        errors.push('One or more impact metric rows are invalid.');
      }
    }
  }

  if (!isObject(data.hero)) errors.push('Hero section is missing or invalid.');
  if (!isObject(data.about)) errors.push('About section is missing or invalid.');
  if (!isObject(data.skills)) errors.push('Skills section is missing or invalid.');
  if (!isObject(data.experience)) errors.push('Experience section is missing or invalid.');
  if (!isObject(data.education)) errors.push('Education section is missing or invalid.');
  if (!isObject(data.contact)) errors.push('Contact section is missing or invalid.');

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: data as unknown as PortfolioData };
}

export function validatePortfolioSection(
  section: PortfolioSectionKey,
  value: unknown,
): { ok: true } | { ok: false; errors: string[] } {
  if (!isObject(value)) {
    return { ok: false, errors: [`Section "${section}" must be an object.`] };
  }

  if (section === 'meta') {
    const errors: string[] = [];
    if (!isSeo(value.seo)) errors.push('Meta SEO requires title, description, and keywords.');
    if (!Array.isArray(value.navigation)) errors.push('Meta navigation must be an array.');
    return errors.length > 0 ? { ok: false, errors } : { ok: true };
  }

  if (section === 'projects') {
    const errors: string[] = [];
    if (typeof value.visible !== 'boolean') errors.push('Projects "visible" must be boolean.');
    if (value.items !== undefined) {
      if (!Array.isArray(value.items) || !value.items.every(isProjectItem)) {
        errors.push('One or more project items are invalid.');
      } else {
        for (const dup of findDuplicateSlugs(value.items as Array<Record<string, unknown>>)) {
          errors.push(`Duplicate project slug: ${dup}`);
        }
      }
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true };
  }

  if (section === 'caseStudies') {
    const errors: string[] = [];
    if (typeof value.visible !== 'boolean') errors.push('Case studies "visible" must be boolean.');
    if (!Array.isArray(value.items) || !value.items.every(isCaseStudyItem)) {
      errors.push('One or more case study items are invalid.');
    } else {
      for (const dup of findDuplicateSlugs(value.items as Array<Record<string, unknown>>)) {
        errors.push(`Duplicate case study slug: ${dup}`);
      }
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true };
  }

  if (section === 'impactMetrics') {
    if (!Array.isArray(value.items) || !value.items.every(isImpactMetricRow)) {
      return { ok: false, errors: ['One or more impact metric rows are invalid.'] };
    }
  }

  return { ok: true };
}

export function validatePortfolio(data: unknown): data is PortfolioData {
  return validatePortfolioDetailed(data).ok;
}
