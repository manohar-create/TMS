import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'api.dicebear.com' },
      { protocol: 'https', hostname: '*.blob.core.windows.net' },
    ],
  },
  experimental: {
    optimizeCss: true,
  },
};

export default nextConfig;
