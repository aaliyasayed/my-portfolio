import type { PortfolioData } from './types';

export type VisitorRegion = 'IN' | 'AE';

/**
 * Resolves the visitor's region from Cloudflare's `cf-ipcountry` header
 * (or optional `?country=AE|IN` override for local testing).
 * Defaults to `'IN'` (India).
 */
export function resolveVisitorRegion(
  headersList: Headers,
  searchCountry?: string | null,
): VisitorRegion {
  const override = searchCountry?.trim().toUpperCase();
  if (override === 'AE' || override === 'UAE') return 'AE';
  if (override === 'IN' || override === 'INDIA') return 'IN';

  const headerCountry = (
    headersList.get('cf-ipcountry') ||
    headersList.get('x-vercel-ip-country') ||
    ''
  )
    .trim()
    .toUpperCase();

  return headerCountry === 'AE' ? 'AE' : 'IN';
}

/**
 * Returns a regional view of `PortfolioData` so India and UAE visitors
 * automatically receive the matching resume PDF URL and location label.
 */
export function applyRegionalPortfolio(
  portfolio: PortfolioData,
  region: VisitorRegion,
): PortfolioData {
  if (region !== 'AE') return portfolio;

  const uaeResume = portfolio.about.resumeUrlUae?.trim();
  const uaeLocation = portfolio.contact.locationUae?.trim();

  if (!uaeResume && !uaeLocation) return portfolio;

  return {
    ...portfolio,
    about: uaeResume ? { ...portfolio.about, resumeUrl: uaeResume } : portfolio.about,
    contact: uaeLocation ? { ...portfolio.contact, location: uaeLocation } : portfolio.contact,
  };
}
