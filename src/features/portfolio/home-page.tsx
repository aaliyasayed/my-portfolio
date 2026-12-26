import type { PortfolioData } from '@/lib/types';
import { portfolioSections } from './registry';

interface HomePageProps {
  portfolio: PortfolioData;
}

export function HomePage({ portfolio }: HomePageProps) {
  return (
    <main>
      {portfolioSections.map((section) => {
        const View = section.View;
        const props = section.resolveProps(portfolio);
        return <View key={section.id} {...props} />;
      })}
    </main>
  );
}
