import type { CaseStudiesPageData, NavigationItem, ProjectsPageData } from '@/lib/types';

export const PROJECTS_NAV_ID = 'projects';
export const CASE_STUDIES_NAV_ID = 'case-studies';

export function isProjectsNavItem(item: Pick<NavigationItem, 'id' | 'href'>): boolean {
  return (
    item.id === PROJECTS_NAV_ID ||
    item.href === '/projects' ||
    item.href.startsWith('/projects/')
  );
}

export function isCaseStudiesNavItem(item: Pick<NavigationItem, 'id' | 'href'>): boolean {
  return (
    item.id === CASE_STUDIES_NAV_ID ||
    item.href === '/case-studies' ||
    item.href.startsWith('/case-studies/')
  );
}

/** Navbar links from meta.navigation, respecting per-item visibility and page toggles. */
export function resolveNavItems(
  navigation: NavigationItem[],
  projects?: ProjectsPageData,
  caseStudies?: CaseStudiesPageData,
): NavigationItem[] {
  return navigation.filter((item) => {
    if (item.visible === false) return false;
    if (projects && isProjectsNavItem(item) && !projects.visible) return false;
    if (caseStudies && isCaseStudiesNavItem(item) && !caseStudies.visible) return false;
    return true;
  });
}
