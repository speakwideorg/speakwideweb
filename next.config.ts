import { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
  },
  images: {
    domains: [
      'speak-wide.dedicateddevelopers.us',
      'd35se2nt0r15pc.cloudfront.net',
      'dn9kwwc18qqd2.cloudfront.net',
    ],
  },
  compress: true,
  devIndicators: {
    position: 'bottom-right',
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  env: {
    NEXT_APP_ENV: process.env.NEXT_APP_ENV,
    NEXT_APP_BASE_URL: process.env.NEXT_APP_BASE_URL,
    NEXT_APP_PROJECT_NAME: process.env.NEXT_APP_PROJECT_NAME,
    NEXT_APP_JWT: process.env.NEXT_APP_JWT,
    NEXT_APP_TOKEN_NAME: process.env.NEXT_APP_TOKEN_NAME,
    NEXT_APP_ENCRYPTION_KEY: process.env.NEXT_APP_ENCRYPTION_KEY,
    NEXT_APP_PERSONA_URL: process.env.NEXT_APP_PERSONA_URL,
    NEXT_PUBLIC_MAP_API_KEY: process.env.NEXT_PUBLIC_MAP_API_KEY,
  },

  async redirects() {
    return [];
  },

  async headers() {
    const cspHeader = `
      default-src 'self' https: http: wss: ws: wss://admin.speakwide.com data: blob: 'unsafe-inline' 'unsafe-eval';
      script-src 'self' https: http: 'unsafe-inline' 'unsafe-eval' data: blob:;
      style-src 'self' https: http: 'unsafe-inline' data: blob:;
      img-src 'self' https: http: data: blob:;
      font-src 'self' https: http: data: blob:;
      connect-src 'self' https: http: wss: ws: wss://admin.speakwide.com wss://*.speakwide.com data: blob:;
      media-src 'self' https: http: data: blob:;
      frame-src 'self' https: http: data: blob:;
    `
      .replace(/\s{2,}/g, ' ')
      .trim();

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
