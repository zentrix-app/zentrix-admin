import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const SECURITY_HEADERS = [
  // No other site may frame the screens that approve withdrawals
  { key: 'X-Frame-Options', value: 'DENY' },
  // Cloudflare's own HSTS setting replaces this one while it is on, see docs/deploy.md
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' }
];

const nextConfig: NextConfig = {
  output: 'standalone',
  // Feedback names the build it was sent from; empty outside GitHub Actions
  env: { APP_COMMIT_SHA: process.env.GITHUB_SHA ?? '' },
  headers: async () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css'
      }
    }
  }
};

export default withNextIntl(nextConfig);
