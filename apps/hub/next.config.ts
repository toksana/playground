import type { NextConfig } from 'next';

// Each experiment is a separate Vercel project; the hub proxies its basePath to it.
const HALLOWEEN_URL = process.env.HALLOWEEN_URL ?? 'http://localhost:3001';
const CHRISTMAS_URL = process.env.CHRISTMAS_URL ?? 'http://localhost:3002';

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ['@playground/shared'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  rewrites: async () => [
    { source: '/halloween', destination: `${HALLOWEEN_URL}/halloween` },
    {
      source: '/halloween/:path+',
      destination: `${HALLOWEEN_URL}/halloween/:path+`,
    },
    { source: '/christmas', destination: `${CHRISTMAS_URL}/christmas` },
    {
      source: '/christmas/:path+',
      destination: `${CHRISTMAS_URL}/christmas/:path+`,
    },
  ],
};

export default nextConfig;
