import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// The API, as this server reaches it. Read by `next build`: changing it needs a new build.
const API_URL = process.env.API_URL ?? 'http://127.0.0.1:8000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Same origin for the browser: no CORS, and the session cookie stays strict.
  rewrites: async () => [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }],
};

export default withNextIntl(nextConfig);
