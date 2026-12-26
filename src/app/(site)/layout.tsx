import { BackgroundPage } from '@/components/background-page';
import { Navbar } from '@/components/navbar';
import { getPortfolio } from '@/lib/portfolio';
import { buildPortfolioJsonLd } from '@/lib/seo';
import { resolveNavItems } from '@/features/projects/nav';
import { Providers } from '@/features/portfolio/providers';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const portfolio = await getPortfolio();
  const navItems = resolveNavItems(portfolio.meta.navigation, portfolio.projects);
  const jsonLd = buildPortfolioJsonLd(portfolio);

  return (
    <Providers navItems={navItems}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BackgroundPage variant="global" particles={portfolio.meta.particles} />
      <Navbar />
      {children}
    </Providers>
  );
}
