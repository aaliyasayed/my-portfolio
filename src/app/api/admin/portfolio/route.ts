import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDbEnv } from '@/lib/db';
import {
  getPortfolioWithMeta,
  patchPortfolioSections,
  updatePortfolio,
} from '@/lib/portfolio';
import { validatePortfolioDetailed, type PortfolioSectionKey } from '@/lib/validations';

function revalidateAffectedRoutes(sections?: PortfolioSectionKey[]) {
  revalidatePath('/', 'layout');
  if (!sections || sections.includes('projects') || sections.includes('meta')) {
    revalidatePath('/projects', 'layout');
  }
  if (!sections || sections.includes('caseStudies') || sections.includes('meta')) {
    revalidatePath('/case-studies', 'layout');
  }
  revalidatePath('/sitemap.xml');
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [{ data, updatedAt }, dbEnv] = await Promise.all([
      getPortfolioWithMeta(),
      getDbEnv(request),
    ]);
    const etag = `W/"admin-portfolio-${updatedAt}"`;
    return NextResponse.json(data, {
      headers: {
        ETag: etag,
        'Cache-Control': 'private, no-cache',
        'X-Portfolio-Updated-At': String(updatedAt),
        'X-Portfolio-Db-Env': dbEnv,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const check = validatePortfolioDetailed(body);
  if (!check.ok) {
    return NextResponse.json(
      { error: check.errors[0] ?? 'Invalid portfolio document structure', errors: check.errors },
      { status: 400 },
    );
  }

  try {
    const { updatedAt } = await updatePortfolio(check.data);
    revalidateAffectedRoutes();
    return NextResponse.json({ ok: true, updatedAt });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Partial section save for fast, minimal admin updates.
 * Accepts `{ sections: Partial<PortfolioData> }` or a flat `Partial<PortfolioData>`.
 */
export async function PATCH(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Expected a JSON object payload' }, { status: 400 });
  }

  const obj = body as Record<string, unknown>;
  const patchObj =
    obj.sections && typeof obj.sections === 'object' && !Array.isArray(obj.sections)
      ? (obj.sections as Record<string, unknown>)
      : obj;

  try {
    const { updatedAt, updatedSections } = await patchPortfolioSections(patchObj);
    revalidateAffectedRoutes(updatedSections);
    return NextResponse.json({ ok: true, updatedAt, updatedSections });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update portfolio';
    const isClientError =
      /no valid portfolio sections|must be an object|invalid|duplicate|required/i.test(message);
    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 500 });
  }
}
