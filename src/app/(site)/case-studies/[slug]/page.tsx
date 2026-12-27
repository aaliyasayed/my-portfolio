import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortfolio } from '@/lib/portfolio';
import { buildMetadataFromPortfolio } from '@/lib/seo';
import { CaseStudyDetailPage } from '@/features/case-studies';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPortfolio();
  const study = portfolio.caseStudies?.items?.find((s) => s.slug === slug);
  if (!portfolio.caseStudies?.visible || !study) {
    return { robots: { index: false, follow: false } };
  }
  return buildMetadataFromPortfolio(portfolio.meta, {
    path: `/case-studies/${study.slug}`,
    title: `${study.title} | ${portfolio.meta.seo.siteName ?? 'Portfolio'}`,
    description: study.subtitle,
  });
}

export default async function CaseStudyDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getPortfolio();
  const items = portfolio.caseStudies?.items ?? [];
  const index = items.findIndex((s) => s.slug === slug);
  if (!portfolio.caseStudies?.visible || index === -1) {
    notFound();
  }
  const study = items[index];
  const nextStudy = items.length > 1 ? items[(index + 1) % items.length] : undefined;

  return <CaseStudyDetailPage study={study} nextStudy={nextStudy} />;
}
