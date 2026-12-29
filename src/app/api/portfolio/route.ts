import { NextResponse } from 'next/server';
import { applyRegionalPortfolio, resolveVisitorRegion } from '@/lib/geo';
import { getPortfolioWithMeta } from '@/lib/portfolio';
import { isPortfolioSectionKey } from '@/lib/validations';

export const dynamic = 'force-dynamic';

/**
 * Single efficient public read endpoint for portfolio data.
 *
 * - Single primary-key D1 query (wrapped in React cache())
 * - Adapts resume & location by region (`cf-ipcountry` or `?country=AE|IN`)
 * - Supports `?sections=hero,skills,experience` projection to cut payload size
 * - Sends weak ETag + Cache-Control with stale-while-revalidate for CDN/browser speed
 * - Returns 304 Not Modified when `If-None-Match` matches
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const region = resolveVisitorRegion(request.headers, url.searchParams.get('country'));
    const sectionsParam = url.searchParams.get('sections')?.trim() ?? '';
    const requestedSections = sectionsParam
      ? sectionsParam
          .split(',')
          .map((s) => s.trim())
          .filter(isPortfolioSectionKey)
      : [];

    const { data: rawData, updatedAt } = await getPortfolioWithMeta();
    const data = applyRegionalPortfolio(rawData, region);
    const etagScope = requestedSections.length > 0 ? requestedSections.sort().join(',') : 'all';
    const etag = `W/"portfolio-${updatedAt}-${region}-${etagScope}"`;

    if (request.headers.get('if-none-match') === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          Vary: 'CF-IPCountry',
          'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
          'X-Portfolio-Updated-At': String(updatedAt),
          'X-Portfolio-Region': region,
        },
      });
    }

    const payload =
      requestedSections.length > 0
        ? requestedSections.reduce<Record<string, unknown>>((acc, key) => {
            acc[key] = data[key];
            return acc;
          }, {})
        : data;

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        ETag: etag,
        Vary: 'CF-IPCountry',
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
        'X-Portfolio-Updated-At': String(updatedAt),
        'X-Portfolio-Region': region,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
