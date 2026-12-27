import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortfolio } from '@/lib/portfolio';
import { buildMetadataFromPortfolio } from '@/lib/seo';
import { CaseStudiesPage } from '@/features/case-studies';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio();
  if (!portfolio.caseStudies?.visible) {
    return { robots: { index: false, follow: false } };
  }
  return buildMetadataFromPortfolio(portfolio.meta, {
    path: '/case-studies',
    title: `${portfolio.caseStudies.heading} | ${portfolio.meta.seo.siteName ?? 'Portfolio'}`,
    description: portfolio.caseStudies.subheading,
  });
}

export default async function CaseStudiesRoute() {
  const portfolio = await getPortfolio();
  if (!portfolio.caseStudies?.visible) {
    notFound();
  }
  return <CaseStudiesPage caseStudies={portfolio.caseStudies} />;
}
