import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getMediaBucket } from '@/lib/db';
import { buildPublicMediaUrl, validateUpload } from '@/lib/media';

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('file');
  const folder = formData.get('folder');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (typeof folder !== 'string') {
    return NextResponse.json({ error: 'Folder is required' }, { status: 400 });
  }

  const validation = validateUpload(file, folder);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const bucket = await getMediaBucket();
    const buffer = await file.arrayBuffer();
    await bucket.put(validation.key, buffer, {
      httpMetadata: { contentType: file.type || 'application/octet-stream' },
    });

    const url = buildPublicMediaUrl(validation.key);
    return NextResponse.json({ ok: true, url, key: validation.key });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
