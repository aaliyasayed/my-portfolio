import { getCloudflareContext } from '@opennextjs/cloudflare';

export async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const db = env.DB;
  if (!db) {
    throw new Error(
      'D1 binding `DB` is not available. Check wrangler.jsonc and run local migrations if needed.',
    );
  }
  return db;
}

export async function getMediaBucket(): Promise<R2Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  const media = (env as CloudflareEnv & { MEDIA?: R2Bucket }).MEDIA;
  if (!media) {
    throw new Error(
      'R2 binding `MEDIA` is not available. Create the bucket and add it to wrangler.jsonc.',
    );
  }
  return media;
}

/**
 * Returns the active D1 environment label (`local`, `production`, or any
 * custom `DB_ENV` configured for preview/staging instances in wrangler.jsonc).
 */
export async function getDbEnv(request?: Request): Promise<string> {
  const host = request ? new URL(request.url).hostname : '';
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';

  if (process.env.NODE_ENV === 'development' || isLocalHost) {
    return process.env.LOCAL_DB_ENV?.trim() || 'local';
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const configured = (env as CloudflareEnv & { DB_ENV?: string }).DB_ENV?.trim();
    if (configured) return configured;
  } catch {
    // Fallback to process.env below
  }

  return process.env.DB_ENV?.trim() || 'production';
}
