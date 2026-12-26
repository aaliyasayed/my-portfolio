import type { Metadata } from 'next';
import type { PortfolioData, PortfolioMeta, PortfolioMetaSeo } from './types';

const OG_TYPES = new Set([
  'website',
  'article',
  'book',
  'profile',
  'music.song',
  'music.album',
  'music.playlist',
  'music.radio_station',
  'video.movie',
  'video.episode',
  'video.tv_show',
  'video.other',
]);

export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!url) {
    throw new Error('NEXT_PUBLIC_SITE_URL is not configured.');
  }
  return url.replace(/\/$/, '');
}

export function resolveUrl(pathOrUrl: string | undefined, siteUrl: string): string {
  if (!pathOrUrl?.trim()) return siteUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl.trim();
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${path}`;
}

/** BCP 47 locale (e.g. `en_US`) → HTML `lang` (e.g. `en`). */
export function localeToLang(locale?: string): string {
  const value = locale?.trim();
  if (!value) return 'en';
  return value.split(/[-_]/)[0].toLowerCase();
}

function resolveCanonical(siteUrl: string, seo: PortfolioMetaSeo, path?: string): string {
  if (path) return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
  return resolveUrl(seo.canonicalUrl, siteUrl);
}

function resolveOgType(ogType?: string): Metadata['openGraph'] extends { type?: infer T } ? T : 'website' {
  const value = ogType?.trim();
  if (value && OG_TYPES.has(value)) {
    return value as Metadata['openGraph'] extends { type?: infer T } ? T : 'website';
  }
  return 'website';
}

export type PageSeoOverrides = {
  /** Site path for canonical and Open Graph URL (e.g. `/projects`). */
  path?: string;
  title?: string;
  description?: string;
};

export function buildMetadataFromPortfolio(
  meta: PortfolioMeta,
  overrides?: PageSeoOverrides
): Metadata {
  const siteUrl = getSiteUrl();
  const seo = meta.seo;
  const title = overrides?.title?.trim() || seo.title;
  const description = overrides?.description?.trim() || seo.description;
  const canonical = resolveCanonical(siteUrl, seo, overrides?.path);
  const siteName = seo.siteName ?? seo.title;
  const robots = seo.robots?.trim() || undefined;
  const keywords = seo.keywords.length > 0 ? seo.keywords : undefined;
  const ogImages = seo.ogImage?.trim()
    ? [{ url: resolveUrl(seo.ogImage, siteUrl), alt: title }]
    : undefined;
  const twitterImages = ogImages?.map((img) => img.url);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords,
    applicationName: siteName,
    authors: seo.author?.trim() ? [{ name: seo.author.trim() }] : undefined,
    creator: seo.author?.trim() || undefined,
    publisher: seo.author?.trim() || undefined,
    robots,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: resolveOgType(seo.ogType),
      url: canonical,
      siteName,
      locale: seo.locale?.trim() || undefined,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: twitterImages,
    },
    icons: {
      icon: [{ url: '/icons/favicon.svg', type: 'image/svg+xml' }],
    },
  };
}

export function buildProjectsMetadata(portfolio: PortfolioData): Metadata {
  const { meta, projects } = portfolio;
  const siteLabel = meta.seo.siteName?.trim() || meta.seo.title;
  const pageTitle = projects.heading.trim()
    ? siteLabel
      ? `${projects.heading.trim()} | ${siteLabel}`
      : projects.heading.trim()
    : undefined;

  return buildMetadataFromPortfolio(meta, {
    path: '/projects',
    title: pageTitle,
    description: projects.subheading.trim() || undefined,
  });
}

type JsonLd = Record<string, unknown>;

export function buildPortfolioJsonLd(portfolio: PortfolioData): JsonLd[] {
  const siteUrl = getSiteUrl();
  const { meta, hero, about, contact } = portfolio;
  const seo = meta.seo;
  const canonical = resolveCanonical(siteUrl, seo);
  const name = hero.heading.trim() || seo.title;
  const description = seo.description;
  const imagePath = seo.ogImage?.trim() || about.imageUrl?.trim();
  const image = imagePath ? resolveUrl(imagePath, siteUrl) : undefined;
  const sameAs = [about.linkedin, about.github, about.codepen].filter(
    (url): url is string => typeof url === 'string' && url.trim().length > 0
  );

  const website: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: seo.siteName?.trim() || name,
    url: siteUrl,
    description,
    inLanguage: seo.locale?.trim() || localeToLang(seo.locale),
  };

  const person: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url: canonical,
    description,
    ...(image ? { image } : {}),
    ...(hero.tagline?.trim() ? { jobTitle: hero.tagline.trim() } : {}),
    ...(contact.email?.trim() ? { email: contact.email.trim() } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return [website, person];
}
