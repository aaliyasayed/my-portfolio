import { cache } from 'react';
import { getDb } from './db';
import { normalizePortfolio } from './portfolio-defaults';
import {
  isPortfolioSectionKey,
  validatePortfolio,
  validatePortfolioDetailed,
  validatePortfolioSection,
  type PortfolioSectionKey,
} from './validations';
import type { PortfolioData } from './types';

export { validatePortfolio, validatePortfolioDetailed } from './validations';

const PORTFOLIO_ID = 'default';

interface PortfolioRow {
  data: string;
  updated_at?: number;
}

export interface PortfolioWithMeta {
  data: PortfolioData;
  updatedAt: number;
}

export const getPortfolioWithMeta = cache(async (): Promise<PortfolioWithMeta> => {
  const db = await getDb();

  const row = await db
    .prepare('SELECT data, updated_at FROM portfolio WHERE id = ?')
    .bind(PORTFOLIO_ID)
    .first<PortfolioRow>();

  if (!row?.data) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }

  const parsed: unknown = JSON.parse(row.data);

  if (validatePortfolio(parsed)) {
    return {
      data: normalizePortfolio(parsed),
      updatedAt: typeof row.updated_at === 'number' ? row.updated_at : Math.floor(Date.now() / 1000),
    };
  }

  throw new Error(
    'Portfolio document in D1 does not match the expected schema. Fix it in /admin or the Cloudflare D1 console.',
  );
});

export const getPortfolio = cache(async (): Promise<PortfolioData> => {
  const { data } = await getPortfolioWithMeta();
  return data;
});

export async function updatePortfolio(data: PortfolioData): Promise<{ updatedAt: number }> {
  const check = validatePortfolioDetailed(data);
  if (!check.ok) {
    throw new Error(check.errors.join(' '));
  }

  const db = await getDb();
  const normalized = normalizePortfolio(check.data);
  const json = JSON.stringify(normalized);
  const updatedAt = Math.floor(Date.now() / 1000);

  const result = await db
    .prepare('UPDATE portfolio SET data = ?, updated_at = ? WHERE id = ?')
    .bind(json, updatedAt, PORTFOLIO_ID)
    .run();

  if (!result.meta.changes) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }

  return { updatedAt };
}

export async function patchPortfolioSections(
  rawPatch: Record<string, unknown>,
): Promise<{ data: PortfolioData; updatedAt: number; updatedSections: PortfolioSectionKey[] }> {
  const keys = Object.keys(rawPatch).filter(isPortfolioSectionKey);
  if (keys.length === 0) {
    throw new Error('No valid portfolio sections provided.');
  }

  for (const key of keys) {
    const check = validatePortfolioSection(key, rawPatch[key]);
    if (!check.ok) {
      throw new Error(check.errors.join(' '));
    }
  }

  const db = await getDb();
  const row = await db
    .prepare('SELECT data FROM portfolio WHERE id = ?')
    .bind(PORTFOLIO_ID)
    .first<PortfolioRow>();

  if (!row?.data) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }

  const current = JSON.parse(row.data) as PortfolioData;
  const merged = { ...current } as Record<string, unknown>;
  for (const key of keys) {
    merged[key] = rawPatch[key];
  }

  const fullCheck = validatePortfolioDetailed(merged);
  if (!fullCheck.ok) {
    throw new Error(fullCheck.errors.join(' '));
  }

  const normalized = normalizePortfolio(fullCheck.data);
  const json = JSON.stringify(normalized);
  const updatedAt = Math.floor(Date.now() / 1000);

  const result = await db
    .prepare('UPDATE portfolio SET data = ?, updated_at = ? WHERE id = ?')
    .bind(json, updatedAt, PORTFOLIO_ID)
    .run();

  if (!result.meta.changes) {
    throw new Error(`Portfolio row not found in D1 (id="${PORTFOLIO_ID}").`);
  }

  return { data: normalized, updatedAt, updatedSections: keys };
}
