import { cache } from 'react';
import { getDb } from './db';
import { validatePortfolio } from './validations';
import type { PortfolioData } from './types';

export { validatePortfolio } from './validations';

const PORTFOLIO_ID = 'default';

interface PortfolioRow {
  data: string;
}

export const getPortfolio = cache(async (): Promise<PortfolioData> => {
  const db = await getDb();

  const row = await db
    .prepare('SELECT data FROM portfolio WHERE id = ?')
    .bind(PORTFOLIO_ID)
    .first<PortfolioRow>();

  if (!row?.data) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }

  const parsed: unknown = JSON.parse(row.data);

  if (validatePortfolio(parsed)) {
    return parsed;
  }

  throw new Error(
    'Portfolio document in D1 does not match the expected schema. Fix it in /admin or the Cloudflare D1 console.'
  );
});

export async function updatePortfolio(data: PortfolioData): Promise<void> {
  if (!validatePortfolio(data)) {
    throw new Error('Invalid portfolio document structure');
  }

  const db = await getDb();
  const json = JSON.stringify(data);

  const result = await db
    .prepare('UPDATE portfolio SET data = ?, updated_at = unixepoch() WHERE id = ?')
    .bind(json, PORTFOLIO_ID)
    .run();

  if (!result.meta.changes) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }
}
