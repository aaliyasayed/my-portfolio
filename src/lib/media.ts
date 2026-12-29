const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

const ALLOWED_FOLDERS = new Set(['photos', 'logos', 'resumes', 'bgs', 'projects', 'case-studies']);

export function getR2PublicBaseUrl(): string {
  const base = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, '');
  if (!base) {
    throw new Error('R2_PUBLIC_BASE_URL is not configured.');
  }
  return base;
}

export function buildPublicMediaUrl(key: string): string {
  return `${getR2PublicBaseUrl()}/${key}`;
}

/** Slugify the uploaded file name for the R2 object key (e.g. "My Resume.pdf" → "my-resume.pdf"). */
function sanitizeFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned || 'file';
}

export function validateUpload(
  file: File,
  folder: string
): { ok: true; key: string } | { ok: false; error: string } {
  if (!ALLOWED_FOLDERS.has(folder)) {
    return { ok: false, error: 'Invalid folder. Use photos, logos, resumes, or bgs.' };
  }

  const isPdf = file.type === 'application/pdf';
  const isImage = file.type.startsWith('image/');

  if (!isPdf && !isImage) {
    return { ok: false, error: 'Only images and PDF files are allowed.' };
  }

  const maxSize = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxSize) {
    return {
      ok: false,
      error: `File too large (max ${isPdf ? '10MB' : '5MB'}).`,
    };
  }

  const filename = sanitizeFilename(file.name);
  const key = `${folder}/${filename}`;
  return { ok: true, key };
}
