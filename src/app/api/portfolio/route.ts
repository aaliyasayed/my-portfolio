import { NextResponse } from 'next/server';
import { getPortfolioWithMeta } from '@/lib/portfolio';
import { isPortfolioSectionKey } from '@/lib/validations';

export const dynamic = 'force-dynamic';

/**
 * Single efficient public read endpoint for portfolio data.
 *
 * - Single primary-key D1 query (wrapped in React cache())
 * - Supports `?sections=hero,skills,experience` projection to cut payload size
 * - Sends weak ETag + Cache-Control with stale-while-revalidate for CDN/browser speed
 * - Returns 304 Not Modified when `If-None-Match` matches
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const sectionsParam = url.searchParams.get('sections')?.trim() ?? '';
    const requestedSections = sectionsParam
      ? sectionsParam
          .split(',')
          .map((s) => s.trim())
          .filter(isPortfolioSectionKey)
      : [];

    const { data, updatedAt } = await getPortfolioWithMeta();
    const etagScope = requestedSections.length > 0 ? requestedSections.sort().join(',') : 'all';
    const etag = `W/"portfolio-${updatedAt}-${etagScope}"`;

    if (request.headers.get('if-none-match') === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
          'X-Portfolio-Updated-At': String(updatedAt),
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
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
        'X-Portfolio-Updated-At': String(updatedAt),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
