import type { PortfolioData, PortfolioMetaSeo } from './types';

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

export function validatePortfolio(data: unknown): data is PortfolioData {
  if (!isObject(data)) return false;
  if ('navigation' in data) return false;

  const meta = data.meta;
  if (!isObject(meta)) return false;
  if (!isSeo(meta.seo)) return false;
  if (!Array.isArray(meta.navigation)) return false;
  if (
    !meta.navigation.every(
      (item) =>
        isObject(item) &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        typeof item.href === 'string' &&
        (item.visible === undefined || typeof item.visible === 'boolean'),
    )
  ) {
    return false;
  }

  const projects = data.projects;
  if (!isObject(projects)) return false;
  if (typeof projects.visible !== 'boolean') return false;
  if (typeof projects.heading !== 'string' || typeof projects.subheading !== 'string') {
    return false;
  }
  if (projects.navLabel !== undefined && typeof projects.navLabel !== 'string') return false;
  if (projects.items !== undefined) {
    if (!Array.isArray(projects.items) || !projects.items.every(isProjectItem)) {
      return false;
    }
  }

  const caseStudies = data.caseStudies;
  if (caseStudies !== undefined) {
    if (!isObject(caseStudies)) return false;
    if (typeof caseStudies.visible !== 'boolean') return false;
    if (typeof caseStudies.heading !== 'string' || typeof caseStudies.subheading !== 'string') {
      return false;
    }
    if (caseStudies.navLabel !== undefined && typeof caseStudies.navLabel !== 'string') {
      return false;
    }
    if (!Array.isArray(caseStudies.items) || !caseStudies.items.every(isCaseStudyItem)) {
      return false;
    }
  }

  return (
    isObject(data.hero) &&
    isObject(data.about) &&
    isObject(data.skills) &&
    isObject(data.experience) &&
    isObject(data.education) &&
    isObject(data.contact)
  );
}
