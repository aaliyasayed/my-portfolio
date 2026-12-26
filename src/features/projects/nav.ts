import type { NavigationItem, ProjectsPageData } from '@/lib/types';

export const PROJECTS_NAV_ID = 'projects';

export function isProjectsNavItem(item: Pick<NavigationItem, 'id' | 'href'>): boolean {
  return (
    item.id === PROJECTS_NAV_ID ||
    item.href === '/projects' ||
    item.href.startsWith('/projects/')
  );
}

/** Navbar links from meta.navigation, respecting per-item visibility and the projects page toggle. */
export function resolveNavItems(
  navigation: NavigationItem[],
  projects?: ProjectsPageData,
): NavigationItem[] {
  return navigation.filter((item) => {
    if (item.visible === false) return false;
    if (projects && isProjectsNavItem(item) && !projects.visible) return false;
    return true;
  });
}
