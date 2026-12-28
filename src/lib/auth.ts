import { cookies } from 'next/headers';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getDb } from './db';

const COOKIE_NAME = 'admin_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  username: string;
  exp: number;
}

async function getAuthSecret(): Promise<string> {
  let secret = process.env.AUTH_SECRET;
  if (!secret) {
    try {
      const { env } = await getCloudflareContext({ async: true });
      secret = (env as CloudflareEnv & { AUTH_SECRET?: string }).AUTH_SECRET;
    } catch {
      // Fallback to process.env outside Cloudflare runtime
    }
  }
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET must be set (min 16 characters) for admin sessions.');
  }
  return secret;
}

async function sign(data: string): Promise<string> {
  const secret = await getAuthSecret();
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function verifySignature(data: string, signature: string): Promise<boolean> {
  const expected = await sign(data);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}

export async function createSessionToken(username: string): Promise<string> {
  const payload: SessionPayload = {
    username,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC,
  };
  const data = btoa(JSON.stringify(payload));
  const signature = await sign(data);
  return `${data}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const [data, signature] = token.split('.');
  if (!data || !signature) return null;
  if (!(await verifySignature(data, signature))) return null;
  try {
    const payload = JSON.parse(atob(data)) as SessionPayload;
    if (!payload.username || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Plain-text compare against D1 (no hashing per project requirement). */
export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT password FROM admin_users WHERE username = ?')
    .bind(username.trim())
    .first<{ password: string }>();

  if (!row?.password) return false;
  return row.password === password;
}

function readCookieFromHeader(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  const parts = header.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export async function requireAdmin(
  request?: Request
): Promise<{ username: string } | null> {
  let token: string | undefined;
  if (request) {
    token = readCookieFromHeader(request.headers.get('cookie'), COOKIE_NAME);
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(COOKIE_NAME)?.value;
  }
  const session = await verifySessionToken(token);
  if (!session) return null;
  return { username: session.username };
}

export const adminSessionCookie = {
  name: COOKIE_NAME,
  maxAge: SESSION_MAX_AGE_SEC,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};
