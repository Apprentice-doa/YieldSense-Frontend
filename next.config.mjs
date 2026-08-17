/**
 * The deployed backend sends no CORS headers and 405s on preflight, so the
 * browser blocks every direct cross-origin call. We proxy through Next instead:
 * the request leaves the server, not the browser, so CORS never applies.
 *
 * Set BACKEND_ORIGIN to the real API. The browser only ever talks to
 * NEXT_PUBLIC_API_BASE_URL (`/api/backend`) on its own origin.
 */
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN || 'http://localhost:8000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Low-bandwidth friendly: keep the client bundle lean.
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion'],
  },
  turbopack: undefined,
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination: `${BACKEND_ORIGIN}/:path*`,
      },
    ];
  },
};

export default nextConfig;
