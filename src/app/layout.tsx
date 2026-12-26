import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { getPortfolio } from '@/lib/portfolio';
import { buildMetadataFromPortfolio, localeToLang } from '@/lib/seo';
import '@/styles/global.scss';

const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_HOST = process.env.NEXT_PUBLIC_UMAMI_HOST;

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio();
  return buildMetadataFromPortfolio(portfolio.meta);
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const portfolio = await getPortfolio();
  const lang = localeToLang(portfolio.meta.seo.locale);

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://assets.aaliyasayed.com" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.cdnfonts.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://fonts.cdnfonts.com" />
        <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/br-sonoma" />
      </head>
      <body style={{ fontFamily: "'BR Sonoma', sans-serif" }}>
        {children}
        {UMAMI_WEBSITE_ID && UMAMI_HOST && (
          <>
            <Script
              src={`${UMAMI_HOST}/script.js`}
              data-website-id={UMAMI_WEBSITE_ID}
              strategy="afterInteractive"
            />
            <Script
              src={`${UMAMI_HOST}/recorder.js`}
              data-website-id={UMAMI_WEBSITE_ID}
              data-sample-rate="0.15"
              data-mask-level="moderate"
              data-max-duration="300000"
              strategy="afterInteractive"
            />
          </>
        )}
      </body>
    </html>
  );
}
