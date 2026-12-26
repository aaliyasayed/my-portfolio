import { NextResponse } from 'next/server';
import {
  adminSessionCookie,
  createSessionToken,
  verifyAdminCredentials,
} from '@/lib/auth';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { username, password } = body as Record<string, unknown>;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return NextResponse.json(
      { error: 'Username and password are required' },
      { status: 400 }
    );
  }

  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
  }

  const token = await createSessionToken(username.trim());
  const response = NextResponse.json({ ok: true, username: username.trim() });
  response.cookies.set(adminSessionCookie.name, token, adminSessionCookie);
  return response;
}
