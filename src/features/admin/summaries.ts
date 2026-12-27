import type {
  AcademicItem,
  CertificationItem,
  JobItem,
  NavigationItem,
  SkillItem,
} from '@/lib/types';

export function jobSummary(job: JobItem): string {
  const parts = [job.title, job.company, job.dateRange].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'New job — fill in details';
}

export function skillSummary(skill: SkillItem): string {
  const parts = [skill.title, skill.percentage ? `${skill.percentage}%` : ''].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'New skill — fill in details';
}

export function academicSummary(item: AcademicItem): string {
  const parts = [item.degree, item.school, item.dateRange].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'New entry — fill in details';
}

export function navSummary(item: NavigationItem): string {
  const parts = [item.label, item.href].filter(Boolean);
  const base = parts.length > 0 ? parts.join(' · ') : item.id || 'New menu item';
  const navHidden = item.visible === false;
  const sectionHidden = item.showSection === false;
  if (navHidden && sectionHidden) return `${base} · Hidden`;
  if (navHidden) return `${base} · Nav hidden`;
  if (sectionHidden) return `${base} · Section hidden`;
  return base;
}

export function certificationSummary(item: CertificationItem): string {
  const parts = [item.name, item.issuer, item.issueDate].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'New certification — fill in details';
}
