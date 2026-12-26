import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPortfolio, updatePortfolio, validatePortfolio } from '@/lib/portfolio';
import type { PortfolioData } from '@/lib/types';

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await getPortfolio();
    return NextResponse.json(data);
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

  if (!validatePortfolio(body)) {
    return NextResponse.json(
      { error: 'Invalid portfolio document structure' },
      { status: 400 }
    );
  }

  try {
    await updatePortfolio(body as PortfolioData);
    revalidatePath('/', 'layout');
    revalidatePath('/projects');
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save portfolio';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
