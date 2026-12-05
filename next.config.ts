import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Photos are compressed client-side; the API routes also cap body size.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
};

export default nextConfig;
