import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortfolio } from '@/lib/portfolio';
import { buildMetadataFromPortfolio } from '@/lib/seo';
import { ProjectDetailPage } from '@/features/projects';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPortfolio();
  const project = portfolio.projects.items?.find((p) => p.slug === slug);
  if (!portfolio.projects.visible || !project) {
    return { robots: { index: false, follow: false } };
  }
  return buildMetadataFromPortfolio(portfolio.meta, {
    path: `/projects/${project.slug}`,
    title: `${project.title} | ${portfolio.meta.seo.siteName ?? 'Portfolio'}`,
    description: project.summary || project.tagline,
  });
}

export default async function ProjectDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getPortfolio();
  const items = portfolio.projects.items ?? [];
  const index = items.findIndex((p) => p.slug === slug);
  if (!portfolio.projects.visible || index === -1) {
    notFound();
  }
  const project = items[index];
  const nextProject = items.length > 1 ? items[(index + 1) % items.length] : undefined;

  return <ProjectDetailPage project={project} nextProject={nextProject} />;
}
