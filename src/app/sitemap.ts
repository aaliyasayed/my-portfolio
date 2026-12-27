import type { MetadataRoute } from 'next';
import { getPortfolio } from '@/lib/portfolio';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portfolio = await getPortfolio();
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];

  if (portfolio.projects.visible) {
    entries.push({
      url: `${siteUrl}/projects`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
    for (const item of portfolio.projects.items ?? []) {
      entries.push({
        url: `${siteUrl}/projects/${item.slug}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  if (portfolio.caseStudies?.visible) {
    entries.push({
      url: `${siteUrl}/case-studies`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
    for (const study of portfolio.caseStudies.items ?? []) {
      entries.push({
        url: `${siteUrl}/case-studies/${study.slug}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.75,
      });
    }
  }

  return entries;
}
