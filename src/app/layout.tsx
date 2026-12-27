import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import Script from 'next/script';
import { getPortfolio } from '@/lib/portfolio';
import { buildMetadataFromPortfolio, localeToLang } from '@/lib/seo';
import '@/styles/global.scss';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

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
  themeColor: '#000000',
};

const themeInitScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.theme='dark';}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const portfolio = await getPortfolio();
  const lang = localeToLang(portfolio.meta.seo.locale);

  return (
    <html
      lang={lang}
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://assets.aaliyasayed.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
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
