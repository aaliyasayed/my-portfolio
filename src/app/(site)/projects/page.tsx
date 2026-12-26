import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortfolio } from '@/lib/portfolio';
import { buildProjectsMetadata } from '@/lib/seo';
import { ProjectsPage } from '@/features/projects';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio();
  if (!portfolio.projects.visible) {
    return { robots: { index: false, follow: false } };
  }
  return buildProjectsMetadata(portfolio);
}

export default async function ProjectsRoute() {
  const portfolio = await getPortfolio();
  if (!portfolio.projects.visible) {
    notFound();
  }
  return <ProjectsPage projects={portfolio.projects} />;
}
