/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:lang/lic-new-jeevan-anand-calculator',
        destination: '/:lang/lic-jeevan-anand-calculator',
        permanent: true,
      },
      {
        source: '/:lang/mutual-fund-scheme-selector',
        destination: '/:lang/mutual-fund-screener',
        permanent: true,
      },
      {
        source: '/:lang/category/lic-life',
        destination: '/:lang/calculators',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      // Explicit defence-in-depth no-store policy for intentionally request-dynamic routes.
      // Static SSG routes and purposeful ISR routes (e.g. lic-bima-platinum-calculator with revalidate = 86400)
      // use Next.js / Vercel native route-level cache headers without a blanket s-maxage override.
      {
        source: '/:lang(en|hi|mr|ta|te)/search',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-cache, no-store, max-age=0, must-revalidate',
          },
        ],
      },
      {
        source: '/:lang(en|hi|mr|ta|te)/lic-premium-calculator',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-cache, no-store, max-age=0, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
