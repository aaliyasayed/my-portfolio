import { getCloudflareContext } from '@opennextjs/cloudflare';

export async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const db = env.DB;
  if (!db) {
    throw new Error(
      'D1 binding `DB` is not available. Check wrangler.jsonc and run local migrations if needed.'
    );
  }
  return db;
}

export async function getMediaBucket(): Promise<R2Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  const media = (env as CloudflareEnv & { MEDIA?: R2Bucket }).MEDIA;
  if (!media) {
    throw new Error(
      'R2 binding `MEDIA` is not available. Create the bucket and add it to wrangler.jsonc.'
    );
  }
  return media;
}
