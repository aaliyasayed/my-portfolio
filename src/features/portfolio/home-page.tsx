import type { PortfolioData } from '@/lib/types';
import { isSectionShownOnHome, portfolioSections } from './registry';

interface HomePageProps {
  portfolio: PortfolioData;
}

export function HomePage({ portfolio }: HomePageProps) {
  const visibleSections = portfolioSections.filter((section) =>
    isSectionShownOnHome(section, portfolio),
  );

  let sectionCounter = 0;

  return (
    <main>
      {visibleSections.map((section) => {
        const View = section.View;
        const props = section.resolveProps(portfolio);
        if (section.numbered) {
          sectionCounter += 1;
          props.sectionNumber = String(sectionCounter).padStart(2, '0');
        }
        return <View key={section.id} {...props} />;
      })}
    </main>
  );
}
