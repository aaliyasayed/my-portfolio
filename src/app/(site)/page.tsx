import { getPortfolio } from '@/lib/portfolio';
import { HomePage } from '@/features/portfolio/home-page';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const portfolio = await getPortfolio();
  return <HomePage portfolio={portfolio} />;
}
