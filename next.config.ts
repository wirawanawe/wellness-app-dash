import fs from 'fs';
import path from 'path';
import type { NextConfig } from 'next';

const hasLocalNext = fs.existsSync(path.join(__dirname, 'node_modules', 'next'));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3001'],
    },
  },
  turbopack: {
    root: hasLocalNext ? __dirname : path.resolve(__dirname, '..'),
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
};

export default nextConfig;
