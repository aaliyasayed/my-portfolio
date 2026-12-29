import { headers } from 'next/headers';
import { Navbar } from '@/components/navbar';
import { applyRegionalPortfolio, resolveVisitorRegion } from '@/lib/geo';
import { getPortfolio } from '@/lib/portfolio';
import { buildPortfolioJsonLd } from '@/lib/seo';
import { resolveNavItems } from '@/features/projects/nav';
import { Providers } from '@/features/portfolio/providers';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [rawPortfolio, hdrs] = await Promise.all([getPortfolio(), headers()]);
  const region = resolveVisitorRegion(hdrs);
  const portfolio = applyRegionalPortfolio(rawPortfolio, region);

  const navItems = resolveNavItems(
    portfolio.meta.navigation,
    portfolio.projects,
    portfolio.caseStudies,
  );
  const jsonLd = buildPortfolioJsonLd(portfolio);

  return (
    <Providers navItems={navItems}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar
        brandName={portfolio.meta.brandName || portfolio.meta.seo.siteName}
        ctaLabel={portfolio.meta.ctaLabel}
        resumeUrl={portfolio.about.resumeUrl}
        resumeLabel={portfolio.about.resumeButtonText}
      />
      {children}
    </Providers>
  );
}
