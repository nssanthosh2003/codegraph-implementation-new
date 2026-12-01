import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';

/** @type {import('next').NextConfig} */

const withVanillaExtract = createVanillaExtractPlugin({ identifiers: 'short' });
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Security headers are now set dynamically in middleware.ts
 * This allows runtime configuration via environment variables without rebuild/redeploy
 * CSP can be changed in Azure and reflected after app restart
 */
const securityHeaders = [
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'Permissions-Policy',
    value: 'geolocation=(), microphone=(), camera=()'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Cross-Origin-Opener-Policy',
    value: 'same-origin'
  },
  {
    key: 'Cross-Origin-Embedder-Policy',
    value: 'unsafe-none'
  },
  {
    key: 'Cross-Origin-Resource-Policy',
    value: 'same-origin'
  },
  ...(isProduction
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload'
        }
      ]
    : [])
];

const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders
      }
    ];
  },

  async redirects() {
    return [
      {
        source: '/',
        destination: '/en',
        permanent: false,
      },
    ];
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    unoptimized: true,
  },

  output: 'standalone',

  experimental: {
    esmExternals: true
  },

  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      const reactRefreshRule = config.module.rules.find(
        rule =>
          rule.use &&
          rule.use.loader &&
          rule.use.loader.includes('next/dist/build/webpack/loaders/next-swc-loader')
      );

      if (reactRefreshRule) {
        reactRefreshRule.exclude = /\.css\.ts$/;
      }
    }
    return config;
  }
};

export default withVanillaExtract(nextConfig);
