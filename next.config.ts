import type { NextConfig } from 'next';
import fs from 'node:fs';
import path from 'node:path';

/** Public vars from wrangler.jsonc — used when Pages/CI has no .env.local. */
function readWranglerPublicVars(): Record<string, string> {
  try {
    const configPath = path.join(process.cwd(), 'wrangler.jsonc');
    const raw = fs.readFileSync(configPath, 'utf8');
    const withoutComments = raw
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
      .replace(/,\s*([}\]])/g, '$1');
    const config = JSON.parse(withoutComments) as { vars?: Record<string, string> };
    return config.vars ?? {};
  } catch {
    return {};
  }
}

const wranglerVars = readWranglerPublicVars();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL || wranglerVars.NEXT_PUBLIC_SITE_URL || '',
    NEXT_PUBLIC_UMAMI_WEBSITE_ID:
      process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || wranglerVars.NEXT_PUBLIC_UMAMI_WEBSITE_ID || '',
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
initOpenNextCloudflareForDev();
