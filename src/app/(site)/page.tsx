import { headers } from 'next/headers';
import { applyRegionalPortfolio, resolveVisitorRegion } from '@/lib/geo';
import { getPortfolio } from '@/lib/portfolio';
import { HomePage } from '@/features/portfolio/home-page';

export const dynamic = 'force-dynamic';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>;
}) {
  const [rawPortfolio, hdrs, params] = await Promise.all([
    getPortfolio(),
    headers(),
    searchParams,
  ]);
  const region = resolveVisitorRegion(hdrs, params?.country);
  const portfolio = applyRegionalPortfolio(rawPortfolio, region);

  return <HomePage portfolio={portfolio} />;
}
